import { NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getAuthenticatedClientContext,
  mapServiceStageProgress,
} from "@/lib/services/client-portal.service";

export async function GET() {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;
    const supabase = getAdminSupabaseClient();

    const { data: requests } = await supabase
      .from("service_requests")
      .select(`
        id,
        status,
        priority,
        target_completion_date,
        notes,
        created_at,
        service:services(
          id,
          name,
          slug,
          deliverables
        )
      `)
      .eq("client_id", clientId)
      .order("created_at", { ascending: false });

    const servicesWithPipelines = (requests || []).map((r: any) => ({
      ...r,
      pipeline: mapServiceStageProgress(r.status),
    }));

    return NextResponse.json({ success: true, services: servicesWithPipelines });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
