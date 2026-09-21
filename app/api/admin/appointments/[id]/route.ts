import { NextRequest, NextResponse } from "next/server";
import { updateAppointmentAction } from "@/lib/services/appointment.service";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, scheduled_start, scheduled_end, meeting_link, notes, staff_id } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, error: "Action is required (CONFIRM, RESCHEDULE, CANCEL, COMPLETE)." },
        { status: 400 }
      );
    }

    const validActions = ["CONFIRM", "RESCHEDULE", "CANCEL", "COMPLETE"];
    if (!validActions.includes(action)) {
      return NextResponse.json(
        { success: false, error: `Invalid action. Must be one of: ${validActions.join(", ")}` },
        { status: 400 }
      );
    }

    if (action === "RESCHEDULE" && !scheduled_start) {
      return NextResponse.json(
        { success: false, error: "scheduled_start is required for RESCHEDULE action." },
        { status: 400 }
      );
    }

    const result = await updateAppointmentAction(id, {
      action,
      scheduled_start,
      scheduled_end,
      meeting_link,
      notes,
      staff_id,
    });

    return NextResponse.json({
      success: true,
      appointment: result,
      message: `Appointment ${action.toLowerCase()}ed successfully.`,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Appointments PATCH] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await updateAppointmentAction(id, {
      action: "CANCEL",
      notes: "Cancelled by admin",
    });

    return NextResponse.json({
      success: true,
      appointment: result,
      message: "Appointment cancelled successfully.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Appointments DELETE] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
