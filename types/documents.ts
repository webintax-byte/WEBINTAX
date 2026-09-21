export type DocumentCategory = 
  | "identity_proof" // PAN, Aadhaar, Passport
  | "address_proof" // Utility bills, rent agreement
  | "incorporation_docs" // MoA, AoA, COI, Partnership deed
  | "tax_returns" // ITR-V, Computation, Challans
  | "financial_statements" // Balance sheets, P&L, Audit reports
  | "govt_certificates" // GST Certificate, Trademark Registration, MSME
  | "invoices_bills"
  | "miscellaneous";

export type DocumentStatus = "pending_verification" | "verified" | "rejected" | "expired";

export interface SecureDocument {
  id: string;
  clientId: string;
  orderId?: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  storageKey: string; // Cloudflare R2 object key
  checksumSha256?: string;
  status: DocumentStatus;
  rejectionReason?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageUploadRequest {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  category: DocumentCategory;
  clientId: string;
}

export interface StorageUploadResponse {
  uploadUrl: string; // Pre-signed PUT URL
  storageKey: string;
  expiresInSeconds: number;
}
