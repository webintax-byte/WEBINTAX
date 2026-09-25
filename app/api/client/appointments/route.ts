import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { APPOINTMENT_TYPES, AppointmentType } from "@/lib/constants/appointments-config";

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

    const { data: appointments, error } = await supabase
      .from("appointments")
      .select(`
        id,
        title,
        consultation_type,
        scheduled_start,
        scheduled_end,
        status,
        meeting_link,
        client_notes,
        staff:profiles!staff_id(id, full_name, email)
      `)
      .eq("client_id", clientId)
      .order("scheduled_start", { ascending: false });

    if (error) {
      console.error("[Client Appointments GET Error]", error);
      return NextResponse.json({ success: false, error: "Failed to retrieve appointments." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      appointments: appointments || [],
      appointmentTypes: APPOINTMENT_TYPES,
    });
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
    const { title, consultation_type, scheduled_start, staff_id, client_notes } = body;

    if (!title || typeof title !== "string" || !scheduled_start) {
      return NextResponse.json(
        { success: false, error: "Title and Scheduled Date are required." },
        { status: 400 }
      );
    }

    const sanitizedTitle = title.replace(/[<>]/g, "").trim();
    const sanitizedClientNotes = typeof client_notes === "string" ? client_notes.replace(/[<>]/g, "").trim() : null;

    const aptType: AppointmentType =
      consultation_type && APPOINTMENT_TYPES.includes(consultation_type)
        ? consultation_type
        : "Consultation";

    const supabase = getAdminSupabaseClient();
    const startTime = new Date(scheduled_start);
    if (isNaN(startTime.getTime())) {
      return NextResponse.json({ success: false, error: "Invalid scheduled start time." }, { status: 400 });
    }
    const endTime = new Date(startTime.getTime() + 45 * 60 * 1000);

    const meetingLink = `https://meet.google.com/wbt-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`;

    const { data: apt, error } = await supabase
      .from("appointments")
      .insert({
        client_id: clientId,
        staff_id: staff_id || null,
        title: sanitizedTitle,
        consultation_type: aptType,
        scheduled_start: startTime.toISOString(),
        scheduled_end: endTime.toISOString(),
        status: "SCHEDULED",
        meeting_link: meetingLink,
        client_notes: sanitizedClientNotes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select(`
        id,
        title,
        consultation_type,
        scheduled_start,
        scheduled_end,
        status,
        meeting_link,
        client_notes,
        created_at
      `)
      .single();

    if (error) {
      console.error("[Client Appointments POST Error]", error);
      return NextResponse.json(
        { success: false, error: "Database error: Could not schedule appointment." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, appointment: apt }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
