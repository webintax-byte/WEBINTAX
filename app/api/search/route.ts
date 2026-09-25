import { NextRequest, NextResponse } from "next/server";
import { globalSearchService } from "@/lib/services/search.service";
import { enforceRateLimit } from "@/lib/security/rate-limiter";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const rateCheck = enforceRateLimit(req, "global_search", 30, 60000);
    if (!rateCheck.allowed) {
      return rateCheck.response!;
    }

    const userProfile = await getCurrentUserProfile();
    const isStaff = userProfile?.role && ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(userProfile.role);
    if (!isStaff && process.env.NODE_ENV === "production") {
      return NextResponse.json({ success: false, error: "Forbidden: Staff authorization required for global search." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const rawQuery = searchParams.get("q") || "";
    const query = rawQuery.replace(/[<>]/g, "").slice(0, 100).trim();
    const type = searchParams.get("type") || "ALL";

    if (!query || query.length === 0) {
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
