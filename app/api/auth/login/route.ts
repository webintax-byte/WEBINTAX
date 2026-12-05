import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { UserRole } from "@/lib/supabase/middleware";
import { enforceRateLimit } from "@/lib/security/rate-limiter";
import { InputSanitizer } from "@/lib/security/input-sanitizer";
import { auditService } from "@/lib/services/audit.service";

const STAFF_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"];

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting Protection (Max 10 login attempts per minute per IP)
    const rateCheck = enforceRateLimit(req, "auth_login", 10, 60000);
    if (!rateCheck.allowed) {
      return rateCheck.response!;
    }

    // 2. CSRF Origin Verification
    const csrfCheck = InputSanitizer.verifyCsrf(req);
    if (!csrfCheck.valid) {
      return NextResponse.json({ success: false, error: csrfCheck.error }, { status: 403 });
    }

    const body = await req.json();
    const { email, password, portalType } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder-project.supabase.co")) {
      console.error("[API Auth Login] Missing or placeholder NEXT_PUBLIC_SUPABASE_URL");
      return NextResponse.json(
        { success: false, error: "Authentication service is not configured. Please contact support." },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();

    // 3. Authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError || !authData.user) {
      const errorMsg =
        authError?.message?.toLowerCase().includes("invalid login credentials")
          ? "Invalid email or password. Please verify your credentials."
          : authError?.message || "Authentication failed.";

      return NextResponse.json({ success: false, error: errorMsg }, { status: 401 });
    }

    const userId = authData.user.id;

    // 4. Fetch user role server-side from public.profiles
    const admin = getAdminSupabaseClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, is_active, role_id, roles(name)")
      .eq("id", userId)
      .maybeSingle();

    if (profile && profile.is_active === false) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { success: false, error: "Your account has been deactivated. Please contact support." },
        { status: 403 }
      );
    }

    const roleRelation = profile?.roles as unknown as { name?: UserRole } | null;
    const role: UserRole =
      roleRelation?.name || (authData.user.user_metadata?.role as UserRole) || "CLIENT";

    // 5. Validate role against portalType if specified
    if (portalType === "staff" && !STAFF_ROLES.includes(role)) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          success: false,
          error: "Access denied. This account does not have staff or administrator privileges.",
        },
        { status: 403 }
      );
    }

    // 6. Record Audit Log for LOGIN event
    await auditService.logEvent({
      action: "LOGIN",
      entityName: "auth_sessions",
      entityId: userId,
      userId,
      userEmail: authData.user.email,
      newValues: {
        role,
        portal_type: portalType || "default",
        login_time: new Date().toISOString(),
      },
      req,
    });

    const redirectUrl = STAFF_ROLES.includes(role) ? "/admin/dashboard" : "/client-portal";

    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        email: authData.user.email,
        role,
        fullName: profile?.full_name || authData.user.user_metadata?.full_name || "User",
      },
      redirectUrl,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal authentication error";
    console.error("[API Auth Login] Error:", err);
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
