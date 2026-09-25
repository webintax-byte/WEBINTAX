import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";

export async function GET(_req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { client } = context;
    return NextResponse.json({ success: true, profile: client });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { clientId } = context;
    const body = await req.json();
    const {
      primary_contact_name,
      primary_contact_phone,
      registered_address,
      billing_address,
      city,
      state,
      pincode,
    } = body;

    const supabase = getAdminSupabaseClient();
    const { data: updatedClient, error } = await supabase
      .from("clients")
      .update({
        primary_contact_name,
        primary_contact_phone,
        registered_address,
        billing_address,
        city,
        state,
        pincode,
        updated_at: new Date().toISOString(),
      })
      .eq("id", clientId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      profile: updatedClient,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
