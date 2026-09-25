import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 Client configured via AWS S3 SDK compatibility.
 * All credentials are strictly server-side and never exposed to the client.
 */
let cachedClient: S3Client | null = null;

export function getR2Client(): S3Client {
  if (cachedClient) {
    return cachedClient;
  }

  const accountId = process.env.R2_ACCOUNT_ID || "placeholder_account_id";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || "placeholder_key";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "placeholder_secret";
  const explicitEndpoint = process.env.R2_ENDPOINT;

  const endpoint = explicitEndpoint || (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);

  cachedClient = new S3Client({
    region: "auto",
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    // Force path style is false for R2
    forcePathStyle: false,
  });

  return cachedClient;
}
