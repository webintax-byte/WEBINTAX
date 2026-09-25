import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { enforceRateLimit } from "@/lib/security/rate-limiter";

export async function POST(req: NextRequest) {
  try {
    const rateCheck = enforceRateLimit(req, "auth_forgot_password", 5, 60000);
    if (!rateCheck.allowed) {
      return rateCheck.response!;
    }

    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email address is required." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectTo = `${origin}/reset-password`;

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      console.warn("[API Forgot Password] Supabase reset notice:", error.message);
      // OWASP recommendation: do not leak whether user exists, domain MX status, or rate limit to client
      if (
        error.message.toLowerCase().includes("invalid") ||
        error.message.toLowerCase().includes("rate limit") ||
        (error as { code?: string }).code === "over_email_send_rate_limit" ||
        (error as { code?: string }).code === "email_address_invalid"
      ) {
        return NextResponse.json({
          success: true,
          message: "If an account with that email exists, a password reset link has been sent.",
        });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }


    return NextResponse.json({
      success: true,
      message: "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to process password reset request.";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
