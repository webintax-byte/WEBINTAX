import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getR2Client } from "./r2-client";
import { StorageUploadRequest, StorageUploadResponse } from "@/types/documents";

const R2_BUCKET = process.env.R2_BUCKET_NAME || "webintax-documents-vault";

/**
 * Generates a short-lived pre-signed PUT URL for secure direct-to-R2 document uploads.
 * This guarantees client documents bypass application web servers and are encrypted at rest.
 */
export async function createPresignedUploadUrl(
  request: StorageUploadRequest
): Promise<StorageUploadResponse> {
  const s3 = getR2Client();
  const timestamp = Date.now();
  const sanitizedFileName = request.fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const storageKey = `clients/${request.clientId}/${request.category}/${timestamp}-${sanitizedFileName}`;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: storageKey,
    ContentType: request.mimeType,
  });

  const expiresInSeconds = 900; // 15 minutes
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: expiresInSeconds });

  return {
    uploadUrl,
    storageKey,
    expiresInSeconds,
  };
}

/**
 * Generates a short-lived pre-signed GET URL for secure viewing/downloading of confidential tax/audit files.
 */
export async function createPresignedViewUrl(storageKey: string, expiresIn = 300): Promise<string> {
  const s3 = getR2Client();
  const command = new GetObjectCommand({
    Bucket: R2_BUCKET,
    Key: storageKey,
  });

  return getSignedUrl(s3, command, { expiresIn });
}
