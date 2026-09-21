import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 Client configured via AWS S3 SDK compatibility.
 * All credentials are kept server-side.
 */
export function getR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID || "placeholder_account_id";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || "placeholder_key";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "placeholder_secret";

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}
