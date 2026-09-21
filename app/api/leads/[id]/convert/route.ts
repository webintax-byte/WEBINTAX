import { NextRequest, NextResponse } from "next/server";
import { convertLeadToClient } from "@/lib/services/crm.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));

    const result = await convertLeadToClient(id, body);

    return NextResponse.json({
      success: true,
      client: result.client,
      lead: result.lead,
      wasExisting: result.wasExisting,
      message: result.wasExisting
        ? "Lead linked to existing client record."
        : "Lead successfully converted to new client.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Convert Lead] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
