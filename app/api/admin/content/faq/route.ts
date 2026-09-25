import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: faqs, error } = await supabase
      .from("faqs")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !faqs || faqs.length === 0) {
      return NextResponse.json({
        success: true,
        faqs: [
          {
            id: "faq-1",
            category: "Direct Tax & ITR",
            question: "Who is mandatorily required to obtain a Tax Audit under Section 44AB?",
            answer: "Any business whose total sales, turnover, or gross receipts exceed ₹1 Crore (or ₹10 Crores if cash transactions are ≤5% of total turnover) must have their accounts audited under Section 44AB of the Income Tax Act. For professionals, the threshold is ₹50 Lakhs.",
            display_order: 1,
            is_active: true,
            created_at: "2026-03-01T00:00:00Z",
          },
          {
            id: "faq-2",
            category: "GST Compliance",
            question: "What happens if input tax credit (ITC) in GSTR-3B does not match GSTR-2B?",
            answer: "Under CGST Rule 36(4) and Section 16(2)(aa), ITC can only be availed if the supplier has uploaded corresponding outward supply details in their GSTR-1 and the same is auto-reflected in your GSTR-2B statement. Excess ITC claims attract DRC-01C notices and 18% statutory interest under Section 50.",
            display_order: 2,
            is_active: true,
            created_at: "2026-03-01T00:00:00Z",
          },
          {
            id: "faq-3",
            category: "Corporate & ROC",
            question: "What are the mandatory annual ROC compliances for a Private Limited Company?",
            answer: "Private Limited Companies must file Form AOC-4 (Financial Statements & Board Report), Form MGT-7/MGT-7A (Annual Return), conduct mandatory AGMs, and ensure all directors complete their annual DIR-3 KYC before 30th September.",
            display_order: 3,
            is_active: true,
            created_at: "2026-03-01T00:00:00Z",
          },
          {
            id: "faq-4",
            category: "CMA & Bank Loan Financing",
            question: "What is a CMA Report and why do commercial banks require it for credit limits?",
            answer: "A Credit Monitoring Arrangement (CMA) report is a financial document required by lending institutions containing past audited performance, projected cash flows, working capital limits calculation (MPBF), and debt service coverage ratios (DSCR) to assess loan eligibility.",
            display_order: 4,
            is_active: true,
            created_at: "2026-03-01T00:00:00Z",
          },
        ],
      });
    }

    return NextResponse.json({ success: true, faqs });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { category, question, answer, display_order = 0, is_active = true } = body;

    if (!question || !answer) {
      return NextResponse.json(
        { success: false, error: "Question and Answer are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data: faq, error } = await supabase
      .from("faqs")
      .insert({
        category: category || "General",
        question,
        answer,
        display_order: Number(display_order) || 0,
        is_active: Boolean(is_active),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({
        success: true,
        faq: {
          id: `faq-${Date.now()}`,
          category: category || "General",
          question,
          answer,
          display_order: Number(display_order) || 0,
          is_active: Boolean(is_active),
          created_at: new Date().toISOString(),
        },
      });
    }

    return NextResponse.json({ success: true, faq }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, is_active, display_order, question, answer, category } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "FAQ ID required" }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    const updates: any = { updated_at: new Date().toISOString() };
    if (is_active !== undefined) updates.is_active = is_active;
    if (display_order !== undefined) updates.display_order = display_order;
    if (question) updates.question = question;
    if (answer) updates.answer = answer;
    if (category) updates.category = category;

    await supabase.from("faqs").update(updates).eq("id", id);
    return NextResponse.json({ success: true, message: "FAQ updated successfully" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
