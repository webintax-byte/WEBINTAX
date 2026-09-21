import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: settings, error } = await supabase.from("site_settings").select("*");

    const defaultSettings = {
      firm_name: "WEBINTAX Chartered Accountants & Tax Advisors",
      icai_firm_reg: "019482N / ICAI New Delhi",
      gstin: "07AAACW9988P1Z8",
      pan: "AAACW9988P",
      primary_email: "contact@webintax.com",
      compliance_email: "statutory@webintax.com",
      phone: "+91 98201 44820",
      head_office: "Level 4, Express Towers, Nariman Point, Mumbai - 400021",
      bank_name: "HDFC Bank Ltd",
      bank_account_no: "50200084920194",
      bank_ifsc: "HDFC0000060",
      invoice_prefix: "INV-2026-",
      default_tax_rate: 18,
      currency: "INR (₹)",
      r2_storage_bucket: "webintax-documents-prod",
      r2_status: "CONNECTED",
      mfa_enforced: true,
      session_timeout_minutes: 60,
    };

    if (error || !settings || settings.length === 0) {
      return NextResponse.json({ success: true, settings: defaultSettings });
    }

    const merged: Record<string, any> = { ...defaultSettings };
    settings.forEach((s) => {
      merged[s.key] = s.value;
    });

    return NextResponse.json({ success: true, settings: merged });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getAdminSupabaseClient();

    // Upsert key/value pairs into site_settings
    for (const [key, val] of Object.entries(body)) {
      await supabase.from("site_settings").upsert({
        key,
        value: val as any,
        updated_at: new Date().toISOString(),
      });
    }

    // Log the configuration change in audit_logs
    await supabase.from("audit_logs").insert({
      action: "UPDATE_PRACTICE_SETTINGS",
      entity_name: "site_settings",
      new_values: body,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, message: "Settings saved successfully." });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
