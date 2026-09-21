import { NextRequest, NextResponse } from "next/server";
import { globalSearchService } from "@/lib/services/search.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";
    const type = searchParams.get("type") || "ALL";

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        success: true,
        query: "",
        totalResults: 0,
        resultsByType: {
          CLIENT: [],
          LEAD: [],
          SERVICE: [],
          DOCUMENT: [],
          INVOICE: [],
          TASK: [],
          APPOINTMENT: [],
        },
        allResults: [],
      });
    }

    const searchResponse = await globalSearchService.search(query, type);

    return NextResponse.json({
      success: true,
      ...searchResponse,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
