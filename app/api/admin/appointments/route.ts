import { NextRequest, NextResponse } from "next/server";
import {
  getAppointments,
  createAppointment,
} from "@/lib/services/appointment.service";
import { APPOINTMENT_TYPES, AppointmentType } from "@/lib/constants/appointments-config";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const type = searchParams.get("type") || undefined;
    const staffId = searchParams.get("staffId") || undefined;
    const clientId = searchParams.get("clientId") || undefined;
    const start = searchParams.get("start") || undefined;
    const end = searchParams.get("end") || undefined;

    const appointments = await getAppointments({
      status,
      type,
      staffId,
      clientId,
      start,
      end,
    });

    return NextResponse.json({
      success: true,
      appointments,
      appointmentTypes: APPOINTMENT_TYPES,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Appointments GET] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      client_id,
      staff_id,
      consultation_type,
      scheduled_start,
      scheduled_end,
      duration_minutes,
      meeting_link,
      client_notes,
      internal_notes,
    } = body;

    if (!title || !scheduled_start) {
      return NextResponse.json(
        { success: false, error: "Title and scheduled start date/time are required." },
        { status: 400 }
      );
    }

    const aptType: AppointmentType =
      consultation_type && APPOINTMENT_TYPES.includes(consultation_type)
        ? consultation_type
        : "Consultation";

    const appointment = await createAppointment({
      title: title.trim(),
      client_id: client_id || null,
      staff_id: staff_id || null,
      consultation_type: aptType,
      scheduled_start,
      scheduled_end,
      duration_minutes: duration_minutes ? Number(duration_minutes) : 30,
      meeting_link,
      client_notes,
      internal_notes,
    });

    return NextResponse.json({ success: true, appointment }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Appointments POST] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
