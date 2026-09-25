import { DocumentCategory } from "@/types/documents";

export interface DocumentPathParams {
  clientId: string;
  serviceRequestId?: string | null;
  category: DocumentCategory | string;
  filename: string;
}

/**
 * Normalizes a path segment by stripping illegal path traversal, special characters, and null bytes.
 */
export function sanitizePathSegment(segment: string): string {
  if (!segment) return "general";
  return (
    segment
      .replace(/\0/g, "")
      .replace(/\.{2,}/g, "_")
      .replace(/[\\/]/g, "_")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .trim() || "general"
  );
}

/**
 * Builds the canonical Cloudflare R2 storage key path for documents:
 * clients/{clientId}/services/{serviceRequestId}/{category}/{filename}
 */
export function buildDocumentStoragePath(params: DocumentPathParams): string {
  const cleanClientId = sanitizePathSegment(params.clientId || "general");
  const cleanServiceId = sanitizePathSegment(params.serviceRequestId || "general");
  const cleanCategory = sanitizePathSegment(params.category || "OTHER").toUpperCase();
  const cleanFilename = sanitizePathSegment(params.filename || "document.pdf");

  return `clients/${cleanClientId}/services/${cleanServiceId}/${cleanCategory}/${cleanFilename}`;
}

/**
 * Builds the Trash storage key path for soft-deleted documents:
 * trash/clients/{clientId}/services/{serviceRequestId}/{category}/{timestamp}-{filename}
 */
export function buildTrashStoragePath(params: DocumentPathParams & { timestamp?: number }): string {
  const ts = params.timestamp || Date.now();
  const cleanClientId = sanitizePathSegment(params.clientId || "general");
  const cleanServiceId = sanitizePathSegment(params.serviceRequestId || "general");
  const cleanCategory = sanitizePathSegment(params.category || "OTHER").toUpperCase();
  const cleanFilename = sanitizePathSegment(params.filename || "document.pdf");

  return `trash/clients/${cleanClientId}/services/${cleanServiceId}/${cleanCategory}/${ts}-${cleanFilename}`;
}

/**
 * Parses a storage key back into structured parts if needed.
 */
export function parseStoragePath(key: string): {
  isTrash: boolean;
  clientId?: string;
  serviceRequestId?: string;
  category?: string;
  filename?: string;
} {
  const isTrash = key.startsWith("trash/");
  const cleanKey = isTrash ? key.replace(/^trash\//, "") : key;
  const parts = cleanKey.split("/");

  // clients/{clientId}/services/{serviceRequestId}/{category}/{filename}
  if (parts.length >= 6 && parts[0] === "clients" && parts[2] === "services") {
    return {
      isTrash,
      clientId: parts[1],
      serviceRequestId: parts[3],
      category: parts[4],
      filename: parts.slice(5).join("/"),
    };
  }

  return { isTrash, filename: key.split("/").pop() };
}
