import { NextRequest, NextResponse } from "next/server";
import { reportsAnalyticsService, ReportKey } from "@/lib/services/reports.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const reportKey = (searchParams.get("report") || "REVENUE_REPORT") as ReportKey;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const clientId = searchParams.get("clientId") || undefined;
    const staffId = searchParams.get("staffId") || undefined;
    const status = searchParams.get("status") || undefined;
    const category = searchParams.get("category") || undefined;

    const data = await reportsAnalyticsService.getReportAnalytics({
      reportKey,
      startDate,
      endDate,
      clientId,
      staffId,
      status,
      category,
    });

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
