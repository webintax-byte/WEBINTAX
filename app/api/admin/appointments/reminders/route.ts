import { NextRequest, NextResponse } from "next/server";
import { processAppointmentReminders } from "@/lib/services/appointment.service";

export async function POST(_req: NextRequest) {
  try {
    const result = await processAppointmentReminders();

    return NextResponse.json({
      success: result.success,
      processedAt: result.processedAt,
      reminderCount: result.count,
      reminders: result.reminders,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Reminders POST] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
