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
    const { id: messageId } = await params;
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

    const { data: msg, error } = await supabase
      .from("client_messages")
      .select("id, client_id, subject, message, is_read, created_at")
      .eq("id", messageId)
      .maybeSingle();

    if (error || !msg) {
      return NextResponse.json({ success: false, error: "Message not found." }, { status: 404 });
    }

    // Assert Tenant Isolation
    const isolationCheck = await TenantIsolationGuard.assertClientAccess({
      callerClientId,
      targetClientId: msg.client_id,
      resourceType: "Message",
      resourceId: messageId,
      req,
    });

    if (!isolationCheck.authorized) {
      return NextResponse.json(
        { success: false, error: isolationCheck.error },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, message: msg });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
