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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoice_id, payment_method = "UPI", amount, callerClientId } = body;
    const methodMap: Record<string, string> = {
      NEFT: "BANK_TRANSFER",
      RTGS: "BANK_TRANSFER",
      IMPS: "BANK_TRANSFER",
      WIRE: "BANK_TRANSFER",
      CHEQUE: "BANK_TRANSFER",
      DEBIT_CARD: "CREDIT_CARD",
    };
    const dbPaymentMethod = methodMap[(payment_method || "").toUpperCase()] || payment_method || "UPI";

    const context = await getAuthenticatedClientContext(callerClientId || undefined);
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;

    if (!invoice_id) {
      return NextResponse.json({ success: false, error: "Invoice ID required." }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();

    // Fetch the client's invoice
    const { data: invoice, error: invErr } = await supabase
      .from("invoices")
      .select("id, client_id, invoice_number, total_amount, paid_amount, balance_amount, status, due_date")
      .eq("id", invoice_id)
      .eq("client_id", clientId)
      .single();

    if (invErr || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found." }, { status: 404 });
    }

    const totalAmount = Number(invoice.total_amount || 0);
    const currentPaid = Number(invoice.paid_amount || 0);
    const currentBalance = Number(invoice.balance_amount || totalAmount - currentPaid);

    // If client supplied custom payment amount, use that, else default to full remaining balance
    const payAmount = amount && Number(amount) > 0 ? Math.min(Number(amount), currentBalance) : currentBalance;

    if (payAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Invoice has already been settled in full." },
        { status: 400 }
      );
    }

    const newPaidAmount = Math.round((currentPaid + payAmount) * 100) / 100;
    const newBalanceAmount = Math.max(0, Math.round((totalAmount - newPaidAmount) * 100) / 100);

    const newStatus = billingService.evaluateInvoiceStatus(
      totalAmount,
      newPaidAmount,
      invoice.due_date,
      invoice.status
    );

    const payNum = billingService.generatePaymentNumber();
    const txnRef = `${dbPaymentMethod}-ONLINE-${Date.now().toString().slice(-8)}`;

    // Insert payment receipt
    const { data: payment, error: payError } = await supabase
      .from("payments")
      .insert({
        invoice_id,
        client_id: clientId,
        payment_number: payNum,
        amount: payAmount,
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: dbPaymentMethod,
        transaction_ref: txnRef,
        status: "COMPLETED",
        notes: newBalanceAmount === 0 ? "Client Portal Online Full Settlement" : "Client Portal Online Partial Payment",
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (payError) throw payError;

    // Update invoice
    await supabase
      .from("invoices")
      .update({
        paid_amount: newPaidAmount,
        balance_amount: newBalanceAmount,
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", invoice_id);

    return NextResponse.json({
      success: true,
      message: `Payment of ₹${payAmount.toLocaleString(
        "en-IN"
      )} successful! E-receipt ${payNum} generated.`,
      payment,
      newStatus,
      remainingBalance: newBalanceAmount,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
