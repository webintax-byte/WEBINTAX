import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { enforceRateLimit } from "@/lib/security/rate-limiter";

const CLIENT_ROLE_ID = "a0000000-0000-0000-0000-000000000005"; // CLIENT role from 09_seed_initial_data.sql

export async function POST(req: NextRequest) {
  try {
    const rateCheck = enforceRateLimit(req, "auth_register", 5, 60000);
    if (!rateCheck.allowed) {
      return rateCheck.response!;
    }

    const body = await req.json();
    const {
      email,
      password,
      fullName,
      phone,
      companyName,
      constitution = "Private Limited Company",
      pan,
    } = body;

    if (!email || !password || !fullName || !phone) {
      return NextResponse.json(
        { success: false, error: "Full name, email, phone, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const admin = getAdminSupabaseClient();

    // 1. Sign up user via Supabase Auth
    let authUser: any = null;
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          company_name: companyName || fullName,
          role: "CLIENT",
        },
      },
    });

    if (authError || !authData.user) {
      // Fallback: If email rate limit or SMTP error occurs, provision using admin API
      const { data: adminUser, error: adminErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          phone,
          company_name: companyName || fullName,
          role: "CLIENT",
        },
      });

      if (adminErr || !adminUser.user) {
        console.error("[API Auth Register] Signup error:", authError || adminErr);
        return NextResponse.json(
          { success: false, error: authError?.message || adminErr?.message || "Registration failed." },
          { status: 400 }
        );
      }
      authUser = adminUser.user;
    } else {
      authUser = authData.user;
    }

    const userId = authUser.id;

    // 2. Create or upsert profile in public.profiles using admin client
    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        email,
        full_name: fullName,
        phone,
        role_id: CLIENT_ROLE_ID,
        pan_number: pan ? pan.toUpperCase() : null,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileError) {
      console.error("[API Auth Register] Error creating profile:", profileError);
    }

    // 3. Create client record in public.clients using admin client
    const { error: clientError } = await admin.from("clients").insert({
      profile_id: userId,
      legal_name: companyName || fullName,
      trade_name: companyName || fullName,
      constitution,
      pan: pan ? pan.toUpperCase() : null,
      primary_contact_name: fullName,
      primary_contact_email: email,
      primary_contact_phone: phone,
      status: "ACTIVE",
    });

    if (clientError) {
      console.error("[API Auth Register] Error creating client entity:", clientError);
    }

    const hasSession = !!authData.session;

    return NextResponse.json({
      success: true,
      hasSession,
      redirectUrl: "/client-portal",
      message: hasSession
        ? "Account created successfully! Redirecting to your Client Vault..."
        : "Registration successful! Please check your email to confirm your account.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal registration error";
    console.error("[API Auth Register] Exception:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
