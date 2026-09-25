import { NextRequest, NextResponse } from "next/server";
import { getTodayFollowups, updateFollowup } from "@/lib/services/crm.service";

export async function GET(_req: NextRequest) {
  try {
    const data = await getTodayFollowups();
    return NextResponse.json({ success: true, ...data });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Followups GET] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, outcome, notes } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "Follow-up ID and status are required." },
        { status: 400 }
      );
    }

    const updated = await updateFollowup(id, {
      status,
      outcome,
      notes,
    });

    return NextResponse.json({
      success: true,
      followup: updated,
      message: "Follow-up updated successfully.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Followups PATCH] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
