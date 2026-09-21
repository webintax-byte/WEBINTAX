export type AuditAction = 
  | "user_login" 
  | "user_logout" 
  | "document_uploaded" 
  | "document_viewed" 
  | "document_verified" 
  | "task_status_changed" 
  | "filing_submitted" 
  | "invoice_created" 
  | "role_changed" 
  | "system_setting_updated";

export interface AuditLogEntry {
  id: string;
  userId?: string;
  userEmail?: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, unknown>;
  createdAt: string;
}
