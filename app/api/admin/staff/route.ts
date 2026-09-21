import { NextRequest, NextResponse } from "next/server";
import { staffManagementService } from "@/lib/services/staff.service";
import { permissionsService, UserRole } from "@/lib/services/permissions.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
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
    const { fullName, email, phone, designation, role = "STAFF", requesterRole = "SUPER_ADMIN" } = body;

    // Server-Side Permission Check
    const authCheck = permissionsService.verifyPermission(requesterRole, "MANAGE_TEAM");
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
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, staff: result.staff }, { status: 201 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
