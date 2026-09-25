import { NextRequest, NextResponse } from "next/server";
import { staffManagementService } from "@/lib/services/staff.service";
import { permissionsService, UserRole } from "@/lib/services/permissions.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { fullName, phone, designation, role, isActive, requesterRole = "SUPER_ADMIN" } = body;

    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? requesterRole : null);
    if (!effectiveRole) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Server-Side Permission Check
    const authCheck = permissionsService.verifyPermission(effectiveRole, "MANAGE_TEAM");
    if (!authCheck.authorized) {
      return NextResponse.json({ success: false, error: authCheck.error }, { status: 403 });
    }

    const result = await staffManagementService.updateStaff(id, {
      fullName,
      phone,
      designation,
      role: role as UserRole,
      isActive,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Staff member updated successfully" });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
