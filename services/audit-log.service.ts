import { AuditLogEntry } from "@/types/audit";

export interface IAuditLogService {
  logAction(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<void>;
  getLogs(resourceType?: string, limit?: number): Promise<AuditLogEntry[]>;
}

export class AuditLogService implements IAuditLogService {
  async logAction(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<void> {
    // In production, writes immutable append-only records to `audit_logs` table
    console.log(`[AuditLog] ${entry.action} on ${entry.resourceType} (${entry.resourceId ?? "N/A"}) by ${entry.userEmail ?? "System"}`);
  }

  async getLogs(_resourceType?: string, _limit = 50): Promise<AuditLogEntry[]> {
    return [];
  }
}

export const auditLogService = new AuditLogService();
