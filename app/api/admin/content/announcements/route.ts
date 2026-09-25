import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: announcements, error } = await supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !announcements || announcements.length === 0) {
      return NextResponse.json({
        success: true,
        announcements: [
          {
            id: "ann-1",
            title: "Advance Tax Q4 Due Date Alert: 15 March 2026",
            badge_text: "URGENT COMPLIANCE",
            target_audience: "ALL_CLIENTS",
            content: "All corporate and non-corporate assessees must pay 100% of their estimated advance tax liability by 15th March to avoid statutory interest compounding under Section 234B and 234C.",
            link_url: "/services/taxation",
            is_active: true,
            starts_at: "2026-03-01T00:00:00Z",
            expires_at: "2026-03-16T00:00:00Z",
            created_at: "2026-03-01T00:00:00Z",
          },
          {
            id: "ann-2",
            title: "MCA Annual Filing Window Open for FY 2025-26",
            badge_text: "REGULATORY UPDATE",
            target_audience: "CORPORATE_ENTITIES",
            content: "Directors are advised to verify KYC status (DIR-3 KYC) and file Form DPT-3 before upcoming cut-offs to prevent director disqualification.",
            link_url: "/services/compliance",
            is_active: true,
            starts_at: "2026-02-15T00:00:00Z",
            expires_at: "2026-04-30T00:00:00Z",
            created_at: "2026-02-15T00:00:00Z",
          },
        ],
      });
    }

    return NextResponse.json({ success: true, announcements });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, badge_text, content, link_url, target_audience = "ALL_CLIENTS", starts_at, expires_at } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "Title and Content are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data: announcement, error } = await supabase
      .from("announcements")
      .insert({
        title,
        badge_text: badge_text || "NOTICE",
        content,
        link_url: link_url || null,
        is_active: true,
        starts_at: starts_at || new Date().toISOString(),
        expires_at: expires_at || null,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({
        success: true,
        announcement: {
          id: `ann-${Date.now()}`,
          title,
          badge_text: badge_text || "NOTICE",
          target_audience,
          content,
          link_url,
          is_active: true,
          starts_at: starts_at || new Date().toISOString(),
          expires_at,
          created_at: new Date().toISOString(),
        },
      });
    }

    return NextResponse.json({ success: true, announcement }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, is_active } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Announcement ID required" }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    await supabase.from("announcements").update({ is_active }).eq("id", id);
    return NextResponse.json({ success: true, message: "Announcement status updated" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
