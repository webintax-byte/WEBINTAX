import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/documents/audit-logs
 * Retrieves document-specific audit events.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId");

    const userProfile = await getCurrentUserProfile();
    const isStaff = userProfile?.role && ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(userProfile.role);

    if (!isStaff && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Staff authorization required to view document audit history." },
        { status: 403 }
      );
    }

    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("document_audit_logs")
      .select("*, user:profiles!user_id(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (documentId) {
      query = query.eq("document_id", documentId);
    }

    const { data: logs, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      logs: logs || [],
      totalCount: (logs || []).length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load audit logs.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
