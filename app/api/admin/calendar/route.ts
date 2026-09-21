import { NextRequest, NextResponse } from "next/server";
import { getUnifiedCalendarEvents } from "@/lib/services/appointment.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start") || undefined;
    const end = searchParams.get("end") || undefined;
    const typesParam = searchParams.get("types");
    const types = typesParam ? typesParam.split(",") : undefined;

    const events = await getUnifiedCalendarEvents({ start, end, types });

    return NextResponse.json({
      success: true,
      events,
      count: events.length,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Calendar GET] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
