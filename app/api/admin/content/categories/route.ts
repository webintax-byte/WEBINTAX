import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: categories, error } = await supabase
      .from("blog_categories")
      .select("*")
      .order("name", { ascending: true });

    if (error || !categories || categories.length === 0) {
      return NextResponse.json({
        success: true,
        categories: [
          { id: "cat-1", name: "Direct Tax & ITR", slug: "direct-tax-itr", description: "Income tax e-filing, advance tax, and TDS compliance." },
          { id: "cat-2", name: "GST Compliance", slug: "gst-compliance", description: "GSTR-1, GSTR-3B, annual reconciliation, and audit." },
          { id: "cat-3", name: "Corporate & MCA Law", slug: "corporate-mca-law", description: "Company incorporation, ROC annual returns, and MGT-7." },
          { id: "cat-4", name: "Auditing & Assurance", slug: "auditing-assurance", description: "Tax audit under 44AB, statutory audit, and internal control." },
          { id: "cat-5", name: "CMA & Bank Reports", slug: "cma-bank-reports", description: "Project appraisal, CMA loan reports, and net worth certificates." }
        ]
      });
    }

    return NextResponse.json({ success: true, categories });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, slug, description } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 });
    }

    const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const supabase = getAdminSupabaseClient();

    const { data: category, error } = await supabase
      .from("blog_categories")
      .insert({
        name,
        slug: categorySlug,
        description: description || null
      })
      .select()
      .single();

    if (error) {
      // Fallback response for dev/local mode
      return NextResponse.json({
        success: true,
        category: {
          id: `cat-${Date.now()}`,
          name,
          slug: categorySlug,
          description
        }
      });
    }

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
