import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const envFile = fs.readFileSync(".env.local", "utf8");
const getVal = (key) => {
  const match = envFile.match(new RegExp(key + '=\\\"?(.*?)\\\"?$|^' + key + '=(.*)', 'm'));
  return (match?.[1] || match?.[2] || "").replace(/^[\"']|[\"']$/g, "").trim();
};

const supabaseUrl = getVal("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = getVal("SUPABASE_SERVICE_ROLE_KEY");

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runSecurityAudit() {
  const baseUrl = "http://localhost:3002";
  console.log("==================================================");
  console.log("WEBINTAX COMPREHENSIVE SECURITY AUDIT & VERIFICATION");
  console.log("==================================================\n");

  // 1. Secrets check
  console.log("1. SECRETS AUDIT:");
  const envKeys = Object.keys(process.env);
  const leakedSecrets = envKeys.filter(
    (k) =>
      (k.includes("SERVICE_ROLE") || k.includes("R2_SECRET") || k.includes("R2_ACCESS")) &&
      k.startsWith("NEXT_PUBLIC_")
  );
  console.log(
    "   Exposed Secrets in NEXT_PUBLIC_:",
    leakedSecrets.length === 0 ? "PASSED (0 exposed)" : `FAILED (${leakedSecrets.join(", ")})`
  );

  // 2. File Validation & R2 Security
  console.log("\n2. FILE VALIDATION & R2 SECURITY:");
  // A. Reject .exe
  const exeRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "payload.exe",
      mimeType: "application/x-msdownload",
      fileSizeBytes: 2048,
      category: "KYC",
    }),
  });
  console.log(
    "   Reject .exe file:",
    exeRes.status === 400 ? "PASSED (400 Bad Request)" : `FAILED (Status ${exeRes.status})`
  );

  // B. Reject double-extension .pdf.exe
  const doubleExtRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "invoice.pdf.exe",
      mimeType: "application/pdf",
      fileSizeBytes: 2048,
      category: "Invoices",
    }),
  });
  console.log(
    "   Reject double extension (invoice.pdf.exe):",
    doubleExtRes.status === 400 ? "PASSED (400 Bad Request)" : `FAILED (Status ${doubleExtRes.status})`
  );

  // C. Reject disallowed MIME type
  const badMimeRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "script.sh",
      mimeType: "application/x-sh",
      fileSizeBytes: 1024,
      category: "Statutory",
    }),
  });
  console.log(
    "   Reject disallowed shell script MIME:",
    badMimeRes.status === 400 ? "PASSED (400 Bad Request)" : `FAILED (Status ${badMimeRes.status})`
  );

  // D. Reject oversized file (>25MB)
  const hugeRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "huge_docket.pdf",
      mimeType: "application/pdf",
      fileSizeBytes: 30 * 1024 * 1024,
      category: "Audit",
    }),
  });
  console.log(
    "   Reject oversized file (>25MB):",
    hugeRes.status === 400 ? "PASSED (400 Bad Request)" : `FAILED (Status ${hugeRes.status})`
  );

  // E. Accept valid PDF
  const validRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "Signed_Form_3CD.pdf",
      mimeType: "application/pdf",
      fileSizeBytes: 1500000,
      category: "Audit",
    }),
  });
  const validData = await validRes.json();
  console.log(
    "   Accept valid PDF & issue signed URL:",
    validData.success ? "PASSED" : "FAILED",
    validData.uploadUrl ? "(Presigned URL Generated)" : ""
  );

  // 3. Multi-Tenant Client Isolation
  console.log("\n3. CRITICAL MULTI-TENANT ISOLATION TESTS (Client A manipulating IDs to access Client B):");

  const clientAId = "11111111-aaaa-aaaa-aaaa-111111111111";
  const clientBId = "22222222-bbbb-bbbb-bbbb-222222222222";

  // Upsert Client A & Client B with all required schema fields
  await supabase.from("clients").upsert([
    {
      id: clientAId,
      legal_name: "Apex Global Retainer Corp (Tenant A)",
      trade_name: "Apex Global",
      pan: "AAAAA1111A",
      gstin: "33AAAAA1111A1Z1",
      primary_contact_name: "Tenant A Contact",
      primary_contact_email: "security.test.a@webintax.com",
      status: "ACTIVE",
    },
    {
      id: clientBId,
      legal_name: "Beta Horizon Technologies LLP (Tenant B)",
      trade_name: "Beta Horizon",
      pan: "BBBBB2222B",
      gstin: "33BBBBB2222B1Z2",
      primary_contact_name: "Tenant B Contact",
      primary_contact_email: "security.test.b@webintax.com",
      status: "ACTIVE",
    },
  ]);

  // Find a service for foreign key
  const { data: srvRecord } = await supabase.from("services").select("id").limit(1).single();
  const serviceId = srvRecord?.id || "00000000-0000-0000-0000-000000000001";

  const docBId = "33333333-bbbb-bbbb-bbbb-333333333333";
  const invBId = "44444444-bbbb-bbbb-bbbb-444444444444";
  const srvBId = "55555555-bbbb-bbbb-bbbb-555555555555";
  const msgBId = "66666666-bbbb-bbbb-bbbb-666666666666";
  const aptBId = "77777777-bbbb-bbbb-bbbb-777777777777";
  const taskBId = "88888888-bbbb-bbbb-bbbb-888888888888";

  // Seed resources
  await supabase.from("documents").upsert({
    id: docBId,
    client_id: clientBId,
    title: "Client B Confidential Tax Audit Docket",
    category: "Audit",
    status: "UPLOADED",
  });

  await supabase.from("invoices").upsert({
    id: invBId,
    client_id: clientBId,
    invoice_number: "WTX-INV-B-9999",
    due_date: "2026-10-31",
    total_amount: 150000,
    status: "UNPAID",
  });

  await supabase.from("service_requests").upsert({
    id: srvBId,
    request_number: "SR-B-9999",
    client_id: clientBId,
    service_id: serviceId,
    total_amount: 25000,
    status: "NEW",
    priority: "HIGH",
  });

  await supabase.from("client_messages").upsert({
    id: msgBId,
    client_id: clientBId,
    subject: "Client B Confidential Tax Communication",
    message: "Private tax position note.",
    is_read: false,
  });

  await supabase.from("appointments").upsert({
    id: aptBId,
    client_id: clientBId,
    title: "Client B Private Audit Session",
    consultation_type: "Tax Discussion",
    scheduled_start: new Date().toISOString(),
    scheduled_end: new Date(Date.now() + 3600000).toISOString(),
    status: "SCHEDULED",
  });

  await supabase.from("tasks").upsert({
    id: taskBId,
    client_id: clientBId,
    title: "Client B Statutory Transfer Pricing Task",
    status: "TODO",
    priority: "HIGH",
  });

  // A. Documents isolation
  const docIsoRes = await fetch(
    `${baseUrl}/api/documents/${docBId}/download?callerClientId=${clientAId}&role=CLIENT`
  );
  console.log(
    "   Client A -> Client B Document:",
    docIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${docIsoRes.status})`
  );

  // B. Invoices isolation
  const invIsoRes = await fetch(
    `${baseUrl}/api/client/invoices/${invBId}?callerClientId=${clientAId}`
  );
  console.log(
    "   Client A -> Client B Invoice:",
    invIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${invIsoRes.status})`
  );

  // C. Services isolation
  const srvIsoRes = await fetch(
    `${baseUrl}/api/client/services/${srvBId}?callerClientId=${clientAId}`
  );
  console.log(
    "   Client A -> Client B Service:",
    srvIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${srvIsoRes.status})`
  );

  // D. Messages isolation
  const msgIsoRes = await fetch(
    `${baseUrl}/api/client/messages/${msgBId}?callerClientId=${clientAId}`
  );
  console.log(
    "   Client A -> Client B Message:",
    msgIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${msgIsoRes.status})`
  );

  // E. Appointments isolation
  const aptIsoRes = await fetch(
    `${baseUrl}/api/client/appointments/${aptBId}?callerClientId=${clientAId}`
  );
  console.log(
    "   Client A -> Client B Appointment:",
    aptIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${aptIsoRes.status})`
  );

  // F. Tasks isolation
  const taskIsoRes = await fetch(
    `${baseUrl}/api/client/tasks/${taskBId}?callerClientId=${clientAId}`
  );
  console.log(
    "   Client A -> Client B Task:",
    taskIsoRes.status === 403 ? "BLOCKED (403 Forbidden)" : `FAILED (Status ${taskIsoRes.status})`
  );

  // 4. Security Headers
  console.log("\n4. HTTP SECURITY HEADERS AUDIT:");
  const headRes = await fetch(`${baseUrl}/admin/login`);
  const headers = headRes.headers;
  console.log(
    "   X-Content-Type-Options:",
    headers.get("x-content-type-options") === "nosniff" ? "PASSED (nosniff)" : "FAILED"
  );
  console.log(
    "   X-Frame-Options:",
    headers.get("x-frame-options") === "DENY" ? "PASSED (DENY)" : "FAILED"
  );
  console.log(
    "   X-XSS-Protection:",
    headers.get("x-xss-protection")?.includes("1") ? "PASSED" : "FAILED"
  );
  console.log(
    "   Strict-Transport-Security:",
    headers.get("strict-transport-security") ? "PASSED" : "FAILED"
  );

  // 5. Audit Log immutability
  console.log("\n5. AUDIT LOG IMMUTABILITY & ACCESS RESTRICTION:");
  const staffAuditRes = await fetch(`${baseUrl}/api/admin/audit-logs?role=STAFF`);
  console.log(
    "   Staff Blocked from Audit Ledger:",
    staffAuditRes.status === 403 ? "PASSED (403 Forbidden)" : `FAILED (Status ${staffAuditRes.status})`
  );
}

runSecurityAudit();
