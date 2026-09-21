import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { auditService } from "@/lib/services/audit.service";

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    await auditService.logEvent({
      action: "LOGOUT",
      entityName: "auth_sessions",
      entityId: user.id,
      userId: user.id,
      userEmail: user.email,
      newValues: { logout_time: new Date().toISOString() },
      req: request,
    });
  }

  // Sign out user session cookies
  await supabase.auth.signOut();

  const url = new URL(request.url);
  const next = url.searchParams.get("next") || "/login";

  // Check if client expects JSON
  const acceptHeader = request.headers.get("accept") || "";
  const contentType = request.headers.get("content-type") || "";

  if (acceptHeader.includes("application/json") || contentType.includes("application/json")) {
    return NextResponse.json({ success: true, redirectUrl: next });
  }

  return NextResponse.redirect(new URL(next, request.url), {
    status: 302,
  });
}
