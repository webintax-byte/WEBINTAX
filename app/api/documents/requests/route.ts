import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clientIdParam = searchParams.get("clientId");
    const status = searchParams.get("status");

    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? "SUPER_ADMIN" : "CLIENT");

    let effectiveClientId: string | undefined = clientIdParam || undefined;
    if (effectiveRole === "CLIENT") {
      effectiveClientId = userProfile?.id;
    }

    const supabase = getAdminSupabaseClient();
    let query = supabase
      .from("document_requests")
      .select("*, client:clients(legal_name)")
      .order("due_date", { ascending: true });

    if (effectiveClientId) {
      query = query.eq("client_id", effectiveClientId);
    }

    if (status && status !== "ALL") {
      query = query.eq("status", status);
    }

    const { data: requests, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, requests: requests || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to load document requests.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clientId, serviceRequestId, documentTitle, description, isMandatory = true, dueDate } = body;

    if (!clientId || !documentTitle) {
      return NextResponse.json(
        { success: false, error: "Client ID and Document Title are required." },
        { status: 400 }
      );
    }

    const userProfile = await getCurrentUserProfile();
    const isStaff = userProfile?.role && ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(userProfile.role);

    if (!isStaff && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Only staff can create document requests." },
        { status: 403 }
      );
    }

    const supabase = getAdminSupabaseClient();
    const { data: request, error } = await supabase
      .from("document_requests")
      .insert({
        client_id: clientId,
        service_request_id: serviceRequestId || null,
        document_title: documentTitle,
        description: description || null,
        is_mandatory: Boolean(isMandatory),
        status: "PENDING",
        requested_by_id: userProfile?.id || null,
        due_date: dueDate || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, request, message: "Document request issued to client." }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create document request.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ success: false, error: "Request ID and status are required." }, { status: 400 });
    }

    const supabase = getAdminSupabaseClient();
    const { data: updated, error } = await supabase
      .from("document_requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, request: updated, message: `Document request marked as ${status}.` });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update document request.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
