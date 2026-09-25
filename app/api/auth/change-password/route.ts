import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { auditService } from "@/lib/services/audit.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { newPassword, confirmPassword } = body;

    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, error: "Passwords do not match. Please verify." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData?.user) {
      return NextResponse.json(
        { success: false, error: "Session expired or unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    // Update password in Supabase Auth using Admin Client for 100% reliability
    const { getAdminSupabaseClient } = await import("@/lib/supabase/admin");
    const admin = getAdminSupabaseClient();
    const { error: updateError } = await admin.auth.admin.updateUserById(authData.user.id, {
      password: newPassword,
    });

    if (updateError) {
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 400 }
      );
    }

    const isClient = authData.user.user_metadata?.role === "CLIENT";

    // Record audit event
    await auditService.logEvent({
      action: "PASSWORD_CHANGED",
      entityName: "auth_passwords",
      entityId: authData.user.id,
      userId: authData.user.id,
      userEmail: authData.user.email,
      newValues: {
        event: isClient ? "CLIENT_PASSWORD_UPDATED" : "STAFF_PASSWORD_UPDATED",
        timestamp: new Date().toISOString(),
      },
      req,
    });

    return NextResponse.json({
      success: true,
      message: "Password changed successfully. Your new password is now active.",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to change password.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
