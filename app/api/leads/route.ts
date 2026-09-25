import { NextRequest, NextResponse } from "next/server";
import {
  getLeads,
  createLead,
  recordWebsiteEnquiry,
  getPipelineMetrics,
  getAssignableStaff,
  LeadStatus,
} from "@/lib/services/crm.service";
import { enforceRateLimit } from "@/lib/security/rate-limiter";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export async function GET(req: NextRequest) {
  try {
    const userProfile = await getCurrentUserProfile();
    const isStaff = userProfile?.role && ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"].includes(userProfile.role);
    if (!isStaff && process.env.NODE_ENV === "production") {
      return NextResponse.json({ success: false, error: "Forbidden: Staff authorization required." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const source = searchParams.get("source") || undefined;
    const assigned_to_id = searchParams.get("assigned_to_id") || undefined;
    const search = searchParams.get("search") || undefined;
    const sort_by = (searchParams.get("sort_by") as any) || "created_at";
    const sort_dir = (searchParams.get("sort_dir") as any) || "desc";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const [leadsResult, metrics, staffList] = await Promise.all([
      getLeads({
        status,
        source,
        assigned_to_id,
        search,
        sort_by,
        sort_dir,
        page,
        limit,
      }),
      getPipelineMetrics(),
      getAssignableStaff(),
    ]);

    return NextResponse.json({
      success: true,
      ...leadsResult,
      metrics,
      staffList,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Leads GET] Exception:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateCheck = enforceRateLimit(req, "leads_post", 15, 60000);
    if (!rateCheck.allowed) {
      return rateCheck.response!;
    }

    const body = await req.json();

    // Check if it's an admin direct lead creation or a public website enquiry
    if (body.is_admin_create) {
      const {
        full_name,
        company_name,
        email,
        phone,
        city,
        state,
        service_interested_id,
        service_text,
        source,
        status,
        estimated_value,
        assigned_to_id,
        notes,
      } = body;

      if (!full_name || !phone || !email) {
        return NextResponse.json(
          { success: false, error: "Full name, phone, and email are mandatory." },
          { status: 400 }
        );
      }

      const lead = await createLead({
        full_name,
        company_name,
        email,
        phone,
        city,
        state,
        service_interested_id,
        service_text,
        source: source || "Website",
        status: (status as LeadStatus) || "NEW",
        estimated_value: estimated_value ? Number(estimated_value) : undefined,
        assigned_to_id: assigned_to_id || undefined,
        notes,
      });

      return NextResponse.json({
        success: true,
        lead,
        message: "Lead created successfully.",
      }, { status: 201 });
    }

    // Otherwise, handle public website enquiry (contact / consultation forms)
    const fullName = body.fullName || body.name || body.full_name;
    const phone = body.phone;
    const email = body.email;
    const city = body.city;
    const serviceCategory = body.serviceCategory || body.service || body.service_text;
    const message = body.message || body.notes;
    const source = body.source || "Website";

    if (!fullName || !phone || !email) {
      return NextResponse.json(
        { success: false, error: "Full name, phone, and email are required." },
        { status: 400 }
      );
    }

    const { leadId, enquiryId } = await recordWebsiteEnquiry({
      name: fullName,
      phone,
      email,
      city,
      service: serviceCategory,
      message,
      source,
    });

    return NextResponse.json({
      success: true,
      leadId,
      lead: { id: leadId },
      enquiryId,
      message: "Enquiry recorded in CRM successfully.",
    }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    console.error("[API Leads POST] Exception:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
