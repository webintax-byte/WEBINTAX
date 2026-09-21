import { NextRequest, NextResponse } from "next/server";
import { createFollowup, getLeadById } from "@/lib/services/crm.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const lead = await getLeadById(id);

    if (!lead) {
      return NextResponse.json({ success: false, error: "Lead not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, followups: lead.followups || [] });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const scheduledAt = body.scheduled_at || body.scheduledAt;
    const followupType = body.followup_type || body.followupType || "CALL";

    if (!scheduledAt) {
      return NextResponse.json(
        { success: false, error: "scheduled_at datetime is required." },
        { status: 400 }
      );
    }

    const followup = await createFollowup({
      lead_id: id,
      followup_type: followupType,
      scheduled_at: scheduledAt,
      notes: body.notes,
      created_by_id: body.created_by_id || body.createdById,
    });

    return NextResponse.json(
      {
        success: true,
        followup,
        message: "Follow-up scheduled successfully.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Lead Followup POST] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
