import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";

export async function GET(_req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;
    const supabase = getAdminSupabaseClient();

    const { data: payments, error } = await supabase
      .from("payments")
      .select(`
        id,
        payment_number,
        amount,
        payment_date,
        payment_method,
        transaction_ref,
        status,
        notes,
        created_at,
        invoice:invoices(invoice_number, total_amount)
      `)
      .eq("client_id", clientId)
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("[ClientPaymentsAPI] Supabase query error:", error.message);
      return NextResponse.json({ success: true, payments: [] });
    }

    return NextResponse.json({ success: true, payments: payments || [] });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
