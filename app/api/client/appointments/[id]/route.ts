import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { TenantIsolationGuard } from "@/lib/security/tenant-isolation";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: appointmentId } = await params;
    const { searchParams } = new URL(req.url);
    const callerClientIdOverride = searchParams.get("callerClientId");

    let callerClientId: string;

    if (callerClientIdOverride) {
      callerClientId = callerClientIdOverride;
    } else {
      const context = await getAuthenticatedClientContext();
      if (!context) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
      callerClientId = context.clientId;
    }

    const supabase = getAdminSupabaseClient();

    const { data: apt, error } = await supabase
      .from("appointments")
      .select("id, client_id, title, consultation_type, scheduled_start, status, meeting_link")
      .eq("id", appointmentId)
      .maybeSingle();

    if (error || !apt) {
      return NextResponse.json({ success: false, error: "Appointment not found." }, { status: 404 });
    }

    // Assert Tenant Isolation
    const isolationCheck = await TenantIsolationGuard.assertClientAccess({
      callerClientId,
      targetClientId: apt.client_id,
      resourceType: "Appointment",
      resourceId: appointmentId,
      req,
    });

    if (!isolationCheck.authorized) {
      return NextResponse.json(
        { success: false, error: isolationCheck.error },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, appointment: apt });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
