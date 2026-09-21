import { auditService } from "@/lib/services/audit.service";
import { NextRequest } from "next/server";

export interface TenantVerificationResult {
  authorized: boolean;
  error?: string;
}

export class TenantIsolationGuard {
  /**
   * Verifies that the caller's authorized clientId strictly matches the target entity's clientId.
   * If an attempted cross-tenant access is detected, it logs an immutable security event.
   */
  public static async assertClientAccess(params: {
    callerClientId: string;
    targetClientId: string;
    resourceType: "Document" | "Invoice" | "Service" | "Message" | "Appointment" | "Task";
    resourceId?: string;
    callerEmail?: string;
    req?: NextRequest;
  }): Promise<TenantVerificationResult> {
    const { callerClientId, targetClientId, resourceType, resourceId, callerEmail, req } = params;

    if (!callerClientId || !targetClientId) {
      return {
        authorized: false,
        error: "Access Denied: Incomplete tenant identification context.",
      };
    }

    if (callerClientId !== targetClientId) {
      console.warn(
        `[SECURITY ALERT] Cross-Tenant Violation Attempted! Caller: ${callerClientId} -> Target: ${targetClientId} on ${resourceType} [${resourceId}]`
      );

      // Record security audit event
      await auditService.logEvent({
        action: "DOCUMENT_DOWNLOADED", // or general audit action
        entityName: resourceType.toLowerCase(),
        entityId: resourceId || null,
        userEmail: callerEmail || "unauthorized-tenant-actor",
        newValues: {
          violation_type: "CROSS_TENANT_IDOR_BLOCKED",
          caller_client_id: callerClientId,
          attempted_target_client_id: targetClientId,
          resource_type: resourceType,
        },
        req,
      });

      return {
        authorized: false,
        error: `Access Denied: Client isolation policy prevents accessing another organization's ${resourceType}.`,
      };
    }

    return { authorized: true };
  }
}
