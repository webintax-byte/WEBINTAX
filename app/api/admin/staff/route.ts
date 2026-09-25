import { NextRequest, NextResponse } from "next/server";
import { staffManagementService } from "@/lib/services/staff.service";
import { permissionsService, UserRole } from "@/lib/services/permissions.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  try {
    const userProfile = await getCurrentUserProfile();
    const effectiveRole = userProfile?.role || (process.env.NODE_ENV !== "production" ? "SUPER_ADMIN" : null);
    if (!effectiveRole || (effectiveRole !== "SUPER_ADMIN" && effectiveRole !== "ADMIN" && effectiveRole !== "MANAGER")) {
      return NextResponse.json({ success: false, error: "Forbidden: Staff management access required." }, { status: 403 });
    }

    const staff = await staffManagementService.getAllStaffWithWorkload();

    return NextResponse.json({
      success: true,
      staff,
      totalCount: staff.length,
      activeCount: staff.filter((s) => s.isActive).length,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      designation,
      role = "STAFF",
      password,
      requesterRole = "SUPER_ADMIN",
    } = body;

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

    if (!fullName || !email || !designation) {
      return NextResponse.json(
        { success: false, error: "Full Name, Email, and Designation are required." },
        { status: 400 }
      );
    }

    const result = await staffManagementService.createStaff({
      fullName,
      email,
      phone,
      designation,
      role: role as UserRole,
      password,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      staff: result.staff,
      message: `Staff member ${fullName} onboarded with credentials.`,
    }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
