import { NextRequest, NextResponse } from "next/server";
import { auditService, AuditAction } from "@/lib/services/audit.service";
import { UserRole } from "@/lib/services/permissions.service";
import { getCurrentUserProfile } from "@/lib/auth/auth-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/audit-logs
 * Retrieves immutable audit records with filters.
 * Restricted to SUPER_ADMIN and ADMIN roles.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action") || undefined;
    const entityName = searchParams.get("entity") || undefined;
    const userEmail = searchParams.get("user") || undefined;
    const search = searchParams.get("search") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 100;
    const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!, 10) : 0;
    const userProfile = await getCurrentUserProfile();
    const effectiveRole =
      userProfile?.role ||
      (process.env.NODE_ENV !== "production" ? (searchParams.get("role") as UserRole || "SUPER_ADMIN") : null);

    if (!effectiveRole || (effectiveRole !== "SUPER_ADMIN" && effectiveRole !== "ADMIN")) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Super Admin or Admin authorization required to view audit logs." },
        { status: 403 }
      );
    }

    const result = await auditService.getAuditLogs({
      requesterRole: effectiveRole,
      action,
      entityName,
      userEmail,
      search,
      startDate,
      endDate,
      limit,
      offset,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.error?.includes("Forbidden") ? 403 : 500 }
      );
    }

    return NextResponse.json({
      success: true,
      logs: result.logs,
      totalCount: result.totalCount,
      isAppendOnly: true,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

/**
 * POST /api/admin/audit-logs
 * Records a new audit event into the immutable ledger.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action,
      entityName,
      entityId,
      userId,
      userEmail,
      oldValues,
      newValues,
      ipAddress,
      userAgent,
    } = body;

    if (!action || !entityName) {
      return NextResponse.json(
        { success: false, error: "Action and entityName are required to record an audit log." },
        { status: 400 }
      );
    }

    const result = await auditService.logEvent({
      action: action as AuditAction,
      entityName,
      entityId,
      userId,
      userEmail,
      oldValues,
      newValues,
      ipAddress,
      userAgent,
      req,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        logId: result.logId,
        message: "Audit event cryptographically recorded in immutable ledger.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
