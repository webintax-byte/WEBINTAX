import { StorageUploadRequest, StorageUploadResponse } from "@/types/documents";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getStorageProvider } from "./cloudflare-r2-provider";
import { buildDocumentStoragePath } from "./document-paths";

export const MAX_PRACTICE_STORAGE_BYTES = 20 * 1024 * 1024 * 1024; // 20 GB = 21,474,836,480 bytes

/**
 * Checks if the practice storage quota (20 GB) would be exceeded by uploading additionalBytes.
 * Returns quota metrics and authorization flag.
 */
export async function checkStorageQuota(additionalBytes = 0): Promise<{
  allowed: boolean;
  currentBytes: number;
  maxBytes: number;
  remainingBytes: number;
}> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("documents")
      .select("file_size_bytes");

    if (error || !data) {
      return {
        allowed: additionalBytes <= MAX_PRACTICE_STORAGE_BYTES,
        currentBytes: 0,
        maxBytes: MAX_PRACTICE_STORAGE_BYTES,
        remainingBytes: MAX_PRACTICE_STORAGE_BYTES,
      };
    }

    const currentBytes = data.reduce((acc: number, row: { file_size_bytes?: number }) => acc + Number(row.file_size_bytes || 0), 0);
    const projectedBytes = currentBytes + additionalBytes;
    const allowed = projectedBytes <= MAX_PRACTICE_STORAGE_BYTES;

    return {
      allowed,
      currentBytes,
      maxBytes: MAX_PRACTICE_STORAGE_BYTES,
      remainingBytes: Math.max(0, MAX_PRACTICE_STORAGE_BYTES - currentBytes),
    };
  } catch (err) {
    console.error("[Storage Quota Check Error]", err);
    return {
      allowed: additionalBytes <= MAX_PRACTICE_STORAGE_BYTES,
      currentBytes: 0,
      maxBytes: MAX_PRACTICE_STORAGE_BYTES,
      remainingBytes: MAX_PRACTICE_STORAGE_BYTES,
    };
  }
}

/**
 * Generates a short-lived pre-signed PUT URL for secure direct-to-R2 document uploads.
 * Uses canonical path format: clients/{clientId}/services/{serviceRequestId}/{category}/{filename}
 */
export async function createPresignedUploadUrl(
  request: StorageUploadRequest
): Promise<StorageUploadResponse> {
  const storage = getStorageProvider();
  const timestamp = Date.now();
  const sanitizedFileName = request.fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const storageKey = buildDocumentStoragePath({
    clientId: request.clientId,
    serviceRequestId: request.serviceRequestId,
    category: request.category,
    filename: `${timestamp}-${sanitizedFileName}`,
  });

  const expiresInSeconds = 900; // 15 minutes
  const uploadUrl = await storage.getSignedUrl(storageKey, "PUT", expiresInSeconds, {
    contentType: request.mimeType,
  });

  return {
    uploadUrl,
    storageKey,
    expiresInSeconds,
    category: request.category,
    fileName: sanitizedFileName,
    serviceRequestId: request.serviceRequestId,
  };
}

/**
 * Generates a short-lived pre-signed GET URL for secure viewing/downloading of confidential tax/audit files.
 * Default expiration: 300 seconds (5 minutes).
 */
export async function createPresignedViewUrl(
  storageKey: string,
  expiresIn = 300,
  options?: { disposition?: "inline" | "attachment"; downloadFileName?: string; contentType?: string }
): Promise<string> {
  const storage = getStorageProvider();
  return storage.getSignedUrl(storageKey, "GET", expiresIn, options);
}
