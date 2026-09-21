import { NextRequest, NextResponse } from "next/server";
import {
  getServiceById,
  updateService,
  toggleServiceActive,
} from "@/lib/services/service-catalogue";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const service = await getServiceById(id);

    if (!service) {
      return NextResponse.json(
        { success: false, error: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, service });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await updateService(id, {
      category_id: body.category_id,
      name: body.name,
      slug: body.slug ? body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") : undefined,
      short_description: body.short_description,
      full_description: body.full_description,
      base_price: body.base_price !== undefined ? Number(body.base_price) : undefined,
      govt_fee: body.govt_fee !== undefined ? Number(body.govt_fee) : undefined,
      turnaround_days: body.turnaround_days !== undefined ? Number(body.turnaround_days) : undefined,
      deliverables: body.deliverables,
      requirements: body.requirements,
      is_active: body.is_active,
    });

    return NextResponse.json({
      success: true,
      service: updated,
      message: "Service updated successfully.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (typeof body.is_active !== "boolean") {
      return NextResponse.json(
        { success: false, error: "is_active boolean is required." },
        { status: 400 }
      );
    }

    const updated = await toggleServiceActive(id, body.is_active);

    return NextResponse.json({
      success: true,
      service: updated,
      message: `Service ${body.is_active ? "activated" : "deactivated"} successfully.`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
