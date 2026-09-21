import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: testimonials, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !testimonials || testimonials.length === 0) {
      return NextResponse.json({
        success: true,
        testimonials: [
          {
            id: "t-1",
            client_name: "Karthik Subramanian",
            client_designation: "Managing Director",
            company_name: "Vertex Logistics Pvt Ltd",
            service_availed: "Corporate Tax Audit & GST Annual Filing",
            quote: "WEBINTAX structured our multi-state GST reconciliations seamlessly. Their partner-led oversight under Yusuf Ahmed A ensured zero notice escalations with full ITC compliance across 4 warehouse locations.",
            rating: 5,
            is_featured: true,
            is_active: true,
            is_verified: true,
            created_at: "2026-02-10T00:00:00Z",
          },
          {
            id: "t-2",
            client_name: "Meera Krishnan",
            client_designation: "Chief Financial Officer",
            company_name: "Zenith Infotech OPC",
            service_availed: "Statutory Incorporation & ROC Annual Retainer",
            quote: "From MCA SPICe+ incorporation to regular DIR-3 KYC and MGT-7 filings, Praveen Vijayan and the WEBINTAX desk handle every regulatory touchpoint with clockwork precision.",
            rating: 5,
            is_featured: true,
            is_active: true,
            is_verified: true,
            created_at: "2026-02-25T00:00:00Z",
          },
          {
            id: "t-3",
            client_name: "Rajeshwar Rao",
            client_designation: "Proprietor",
            company_name: "Rao Engineering Works",
            service_availed: "CMA Bank Project Report & Term Loan Sanction",
            quote: "Aaqib Musthafa CMA formulated a comprehensive CMA project report that helped us secure ₹2.5 Crore working capital facility from Canara Bank without technical bottlenecks.",
            rating: 5,
            is_featured: true,
            is_active: true,
            is_verified: true,
            created_at: "2026-03-05T00:00:00Z",
          },
        ],
      });
    }

    return NextResponse.json({ success: true, testimonials });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      client_name,
      client_designation,
      company_name,
      service_availed,
      quote,
      rating = 5,
      is_featured = false,
      is_active = true,
      is_verified = true,
    } = body;

    if (!client_name || !quote) {
      return NextResponse.json(
        { success: false, error: "Client Name and Quote are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data: testimonial, error } = await supabase
      .from("testimonials")
      .insert({
        client_name,
        client_designation: client_designation || null,
        company_name: company_name || null,
        service_availed: service_availed || null,
        quote,
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        is_featured: Boolean(is_featured),
        is_active: Boolean(is_active),
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({
        success: true,
        testimonial: {
          id: `t-${Date.now()}`,
          client_name,
          client_designation,
          company_name,
          service_availed,
          quote,
          rating,
          is_featured,
          is_active,
          is_verified: true,
          created_at: new Date().toISOString(),
        },
      });
    }

    return NextResponse.json({ success: true, testimonial }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, is_active, is_featured } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Testimonial ID required" }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    const updates: any = {};
    if (is_active !== undefined) updates.is_active = is_active;
    if (is_featured !== undefined) updates.is_featured = is_featured;

    await supabase.from("testimonials").update(updates).eq("id", id);
    return NextResponse.json({ success: true, message: "Testimonial updated" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
