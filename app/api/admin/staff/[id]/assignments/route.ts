import { NextRequest, NextResponse } from "next/server";
import { staffManagementService } from "@/lib/services/staff.service";
import { permissionsService } from "@/lib/services/permissions.service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: staffId } = await params;
    const body = await req.json();
    const { entityType, entityId, requesterRole = "SUPER_ADMIN" } = body;

    // Server-Side Permission Check
    const authCheck = permissionsService.verifyPermission(requesterRole, "MANAGE_TEAM");
    if (!authCheck.authorized) {
      return NextResponse.json({ success: false, error: authCheck.error }, { status: 403 });
    }

    if (!entityType || !entityId) {
      return NextResponse.json(
        { success: false, error: "entityType ('CLIENT' | 'SERVICE' | 'TASK') and entityId are required" },
        { status: 400 }
      );
    }

    const result = await staffManagementService.assignEntityToStaff({
      staffId,
      entityType,
      entityId,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `${entityType} assigned successfully to staff member`,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
