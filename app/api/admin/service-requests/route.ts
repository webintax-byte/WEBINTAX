import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(_req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("service_requests")
      .select("*, client:clients(id, legal_name, primary_contact_name, primary_contact_phone), service:services(id, name, slug)")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ success: true, serviceRequests: data || [] });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { client_id, service_id, target_completion_date, priority, _notes } = body;

    if (!client_id || !service_id) {
      return NextResponse.json(
        { success: false, error: "Client ID and Service ID are required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("service_requests")
      .insert({
        client_id,
        service_id,
        status: "NEW",
        priority: priority || "MEDIUM",
        target_completion_date: target_completion_date || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("*, client:clients(legal_name), service:services(name)")
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, serviceRequest: data }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
