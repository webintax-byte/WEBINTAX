import { NextRequest } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { DocumentAuditAction } from "@/types/documents";
import { getClientIp } from "@/lib/security/rate-limiter";
import { auditService } from "./audit.service";

export interface RecordDocumentAuditParams {
  documentId: string;
  action: DocumentAuditAction;
  userId?: string;
  userEmail?: string;
  details?: Record<string, any>;
  req?: NextRequest;
}

/**
 * Enterprise Audit Service specifically tracking confidential document lifecycle actions:
 * UPLOAD, VIEW, DOWNLOAD, DELETE, RESTORE, RENAME, MOVE, CATEGORY_CHANGED.
 */
export async function recordDocumentAudit(params: RecordDocumentAuditParams): Promise<void> {
  const { documentId, action, userId, userEmail, details = {}, req } = params;
  const ipAddress = req ? getClientIp(req) : "127.0.0.1";
  const userAgent = req ? req.headers.get("user-agent") || undefined : undefined;

  const supabase = getAdminSupabaseClient();

  try {
    // 1. Insert into document-specific audit trail
    await supabase.from("document_audit_logs").insert({
      document_id: documentId,
      user_id: userId || null,
      action,
      ip_address: ipAddress,
      user_agent: userAgent,
      details,
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("[Document Audit] Failed to record in document_audit_logs:", err);
  }

  try {
    // 2. Also register in the master practice immutable audit ledger
    await auditService.logEvent({
      action: action === "DOWNLOAD" ? "DOCUMENT_DOWNLOADED" : "DOCUMENT_UPLOADED",
      entityName: "documents",
      entityId: documentId,
      userId: userId || undefined,
      userEmail: userEmail || "portal-system@webintax.com",
      newValues: {
        document_action: action,
        ...details,
      },
      ipAddress,
      userAgent,
      req,
    });
  } catch (err) {
    console.warn("[Document Audit] Failed to record in master audit_logs:", err);
  }
}
