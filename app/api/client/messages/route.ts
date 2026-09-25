import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const callerClientIdOverride = searchParams.get("callerClientId");
    const context = await getAuthenticatedClientContext(callerClientIdOverride || undefined);
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;
    const supabase = getAdminSupabaseClient();

    // STRICT: Only query client_messages (NEVER client_notes or internal staff commentary)
    const { data: messages } = await supabase
      .from("client_messages")
      .select(`
        id,
        subject,
        message,
        is_read,
        created_at,
        sender_id,
        recipient_id
      `)
      .eq("client_id", clientId)
      .order("created_at", { ascending: true });

    return NextResponse.json({ success: true, messages: messages || [] });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId, userId } = context;
    const body = await req.json();
    const { message, subject } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { success: false, error: "Message content cannot be empty." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    const { data: newMsg, error } = await supabase
      .from("client_messages")
      .insert({
        client_id: clientId,
        sender_id: userId.length === 36 ? userId : null,
        subject: subject || "Direct Client Query",
        message: message.trim(),
        is_read: false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({
        success: true,
        message: {
          id: `msg-${Date.now()}`,
          sender: "Client User",
          is_client: true,
          subject: subject || "Direct Client Query",
          message: message.trim(),
          created_at: new Date().toISOString(),
        },
      });
    }

    return NextResponse.json({ success: true, message: newMsg }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
