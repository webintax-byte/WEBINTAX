import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { billingService, LineItemInput } from "@/lib/services/billing.service";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getAdminSupabaseClient();

    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(`
        *,
        client:clients(*),
        items:invoice_items(*),
        payments:payments(*)
      `)
      .eq("id", id)
      .single();

    if (error || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    const dynamicStatus = billingService.evaluateInvoiceStatus(
      Number(invoice.total_amount),
      Number(invoice.paid_amount),
      invoice.due_date,
      invoice.status
    );

    return NextResponse.json({
      success: true,
      invoice: {
        ...invoice,
        status: dynamicStatus,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      due_date,
      notes,
      terms,
      status,
      items,
      discount,
      mark_paid,
    } = body;

    const supabase = getAdminSupabaseClient();

    // Fetch existing invoice
    const { data: existing, error: fetchErr } = await supabase
      .from("invoices")
      .select("*, client:clients(state, gstin)")
      .eq("id", id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ success: false, error: "Invoice not found" }, { status: 404 });
    }

    // If mark_paid is requested
    if (mark_paid) {
      const balance = Number(existing.balance_amount || existing.total_amount);
      const payNum = billingService.generatePaymentNumber();

      // Record full payment
      await supabase.from("payments").insert({
        invoice_id: id,
        client_id: existing.client_id,
        payment_number: payNum,
        amount: balance,
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: "BANK_TRANSFER",
        transaction_ref: `DIRECT-SETTLE-${Date.now().toString().slice(-6)}`,
        status: "COMPLETED",
        notes: "Marked as Paid by Administrator",
        created_at: new Date().toISOString(),
      });

      // Update invoice to PAID
      const { data: updated, error: updateErr } = await supabase
        .from("invoices")
        .update({
          status: "PAID",
          paid_amount: existing.total_amount,
          balance_amount: 0,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (updateErr) throw updateErr;

      return NextResponse.json({
        success: true,
        message: "Invoice marked as paid and settlement payment recorded.",
        invoice: updated,
      });
    }

    // If updating line items, recompute totals
    let updatePayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (due_date) updatePayload.due_date = due_date;
    if (notes !== undefined) updatePayload.notes = notes;
    if (terms !== undefined) updatePayload.terms = terms;
    if (status) updatePayload.status = status;

    if (items && Array.isArray(items) && items.length > 0) {
      const clientGstin = existing.client?.gstin || "";
      const isInterState = clientGstin
        ? !clientGstin.startsWith("29")
        : existing.client?.state?.toLowerCase() !== "karnataka";

      const lineItemInputs: LineItemInput[] = items.map((item: any) => ({
        description: item.description,
        sac_hsn_code: item.sac_hsn_code || "998231",
        quantity: Number(item.quantity) || 1,
        unit_price: Number(item.unit_price) || 0,
        discount: Number(item.discount) || 0,
      }));

      const newTotals = billingService.calculateTotals(
        lineItemInputs,
        Number(discount !== undefined ? discount : existing.discount),
        isInterState
      );

      const paidAmount = Number(existing.paid_amount || 0);
      const newBalance = Math.max(0, newTotals.total_amount - paidAmount);
      const newStatus = billingService.evaluateInvoiceStatus(
        newTotals.total_amount,
        paidAmount,
        due_date || existing.due_date,
        status || existing.status
      );

      updatePayload = {
        ...updatePayload,
        subtotal: newTotals.subtotal,
        discount: newTotals.discount,
        taxable_amount: newTotals.taxable_amount,
        cgst_amount: newTotals.cgst_amount,
        sgst_amount: newTotals.sgst_amount,
        igst_amount: newTotals.igst_amount,
        total_tax: newTotals.total_tax,
        total_amount: newTotals.total_amount,
        balance_amount: newBalance,
        status: newStatus,
      };

      // Replace items in invoice_items
      await supabase.from("invoice_items").delete().eq("invoice_id", id);
      const lineItemInserts = lineItemInputs.map((item) => {
        const lineTaxable = Math.max(0, item.quantity * item.unit_price - (item.discount || 0));
        const lineCgst = isInterState ? 0 : Math.round(lineTaxable * 0.09 * 100) / 100;
        const lineSgst = isInterState ? 0 : Math.round(lineTaxable * 0.09 * 100) / 100;
        const lineIgst = isInterState ? Math.round(lineTaxable * 0.18 * 100) / 100 : 0;
        const lineTotal = Math.round((lineTaxable + lineCgst + lineSgst + lineIgst) * 100) / 100;

        return {
          invoice_id: id,
          description: item.description,
          sac_hsn_code: item.sac_hsn_code || "998231",
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount: item.discount || 0,
          taxable_amount: lineTaxable,
          cgst_rate: isInterState ? 0 : 9.0,
          sgst_rate: isInterState ? 0 : 9.0,
          igst_rate: isInterState ? 18.0 : 0,
          cgst_amount: lineCgst,
          sgst_amount: lineSgst,
          igst_amount: lineIgst,
          total_amount: lineTotal,
        };
      });
      await supabase.from("invoice_items").insert(lineItemInserts);
    }

    const { data: updatedInvoice, error: updateError } = await supabase
      .from("invoices")
      .update(updatePayload)
      .eq("id", id)
      .select(`
        *,
        client:clients(*),
        items:invoice_items(*),
        payments:payments(*)
      `)
      .single();

    if (updateError) throw updateError;

    // Record audit log
    await supabase.from("audit_logs").insert({
      action: "UPDATE_INVOICE",
      entity_name: "invoices",
      entity_id: id,
      new_values: updatePayload,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Invoice updated successfully.",
      invoice: updatedInvoice,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getAdminSupabaseClient();

    // In statutory accounting, we cancel / void rather than hard-deleting
    const { data: cancelled, error } = await supabase
      .from("invoices")
      .update({ status: "CANCELLED", updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    await supabase.from("audit_logs").insert({
      action: "CANCEL_INVOICE",
      entity_name: "invoices",
      entity_id: id,
      new_values: { status: "CANCELLED" },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Invoice has been cancelled.",
      invoice: cancelled,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
