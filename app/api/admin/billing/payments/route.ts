import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { billingService } from "@/lib/services/billing.service";

export async function GET(req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get("invoice_id");
    const clientId = searchParams.get("client_id");

    let query = supabase
      .from("payments")
      .select(`
        id,
        invoice_id,
        client_id,
        payment_number,
        amount,
        payment_date,
        payment_method,
        transaction_ref,
        status,
        notes,
        created_at,
        client:clients(id, legal_name, primary_contact_name, primary_contact_email, gstin),
        invoice:invoices(id, invoice_number, total_amount, paid_amount, balance_amount, status)
      `)
      .order("created_at", { ascending: false });

    if (invoiceId) {
      query = query.eq("invoice_id", invoiceId);
    }
    if (clientId) {
      query = query.eq("client_id", clientId);
    }

    const { data: payments, error } = await query;

    if (error) {
      console.warn("Supabase payments fetch error, returning fallback:", error.message);
      return NextResponse.json({
        success: true,
        payments: [],
      });
    }

    const totalCollected = (payments || []).reduce(
      (acc, p) => acc + Number(p.amount || 0),
      0
    );

    return NextResponse.json({
      success: true,
      payments: payments || [],
      totalCollected,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      invoice_id,
      client_id,
      amount,
      payment_date,
      payment_method = "BANK_TRANSFER",
      transaction_ref,
      notes,
    } = body;

    if (!invoice_id || !amount || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: "Valid invoice and payment amount (> 0) are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    // Fetch the target invoice
    const { data: invoice, error: invError } = await supabase
      .from("invoices")
      .select("id, client_id, invoice_number, total_amount, paid_amount, balance_amount, status, due_date")
      .eq("id", invoice_id)
      .single();

    if (invError || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found." }, { status: 404 });
    }

    const paymentAmount = Number(amount);
    const targetClientId = client_id || invoice.client_id;
    const currentPaid = Number(invoice.paid_amount || 0);
    const totalAmount = Number(invoice.total_amount || 0);

    const newPaidAmount = Math.round((currentPaid + paymentAmount) * 100) / 100;
    const newBalanceAmount = Math.max(0, Math.round((totalAmount - newPaidAmount) * 100) / 100);

    // Dynamic status determination: PARTIAL vs PAID
    const newStatus = billingService.evaluateInvoiceStatus(
      totalAmount,
      newPaidAmount,
      invoice.due_date,
      invoice.status
    );

    const payNum = billingService.generatePaymentNumber();
    const paymentDate = payment_date || new Date().toISOString().slice(0, 10);
    const txnRef = transaction_ref || `TXN-${Date.now().toString().slice(-8)}`;

    // 1. Insert Payment Voucher
    const { data: payment, error: payError } = await supabase
      .from("payments")
      .insert({
        invoice_id,
        client_id: targetClientId,
        payment_number: payNum,
        amount: paymentAmount,
        payment_date: paymentDate,
        payment_method,
        transaction_ref: txnRef,
        status: "COMPLETED",
        notes: notes || (newBalanceAmount === 0 ? "Full Payment Settlement" : "Partial Payment Installment"),
        created_at: new Date().toISOString(),
      })
      .select(`
        *,
        client:clients(legal_name),
        invoice:invoices(invoice_number, total_amount)
      `)
      .single();

    if (payError) throw payError;

    // 2. Update Invoice Paid Amount, Balance Amount, and Status
    const { data: updatedInvoice, error: updateError } = await supabase
      .from("invoices")
      .update({
        paid_amount: newPaidAmount,
        balance_amount: newBalanceAmount,
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", invoice_id)
      .select()
      .single();

    if (updateError) throw updateError;

    // 3. Record Audit Log
    await supabase.from("audit_logs").insert({
      action: "RECORD_PAYMENT",
      entity_name: "payments",
      entity_id: payment.id,
      new_values: {
        payment_number: payNum,
        amount: paymentAmount,
        invoice_number: invoice.invoice_number,
        new_status: newStatus,
        remaining_balance: newBalanceAmount,
      },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: `Payment ${payNum} of ₹${paymentAmount.toLocaleString(
          "en-IN"
        )} recorded successfully. Invoice status: ${newStatus}.`,
        payment,
        invoice: updatedInvoice,
        newStatus,
        remainingBalance: newBalanceAmount,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
