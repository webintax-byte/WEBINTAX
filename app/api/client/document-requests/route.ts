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

    const { data: requests } = await supabase
      .from("document_requests")
      .select("*")
      .eq("client_id", clientId)
      .order("due_date", { ascending: true });

    return NextResponse.json({ success: true, requests: requests || [] });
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

    const { clientId } = context;
    const body = await req.json();
    const { request_id, _file_name, document_title } = body;

    if (!request_id) {
      return NextResponse.json(
        { success: false, error: "Document Request ID is required." },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabaseClient();

    // 1. Mark document_request as UPLOADED
    await supabase
      .from("document_requests")
      .update({ status: "UPLOADED", updated_at: new Date().toISOString() })
      .eq("id", request_id)
      .eq("client_id", clientId);

    // 2. Also register in documents table
    await supabase.from("documents").insert({
      client_id: clientId,
      title: document_title || "Fulfillment of Document Request",
      category: "Compliance Upload",
      status: "UNDER_REVIEW",
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Requested document uploaded and sent for verification.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
