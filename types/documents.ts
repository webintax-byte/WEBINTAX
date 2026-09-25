export const DOCUMENT_CATEGORIES = [
  "PAN",
  "AADHAAR",
  "GST",
  "INCOME_TAX",
  "TDS",
  "FSSAI",
  "MSME",
  "ROC",
  "LLP",
  "PARTNERSHIP",
  "IEC",
  "TRADEMARK",
  "ACCOUNTING",
  "AUDIT",
  "INVOICE",
  "REPORT",
  "BANK_STATEMENT",
  "BUSINESS_DOCUMENT",
  "OTHER",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const DOCUMENT_STATUSES = [
  "UPLOADED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "NEEDS_CORRECTION",
] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const DOCUMENT_AUDIT_ACTIONS = [
  "UPLOAD",
  "VIEW",
  "DOWNLOAD",
  "DELETE",
  "RESTORE",
  "RENAME",
  "MOVE",
  "CATEGORY_CHANGED",
] as const;

export type DocumentAuditAction = (typeof DOCUMENT_AUDIT_ACTIONS)[number];

export interface SecureDocument {
  id: string;
  clientId: string;
  serviceRequestId?: string;
  title: string;
  category: DocumentCategory;
  status: DocumentStatus;
  rejectionReason?: string;
  verifiedById?: string;
  verifiedAt?: string;
  expiryDate?: string;
  isArchived: boolean;
  deletedAt?: string;
  trashExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
  // Storage references (Cloudflare R2 metadata joined from storage_files)
  storageKey?: string;
  fileName?: string;
  fileSizeBytes?: number;
  mimeType?: string;
  checksumSha256?: string;
}

export interface StorageUploadRequest {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  category: DocumentCategory;
  clientId: string;
  serviceRequestId?: string;
}

export interface StorageUploadResponse {
  uploadUrl: string; // Pre-signed PUT URL
  storageKey: string;
  expiresInSeconds: number;
  category: DocumentCategory;
  fileName: string;
  serviceRequestId?: string;
}

export interface DocumentRequestItem {
  id: string;
  clientId: string;
  serviceRequestId?: string;
  documentTitle: string;
  description?: string;
  isMandatory: boolean;
  status: "PENDING" | "SUBMITTED" | "WAIVED";
  requestedById?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}
