import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { billingService, LineItemInput } from "@/lib/services/billing.service";

export async function GET(req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const searchQuery = searchParams.get("search");

    let query = supabase
      .from("invoices")
      .select(`
        id,
        invoice_number,
        client_id,
        service_request_id,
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
        client:clients(id, legal_name, trade_name, pan, gstin, primary_contact_name, primary_contact_email, primary_contact_phone, registered_address, city, state, pincode),
        items:invoice_items(*),
        payments:payments(id, payment_number, amount, payment_date, payment_method, transaction_ref, status, created_at)
      `)
      .order("created_at", { ascending: false });

    if (statusFilter && statusFilter !== "ALL") {
      query = query.eq("status", statusFilter);
    }

    const { data: invoices, error } = await query;

    if (error) {
      console.error("Supabase invoices fetch error:", error.message);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Dynamic overdue status synchronization and stats calculation
    let totalBilled = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;
    let totalOverdue = 0;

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

      totalBilled += total;
      totalPaid += paid;
      totalOutstanding += Math.max(0, balance);
      if (dynamicStatus === "OVERDUE") {
        totalOverdue += Math.max(0, balance);
      }

      return {
        ...inv,
        status: dynamicStatus,
        balance_amount: balance,
      };
    });

    let filtered = evaluatedInvoices;
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = evaluatedInvoices.filter((inv: any) => {
        const clientObj = Array.isArray(inv.client) ? inv.client[0] : inv.client;
        return (
          inv.invoice_number?.toLowerCase().includes(q) ||
          clientObj?.legal_name?.toLowerCase().includes(q) ||
          clientObj?.gstin?.toLowerCase().includes(q)
        );
      });
    }

    return NextResponse.json({
      success: true,
      invoices: filtered,
      stats: {
        totalBilled,
        totalPaid,
        totalOutstanding,
        totalOverdue,
        count: evaluatedInvoices.length,
      },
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
      client_id,
      service_request_id,
      invoice_date,
      due_date,
      items,
      discount = 0,
      notes,
      terms,
    } = body;

    if (!client_id) {
      return NextResponse.json(
        { success: false, error: "Client selection is required." },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one line item is required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    // Fetch client to determine intra-state vs inter-state tax
    const { data: client, error: clientErr } = await supabase
      .from("clients")
      .select("id, legal_name, state, gstin")
      .eq("id", client_id)
      .single();

    if (clientErr || !client) {
      return NextResponse.json({ success: false, error: "Client not found." }, { status: 404 });
    }

    // Default practice state is Karnataka (state code 29 or "Karnataka")
    // Inter-state if client state is not Karnataka / GSTIN doesn't start with 29
    const clientGstin = client.gstin || "";
    const isInterState = clientGstin
      ? !clientGstin.startsWith("29")
      : client.state?.toLowerCase() !== "karnataka";

    // Calculate totals
    const lineItemInputs: LineItemInput[] = items.map((item: any) => ({
      description: item.description || "Professional Chartered Accountancy & Tax Services",
      sac_hsn_code: item.sac_hsn_code || "998231",
      quantity: Number(item.quantity) || 1,
      unit_price: Number(item.unit_price) || 0,
      discount: Number(item.discount) || 0,
      tax_rate: Number(item.tax_rate) || 18,
    }));

    const totals = billingService.calculateTotals(lineItemInputs, Number(discount), isInterState);
    const invNumber = billingService.generateInvoiceNumber();
    const defaultDueDate =
      due_date || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
    const invoiceDate = invoice_date || new Date().toISOString().slice(0, 10);

    // Insert Invoice
    const { data: invoice, error: invError } = await supabase
      .from("invoices")
      .insert({
        invoice_number: invNumber,
        client_id,
        service_request_id: service_request_id || null,
        invoice_date: invoiceDate,
        due_date: defaultDueDate,
        subtotal: totals.subtotal,
        discount: totals.discount,
        taxable_amount: totals.taxable_amount,
        cgst_amount: totals.cgst_amount,
        sgst_amount: totals.sgst_amount,
        igst_amount: totals.igst_amount,
        total_tax: totals.total_tax,
        total_amount: totals.total_amount,
        paid_amount: 0,
        balance_amount: totals.total_amount,
        status: "UNPAID",
        notes: notes || "Thank you for your business. Please quote invoice number for remittance.",
        terms:
          terms ||
          "1. Payment due within statutory terms.\n2. Interest @18% p.a. applicable on overdue invoices.\n3. All disputes subject to local jurisdiction.",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (invError || !invoice) {
      throw invError || new Error("Failed to insert invoice");
    }

    // Insert Line Items
    const lineItemInserts = lineItemInputs.map((item) => {
      const lineTaxable = Math.max(0, item.quantity * item.unit_price - (item.discount || 0));
      const lineCgst = isInterState ? 0 : Math.round(lineTaxable * 0.09 * 100) / 100;
      const lineSgst = isInterState ? 0 : Math.round(lineTaxable * 0.09 * 100) / 100;
      const lineIgst = isInterState ? Math.round(lineTaxable * 0.18 * 100) / 100 : 0;
      const lineTotal = Math.round((lineTaxable + lineCgst + lineSgst + lineIgst) * 100) / 100;

      return {
        invoice_id: invoice.id,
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

    const { error: itemsError } = await supabase.from("invoice_items").insert(lineItemInserts);
    if (itemsError) {
      console.error("Error inserting invoice items:", itemsError.message);
    }

    // Record Audit Log
    await supabase.from("audit_logs").insert({
      action: "CREATE_INVOICE",
      entity_name: "invoices",
      entity_id: invoice.id,
      new_values: {
        invoice_number: invNumber,
        client_name: client.legal_name,
        total_amount: totals.total_amount,
        items_count: items.length,
      },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: `Invoice ${invNumber} generated successfully.`,
        invoice: {
          ...invoice,
          client,
          items: lineItemInserts,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
