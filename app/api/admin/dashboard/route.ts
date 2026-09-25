import { NextRequest, NextResponse } from "next/server";
import {
  getDashboardMetrics,
  getAttentionCenterItems,
  getDashboardCharts,
} from "@/lib/services/admin-management";

export async function GET(_req: NextRequest) {
  try {
    const [metrics, attentionItems, charts] = await Promise.all([
      getDashboardMetrics(),
      getAttentionCenterItems(),
      getDashboardCharts(),
    ]);

    return NextResponse.json({
      success: true,
      metrics,
      attentionItems,
      charts,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Admin Dashboard] Exception:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
