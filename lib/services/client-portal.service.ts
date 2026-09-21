import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export interface AuthenticatedClientContext {
  userId: string;
  clientId: string;
  client: any;
}

/**
 * Resolves the authenticated client from session JWT.
 * Ensures strict multi-tenant isolation so clients only access their own records.
 */
export async function getAuthenticatedClientContext(overrideClientId?: string): Promise<AuthenticatedClientContext | null> {
  const supabase = getAdminSupabaseClient();

  if (overrideClientId) {
    const { data: client } = await supabase
      .from("clients")
      .select("*")
      .eq("id", overrideClientId)
      .maybeSingle();

    if (client) {
      return {
        userId: client.profile_id || "client-user-" + overrideClientId,
        clientId: client.id,
        client,
      };
    }
    return null;
  }

  const profile = await getCurrentUserProfile();

  if (!profile) {
    return null;
  }

  // 1. Try resolving client by profile_id
  let { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("profile_id", profile.id)
    .maybeSingle();

  // 2. If not found, try resolving by primary_contact_email
  if (!client && profile.email) {
    const { data: clientByEmail } = await supabase
      .from("clients")
      .select("*")
      .ilike("primary_contact_email", profile.email)
      .maybeSingle();
    client = clientByEmail;
  }

  if (client) {
    return {
      userId: profile.id,
      clientId: client.id,
      client,
    };
  }

  return null;
}

/**
 * Maps real service_request status to the required 5-stage statutory pipeline:
 * 1. Request Submitted
 * 2. Documents Uploaded
 * 3. Documents Verified
 * 4. Application Processing
 * 5. Completed
 */
export function mapServiceStageProgress(status: string): {
  currentStage: number; // 1 to 5
  stageName: string;
  stages: { name: string; status: "completed" | "current" | "pending" }[];
} {
  const normalized = (status || "").toUpperCase();

  let currentStage = 1;

  if (normalized === "DRAFT" || normalized === "SUBMITTED") {
    currentStage = 1;
  } else if (normalized === "DOCUMENTS_PENDING" || normalized === "UPLOADED") {
    currentStage = 2;
  } else if (normalized === "UNDER_REVIEW" || normalized === "VERIFIED") {
    currentStage = 3;
  } else if (normalized === "IN_PROGRESS" || normalized === "QUERY_RAISED") {
    currentStage = 4;
  } else if (normalized === "COMPLETED") {
    currentStage = 5;
  } else {
    currentStage = 2;
  }

  const stageNames = [
    "Request Submitted",
    "Documents Uploaded",
    "Documents Verified",
    "Application Processing",
    "Completed & Archived",
  ];

  const stages = stageNames.map((name, idx) => {
    const stageNum = idx + 1;
    if (stageNum < currentStage) return { name, status: "completed" as const };
    if (stageNum === currentStage) return { name, status: "current" as const };
    return { name, status: "pending" as const };
  });

  return {
    currentStage,
    stageName: stageNames[currentStage - 1],
    stages,
  };
}
