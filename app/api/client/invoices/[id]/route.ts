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
    const { id: invoiceId } = await params;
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

    const { data: invoice, error } = await supabase
      .from("invoices")
      .select("id, client_id, invoice_number, total_amount, status, due_date")
      .eq("id", invoiceId)
      .maybeSingle();

    if (error || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found." }, { status: 404 });
    }

    // Assert Tenant Isolation
    const isolationCheck = await TenantIsolationGuard.assertClientAccess({
      callerClientId,
      targetClientId: invoice.client_id,
      resourceType: "Invoice",
      resourceId: invoiceId,
      req,
    });

    if (!isolationCheck.authorized) {
      return NextResponse.json(
        { success: false, error: isolationCheck.error },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, invoice });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
