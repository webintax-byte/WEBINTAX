import { NextRequest, NextResponse } from "next/server";
import { getLeadById, updateLead } from "@/lib/services/crm.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const lead = await getLeadById(id);

    if (!lead) {
      return NextResponse.json({ success: false, error: "Lead not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, lead });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await updateLead(id, {
      full_name: body.full_name,
      company_name: body.company_name,
      email: body.email,
      phone: body.phone,
      city: body.city,
      state: body.state,
      service_interested_id: body.service_interested_id,
      service_text: body.service_text,
      source: body.source,
      status: body.status,
      estimated_value: body.estimated_value !== undefined ? Number(body.estimated_value) : undefined,
      assigned_to_id: body.assigned_to_id,
      notes: body.notes,
    });

    return NextResponse.json({
      success: true,
      lead: updated,
      message: "Lead updated successfully.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await updateLead(id, {
      status: body.status,
      notes: body.notes,
      assigned_to_id: body.assignedToId || body.assigned_to_id,
    });

    return NextResponse.json({
      success: true,
      lead: updated,
      message: "Lead updated successfully.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
