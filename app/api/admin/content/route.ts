import { NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getAdminSupabaseClient();
    const [blogsRes, faqsRes, testimonialsRes, announcementsRes] = await Promise.all([
      supabase.from("blog_posts").select("id, title, published, created_at").order("created_at", { ascending: false }).limit(5),
      supabase.from("faqs").select("id, question, category, is_active").order("created_at", { ascending: false }).limit(5),
      supabase.from("testimonials").select("id, client_name, rating, is_featured").order("created_at", { ascending: false }).limit(5),
      supabase.from("announcements").select("id, title, is_active, created_at").order("created_at", { ascending: false }).limit(5)
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        total_blogs: blogsRes.data?.length || 0,
        total_faqs: faqsRes.data?.length || 0,
        total_testimonials: testimonialsRes.data?.length || 0,
        total_announcements: announcementsRes.data?.length || 0
      },
      recent: {
        blogs: blogsRes.data || [],
        faqs: faqsRes.data || [],
        testimonials: testimonialsRes.data || [],
        announcements: announcementsRes.data || []
      }
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
