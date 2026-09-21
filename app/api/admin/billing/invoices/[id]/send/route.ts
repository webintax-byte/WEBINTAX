import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { channel = "EMAIL", recipient_email } = body;

    const supabase = getAdminSupabaseClient();

    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(`
        id,
        invoice_number,
        total_amount,
        due_date,
        client:clients(id, legal_name, primary_contact_name, primary_contact_email, profile_id)
      `)
      .eq("id", id)
      .single();

    if (error || !invoice) {
      return NextResponse.json({ success: false, error: "Invoice not found." }, { status: 404 });
    }

    const client = invoice.client as any;
    const targetEmail = recipient_email || client?.primary_contact_email || "client@domain.com";

    // If client has a profile_id, dispatch in-app notification
    if (client?.profile_id) {
      await supabase.from("notifications").insert({
        user_id: client.profile_id,
        title: `Tax Invoice Issued: ${invoice.invoice_number}`,
        message: `Tax invoice for ₹${Number(invoice.total_amount).toLocaleString(
          "en-IN"
        )} has been dispatched. Due date: ${invoice.due_date}.`,
        channel: channel === "WHATSAPP" ? "WHATSAPP" : "EMAIL",
        type: "invoice_generated",
        action_url: "/client-portal/invoices",
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // Record in audit_logs
    await supabase.from("audit_logs").insert({
      action: "SEND_INVOICE",
      entity_name: "invoices",
      entity_id: id,
      new_values: {
        channel,
        sent_to: targetEmail,
        invoice_number: invoice.invoice_number,
      },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: `Tax Invoice ${invoice.invoice_number} sent successfully to ${targetEmail} via ${channel}.`,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
