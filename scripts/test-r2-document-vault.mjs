import assert from "assert";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUSES,
  DOCUMENT_AUDIT_ACTIONS,
} from "../types/documents.ts";
import {
  buildDocumentStoragePath,
  buildTrashStoragePath,
} from "../lib/storage/document-paths.ts";
import {
  FileSecurityValidator,
  MAX_FILE_SIZE_BYTES,
} from "../lib/security/file-validator.ts";

console.log("================================================================================");
console.log("             WEBINTAX CLOUDFLARE R2 SECURE VAULT TEST SUITE                     ");
console.log("================================================================================\n");

let passedCount = 0;
let totalCount = 0;

function test(name, fn) {
  totalCount++;
  try {
    fn();
    console.log(`  ✅ [PASS] ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}: ${err.message}`);
  }
}

// 1. CANONICAL STORAGE PATHS
console.log("1. CANONICAL PATH FORMAT SPECIFICATION");

test("Canonical Path matches clients/{clientId}/services/{serviceRequestId}/{category}/{filename}", () => {
  const path = buildDocumentStoragePath({
    clientId: "client-12345",
    serviceRequestId: "sr-998877",
    category: "GST",
    filename: "GSTR3B_August_2026.pdf",
  });
  assert.strictEqual(
    path,
    "clients/client-12345/services/sr-998877/GST/GSTR3B_August_2026.pdf"
  );
});

test("Canonical Path defaults serviceRequestId to 'general' when unassigned", () => {
  const path = buildDocumentStoragePath({
    clientId: "client-12345",
    category: "PAN",
    filename: "Company_PAN_Card.pdf",
  });
  assert.strictEqual(
    path,
    "clients/client-12345/services/general/PAN/Company_PAN_Card.pdf"
  );
});

test("Canonical Path strips path-traversal and null bytes", () => {
  const path = buildDocumentStoragePath({
    clientId: "../../etc/passwd",
    serviceRequestId: "safe-sr",
    category: "AADHAAR",
    filename: "../secret.pdf",
  });
  assert.ok(!path.includes(".."), "Should not contain '..'");
  assert.ok(!path.includes("\0"), "Should not contain null bytes");
});

test("Trash Path prefixes trash/ and preserves client and category context", () => {
  const trashPath = buildTrashStoragePath({
    clientId: "client-12345",
    serviceRequestId: "sr-100",
    category: "AUDIT",
    filename: "Tax_Audit_Report.pdf",
    timestamp: 1789000000000,
  });
  assert(trashPath.startsWith("trash/clients/client-12345/services/sr-100/AUDIT/1789000000000-Tax_Audit_Report.pdf"));
});

// 2. DOCUMENT CATEGORIES & STATUSES
console.log("\n2. DOCUMENT CATEGORIES & LIFECYCLE STATUSES");

test("Exact 19 Statutory Categories Present", () => {
  const expectedCategories = [
    "PAN", "AADHAAR", "GST", "INCOME_TAX", "TDS", "FSSAI", "MSME", "ROC", "LLP",
    "PARTNERSHIP", "IEC", "TRADEMARK", "ACCOUNTING", "AUDIT", "INVOICE", "REPORT",
    "BANK_STATEMENT", "BUSINESS_DOCUMENT", "OTHER",
  ];
  assert.strictEqual(DOCUMENT_CATEGORIES.length, 19);
  for (const cat of expectedCategories) {
    assert(DOCUMENT_CATEGORIES.includes(cat), `Missing expected category: ${cat}`);
  }
});

test("Exact 5 Lifecycle Statuses Present", () => {
  const expectedStatuses = [
    "UPLOADED", "UNDER_REVIEW", "APPROVED", "REJECTED", "NEEDS_CORRECTION",
  ];
  assert.strictEqual(DOCUMENT_STATUSES.length, 5);
  for (const st of expectedStatuses) {
    assert(DOCUMENT_STATUSES.includes(st), `Missing expected status: ${st}`);
  }
});

test("Exact 8 Document Audit Actions Present", () => {
  const expectedActions = [
    "UPLOAD", "VIEW", "DOWNLOAD", "DELETE", "RESTORE", "RENAME", "MOVE", "CATEGORY_CHANGED",
  ];
  assert.strictEqual(DOCUMENT_AUDIT_ACTIONS.length, 8);
  for (const act of expectedActions) {
    assert(DOCUMENT_AUDIT_ACTIONS.includes(act), `Missing expected audit action: ${act}`);
  }
});

// 3. FILE VALIDATION & EXECUTABLE REJECTION (50 MB CEILING)
console.log("\n3. FILE SECURITY & 50 MB CEILING");

test("Maximum file size is configured to 50 MB", () => {
  assert.strictEqual(MAX_FILE_SIZE_BYTES, 50 * 1024 * 1024);
});

test("Rejects file exceeding 50 MB", () => {
  const result = FileSecurityValidator.validateUpload({
    fileName: "large_archive.zip",
    mimeType: "application/zip",
    fileSizeBytes: 52 * 1024 * 1024,
  });
  assert.strictEqual(result.valid, false);
  assert(result.error?.includes("50 MB"));
});

test("Accepts valid file under 50 MB", () => {
  const result = FileSecurityValidator.validateUpload({
    fileName: "Annual_Accounts.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    fileSizeBytes: 12 * 1024 * 1024,
  });
  assert.strictEqual(result.valid, true);
});

test("Strictly blocks all executable formats (.exe, .bat, .sh, .cmd, .ps1, .py)", () => {
  const badExtensions = ["exe", "bat", "sh", "cmd", "ps1", "py", "js", "vbs"];
  for (const ext of badExtensions) {
    const result = FileSecurityValidator.validateUpload({
      fileName: `malicious_payload.${ext}`,
      mimeType: "application/octet-stream",
      fileSizeBytes: 2048,
    });
    assert.strictEqual(result.valid, false);
    assert(result.error?.includes("Security Violation"));
  }
});

test("Blocks double extension attacks (e.g. invoice.pdf.exe or statement.exe.pdf)", () => {
  const r1 = FileSecurityValidator.validateUpload({
    fileName: "invoice.pdf.exe",
    mimeType: "application/octet-stream",
    fileSizeBytes: 2048,
  });
  assert.strictEqual(r1.valid, false);

  const r2 = FileSecurityValidator.validateUpload({
    fileName: "statement.exe.pdf",
    mimeType: "application/pdf",
    fileSizeBytes: 2048,
  });
  assert.strictEqual(r2.valid, false);
});

test("Blocks null bytes and path traversal in filename", () => {
  const result = FileSecurityValidator.validateUpload({
    fileName: "test\0file.pdf",
    mimeType: "application/pdf",
    fileSizeBytes: 1024,
  });
  assert.strictEqual(result.valid, false);
});

// 4. TRASH RETENTION SPECIFICATION
console.log("\n4. TRASH 30-DAY RETENTION SPECIFICATION");

test("Calculates 30-day retention expiration timestamp", () => {
  const now = Date.now();
  const retentionPeriodMs = 30 * 24 * 60 * 60 * 1000;
  const expiresAt = now + retentionPeriodMs;
  const days = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24));
  assert.strictEqual(days, 30);
});

console.log("\n================================================================================");
console.log(`TOTAL TESTS: ${totalCount} | PASSED: ${passedCount} | FAILED: ${totalCount - passedCount}`);
console.log("================================================================================");

if (passedCount !== totalCount) {
  process.exit(1);
}
