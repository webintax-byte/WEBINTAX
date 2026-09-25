import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: expenses, error } = await supabase
      .from("expenses")
      .select(`
        id,
        title,
        amount,
        expense_date,
        paid_to,
        payment_method,
        is_reimbursable,
        created_at,
        category:expense_categories(id, name),
        client:clients(id, legal_name)
      `)
      .order("expense_date", { ascending: false });

    // Also fetch categories
    const { data: categories } = await supabase
      .from("expense_categories")
      .select("id, name")
      .order("name", { ascending: true });

    if (error) {
      console.warn("Supabase expenses fetch error:", error.message);
      return NextResponse.json({
        success: true,
        expenses: [],
        categories: categories || [],
      });
    }

    return NextResponse.json({
      success: true,
      expenses: expenses || [],
      categories: categories || [],
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, amount, category_id, paid_to, payment_method, is_reimbursable, billable_to_client_id } = body;

    if (!title || !amount) {
      return NextResponse.json(
        { success: false, error: "Title and Amount are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    
    // Ensure we have a valid category_id
    let catId = category_id;
    if (!catId) {
      const { data: firstCat } = await supabase.from("expense_categories").select("id").limit(1).maybeSingle();
      if (firstCat?.id) catId = firstCat.id;
    }

    const { data: expense, error } = await supabase
      .from("expenses")
      .insert({
        title,
        amount: Number(amount),
        category_id: catId,
        paid_to: paid_to || null,
        payment_method: payment_method || "BANK_TRANSFER",
        is_reimbursable: Boolean(is_reimbursable),
        billable_to_client_id: billable_to_client_id || null,
        expense_date: new Date().toISOString().slice(0, 10),
        created_at: new Date().toISOString(),
      })
      .select(`
        *,
        category:expense_categories(id, name),
        client:clients(id, legal_name)
      `)
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, expense }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
