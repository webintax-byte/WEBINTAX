import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { billingService } from "@/lib/services/billing.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const callerClientIdOverride = searchParams.get("callerClientId");
    const context = await getAuthenticatedClientContext(callerClientIdOverride || undefined);
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;
    const supabase = getAdminSupabaseClient();

    const { data: invoices, error } = await supabase
      .from("invoices")
      .select(`
        id,
        invoice_number,
        invoice_date,
        due_date,
        subtotal,
        discount,
        taxable_amount,
        cgst_amount,
        sgst_amount,
        igst_amount,
        total_tax,
        total_amount,
        paid_amount,
        balance_amount,
        status,
        notes,
        terms,
        created_at,
        items:invoice_items(*),
        payments:payments(id, payment_number, amount, payment_date, payment_method, transaction_ref, status)
      `)
      .eq("client_id", clientId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Dynamic overdue status sync
    const evaluatedInvoices = (invoices || []).map((inv) => {
      const dynamicStatus = billingService.evaluateInvoiceStatus(
        Number(inv.total_amount),
        Number(inv.paid_amount),
        inv.due_date,
        inv.status
      );

      const total = Number(inv.total_amount || 0);
      const paid = Number(inv.paid_amount || 0);
      const balance = Number(inv.balance_amount || total - paid);

      return {
        ...inv,
        status: dynamicStatus,
        balance_amount: balance,
      };
    });

    return NextResponse.json({ success: true, invoices: evaluatedInvoices });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(_req: NextRequest) {
  return NextResponse.json(
    {
      success: false,
      error:
        "Online payments are disabled. WEBINTAX does not process online payments through the website. All payments are handled manually by contacting WEBINTAX authorized staff.",
    },
    { status: 403 }
  );
}
