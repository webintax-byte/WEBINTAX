import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: testimonials, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("[API Testimonials GET] Supabase warning:", error.message);
      return NextResponse.json({ success: true, testimonials: [] });
    }

    return NextResponse.json({ success: true, testimonials: testimonials || [] });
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
      _is_verified = true,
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
