import { S3Client, ListBucketsCommand, PutObjectCommand } from "@aws-sdk/client-s3";

import fs from "fs";

// Load .env.local
const envFile = fs.readFileSync(".env.local", "utf8");
const getVal = (key) => {
  const match = envFile.match(new RegExp(key + '=\\\"?(.*?)\\\"?$|^' + key + '=(.*)', 'm'));
  return (match?.[1] || match?.[2] || "").replace(/^[\"']|[\"']$/g, "").trim();
};

const accountId = getVal("R2_ACCOUNT_ID");
const accessKeyId = getVal("R2_ACCESS_KEY_ID");
const secretAccessKey = getVal("R2_SECRET_ACCESS_KEY");
const bucketName = getVal("R2_BUCKET_NAME") || "webintax-documents-vault";

console.log("==================================================");
console.log("WEBINTAX CLOUDFLARE R2 VERIFICATION");
console.log("==================================================");
console.log("Account ID:       ", accountId ? accountId.substring(0, 6) + "..." : "NOT CONFIGURED");
console.log("Access Key ID:    ", accessKeyId ? accessKeyId.substring(0, 6) + "..." : "NOT CONFIGURED");
console.log("Bucket Name:      ", bucketName);
console.log("Endpoint:         ", `https://${accountId}.r2.cloudflarestorage.com`);

if (!accountId || accountId === "your_cloudflare_account_id" || !accessKeyId || accessKeyId === "your_r2_access_key_id") {
  console.log("\n⚠️ Please configure your R2 credentials in .env.local first.");
  process.exit(0);
}

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

async function testConnection() {
  try {
    console.log("\n1. Testing R2 S3 API Connection...");
    const { Buckets } = await s3.send(new ListBucketsCommand({}));
    console.log("✅ Successfully connected! Existing buckets found:", Buckets?.map(b => b.Name).join(", ") || "None");

    console.log(`\n2. Testing write to bucket: ${bucketName}...`);
    const testKey = `health-check/test-${Date.now()}.txt`;
    await s3.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: testKey,
      Body: "WEBINTAX Secure Vault R2 Health Check OK",
      ContentType: "text/plain",
    }));
    console.log(`✅ File successfully written to R2: ${testKey}`);

    console.log("\n==================================================");
    console.log("🎉 CLOUDFLARE R2 IS 100% OPERATIONAL FOR WEBINTAX!");
    console.log("==================================================");
  } catch (err) {
    console.error("\n❌ Error communicating with Cloudflare R2:", err.message);
  }
}

testConnection();
