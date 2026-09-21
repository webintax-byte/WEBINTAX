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
    const { id: serviceRequestId } = await params;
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

    const { data: sReq, error } = await supabase
      .from("service_requests")
      .select("id, client_id, status, priority, service:services(name)")
      .eq("id", serviceRequestId)
      .maybeSingle();

    if (error || !sReq) {
      return NextResponse.json({ success: false, error: "Service request not found." }, { status: 404 });
    }

    // Assert Tenant Isolation
    const isolationCheck = await TenantIsolationGuard.assertClientAccess({
      callerClientId,
      targetClientId: sReq.client_id,
      resourceType: "Service",
      resourceId: serviceRequestId,
      req,
    });

    if (!isolationCheck.authorized) {
      return NextResponse.json(
        { success: false, error: isolationCheck.error },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, serviceRequest: sReq });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
