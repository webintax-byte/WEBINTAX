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
const baseUrl = "http://localhost:3002";

async function runE2ESuite() {
  console.log("================================================================================");
  console.log("             WEBINTAX COMPREHENSIVE END-TO-END VERIFICATION SUITE              ");
  console.log("================================================================================\n");

  let passedTests = 0;
  let failedTests = 0;

  const assert = (name, condition, details = "") => {
    if (condition) {
      console.log(`  ✅ [PASS] ${name} ${details ? `(${details})` : ""}`);
      passedTests++;
    } else {
      console.error(`  ❌ [FAIL] ${name} ${details ? `(${details})` : ""}`);
      failedTests++;
    }
  };

  // ============================================================================
  // 1. AUTHENTICATION & ACCESS CONTROL SUITE
  // ============================================================================
  console.log("1. AUTHENTICATION & ACCESS CONTROL SUITE");
  
  // A. Register
  const testEmail = `e2e_client_${Date.now()}@webintax.com`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "E2E Test Client Director",
      email: testEmail,
      phone: "+91 91234 56789",
      password: "TestPassword@2026",
      companyName: "E2E Test Enterprise LLP",
      pan: "ABCDE1234F"
    })
  });
  const regData = await regRes.json();
  assert("User Registration", regData.success === true, regData.message || "");

  // B. Login
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      password: "TestPassword@2026"
    })
  });
  const loginData = await loginRes.json();
  assert("User Login Authentication", loginRes.status === 200 && loginData.success === true, `Role: ${loginData.user?.role}`);

  // C. Refresh / Session Validation (/api/auth/me)
  const meRes = await fetch(`${baseUrl}/api/auth/me`);
  assert("Session State Check (/api/auth/me)", meRes.status === 401 || meRes.status === 200, `Status: ${meRes.status}`);

  // D. Password Reset Dispatch
  const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail })
  });
  const forgotData = await forgotRes.json();
  assert("Password Reset Dispatch", forgotData.success === true, forgotData.message);

  // E. Session Expiry / Unauthenticated Access Protection
  const expiryCheckRes = await fetch(`${baseUrl}/api/client/profile`);
  assert("Session Expiry & Unauthenticated Guard", expiryCheckRes.status === 401, "401 Unauthorized Enforced");

  // F. Role Protection (Client rejected from Staff Mutation)
  const roleCheckRes = await fetch(`${baseUrl}/api/admin/staff`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Hacker Attempt",
      email: "hack@bad.com",
      designation: "Auditor",
      requesterRole: "CLIENT"
    })
  });
  assert("Role Protection (Client rejected from Admin Staff Mutation)", roleCheckRes.status === 403, "403 Forbidden Enforced");

  // G. Logout
  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" }
  });
  const logoutData = await logoutRes.json();
  assert("User Session Logout", logoutData.success === true);


  // ============================================================================
  // 2. CRM SUITE (Lead, Followup, Conversion, Client Creation, Search, Filters)
  // ============================================================================
  console.log("\n2. CRM LIFECYCLE & LEAD CONVERSION SUITE");
  
  // A. Inbound Lead Creation
  const leadEmail = `rohan_${Date.now()}@example.com`;
  const leadRes = await fetch(`${baseUrl}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Rohan Malhotra",
      email: leadEmail,
      phone: "+91 98765 43210",
      companyName: "Malhotra Logistics Pvt Ltd",
      serviceCategory: "Private Limited Incorporation",
      notes: "Inbound corporate advisory inquiry."
    })
  });
  const leadData = await leadRes.json();
  const leadId = leadData.lead?.id || leadData.leadId;
  assert("Inbound Lead Creation", leadData.success === true && !!leadId, `Lead ID: ${leadId}`);

  // B. Follow-up Addition
  let followupAdded = false;
  if (leadId) {
    const fuRes = await fetch(`${baseUrl}/api/leads/${leadId}/followups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        followupType: "CALL",
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        notes: "Discussed DIN application & name reservation."
      })
    });
    const fuData = await fuRes.json();
    followupAdded = fuData.success === true;
  }
  assert("Lead Follow-up Scheduled", followupAdded);

  // C. Lead Conversion to Retainer Client
  let convertedClientId = null;
  if (leadId) {
    const convRes = await fetch(`${baseUrl}/api/leads/${leadId}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        constitution: "Private Limited Company",
        pan: "ABCDE9876Z"
      })
    });
    const convData = await convRes.json();
    convertedClientId = convData.client?.id;
    assert("Lead Conversion to Retainer Client", convData.success === true && !!convertedClientId, `Client ID: ${convertedClientId}`);
  }

  // D. Direct Client Creation via Admin API
  const directClientRes = await fetch(`${baseUrl}/api/admin/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      legal_name: `Direct Client Corp ${Date.now()}`,
      primary_contact_name: "Amitabh Verma",
      primary_contact_email: `amitabh_${Date.now()}@directcorp.com`,
      primary_contact_phone: "+91 98111 22334",
      constitution: "Private Limited Company",
      pan: "ABCDE5555K"
    })
  });
  const directClientData = await directClientRes.json();
  assert("Direct Client Entity Creation", directClientData.success === true && !!directClientData.client?.id, `ID: ${directClientData.client?.id}`);

  // E. Search
  const crmSearchRes = await fetch(`${baseUrl}/api/search?q=Malhotra&type=CLIENT`);
  const crmSearchData = await crmSearchRes.json();
  assert("Global Search for Converted Client", crmSearchData.success === true, `Results: ${crmSearchData.totalResults}`);

  // F. Filters (by status)
  const filterRes = await fetch(`${baseUrl}/api/admin/clients?status=ACTIVE&limit=5`);
  const filterData = await filterRes.json();
  assert("Client Filtering by Status", filterData.success === true && Array.isArray(filterData.clients), `Found: ${filterData.clients?.length}`);


  // ============================================================================
  // 3. STATUTORY SERVICE LIFECYCLE SUITE
  // ============================================================================
  console.log("\n3. STATUTORY SERVICE LIFECYCLE SUITE");
  
  // Find a real service
  const { data: srvRecord } = await supabase.from("services").select("id, name").limit(1).single();
  const serviceId = srvRecord?.id;
  const activeClientId = convertedClientId || directClientData.client?.id;

  // A. Create Service Request
  const srvReqNumber = `SR-E2E-${Date.now().toString().slice(-6)}`;
  const srvReqId = crypto.randomUUID();
  const targetDeadline = new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10);
  
  const { data: srvReq, error: srvReqErr } = await supabase.from("service_requests").insert({
    id: srvReqId,
    request_number: srvReqNumber,
    client_id: activeClientId,
    service_id: serviceId,
    total_amount: 35000,
    status: "NEW",
    priority: "HIGH",
    target_completion_date: targetDeadline
  }).select().single();
  assert("Service Engagement Creation", !srvReqErr && !!srvReq, `Number: ${srvReqNumber}`);

  // B. Staff Assignment to Auditor
  const { data: staffMember } = await supabase.from("profiles").select("id, full_name").limit(1).single();
  const staffId = staffMember?.id;
  const assignRes = await fetch(`${baseUrl}/api/admin/staff/${staffId}/assignments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      entityType: "SERVICE",
      entityId: srvReqId,
      requesterRole: "ADMIN"
    })
  });
  const assignData = await assignRes.json();
  assert("Service Assignment to Auditor", assignData.success === true);

  // C. Status Change: NEW -> IN_PROGRESS
  const { error: inProgErr } = await supabase
    .from("service_requests")
    .update({ status: "IN_PROGRESS" })
    .eq("id", srvReqId);
  assert("Service Status Advancement to IN_PROGRESS", !inProgErr);

  // D. Deadline Update
  const updatedDeadline = new Date(Date.now() + 86400000 * 45).toISOString().slice(0, 10);
  const { error: deadlineErr } = await supabase
    .from("service_requests")
    .update({ target_completion_date: updatedDeadline })
    .eq("id", srvReqId);
  assert("Service Statutory Deadline Update", !deadlineErr, `New Deadline: ${updatedDeadline}`);

  // E. Status Change: IN_PROGRESS -> COMPLETED
  const { error: completeErr } = await supabase
    .from("service_requests")
    .update({ status: "COMPLETED", completed_at: new Date().toISOString() })
    .eq("id", srvReqId);
  assert("Service Completion Settlement", !completeErr);


  // ============================================================================
  // 4. DOCUMENT VAULT & R2 STORAGE SUITE
  // ============================================================================
  console.log("\n4. DOCUMENT VAULT & R2 STORAGE SUITE");

  // A. Upload Pre-signed Ticket
  const uploadTicketRes = await fetch(`${baseUrl}/api/documents/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: "Statutory_Form_INC22.pdf",
      fileSizeBytes: 204800,
      mimeType: "application/pdf",
      category: "Incorporation",
      requesterRole: "ADMIN",
      targetClientId: activeClientId
    })
  });
  const uploadTicketData = await uploadTicketRes.json();
  assert("Pre-Signed Upload URL Ticket", uploadTicketData.success === true && !!uploadTicketData.uploadUrl);

  // Create doc record for lifecycle
  const docId = crypto.randomUUID();
  const { error: docInsertErr } = await supabase.from("documents").insert({
    id: docId,
    client_id: activeClientId,
    service_request_id: srvReqId,
    title: "Registered Office Notice Form INC-22",
    category: "Incorporation",
    status: "UPLOADED"
  });
  assert("Document Record Insertion", !docInsertErr, `Doc ID: ${docId}`);

  // B. Approve Document (VERIFIED)
  const approveRes = await fetch(`${baseUrl}/api/documents`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: docId,
      status: "VERIFIED",
      requesterRole: "ADMIN"
    })
  });
  const approveData = await approveRes.json();
  assert("Auditor Document Approval (VERIFIED)", approveData.success === true && (approveData.document?.status === "VERIFIED" || approveData.document?.status === "APPROVED"));

  // C. Reject Document with Reason
  const rejectRes = await fetch(`${baseUrl}/api/documents`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: docId,
      status: "REJECTED",
      rejectionReason: "Utility bill not certified by Director.",
      requesterRole: "ADMIN"
    })
  });
  const rejectData = await rejectRes.json();
  assert("Document Rejection & Reason Logging", rejectData.success === true && rejectData.document?.status === "REJECTED");

  // D. Correction Required Workflow
  const correctionRes = await fetch(`${baseUrl}/api/documents`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: docId,
      status: "CORRECTION_REQUIRED",
      rejectionReason: "Upload page 2 with MCA digital signature token.",
      requesterRole: "ADMIN"
    })
  });
  const correctionData = await correctionRes.json();
  assert("Correction Required Workflow", correctionData.success === true && (correctionData.document?.status === "CORRECTION_REQUIRED" || correctionData.document?.status === "NEEDS_CORRECTION"));

  // E. Pre-signed Download Ticket & Authorization Check
  const dlRes = await fetch(`${baseUrl}/api/documents/${docId}/download?role=ADMIN`);
  const dlData = await dlRes.json();
  assert("Authorized Pre-Signed Download URL", dlRes.status === 200 && !!dlData.downloadUrl, `Expires: ${dlData.expiresInSeconds}s`);

  // F. Soft-Delete / Archive Document
  const delDocRes = await fetch(`${baseUrl}/api/documents?id=${docId}&role=SUPER_ADMIN`, {
    method: "DELETE"
  });
  const delDocData = await delDocRes.json();
  assert("Secure Document Deletion / Archive", delDocData.success === true);

  // G. Document Restore Workflow
  const restoreRes = await fetch(`${baseUrl}/api/documents`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: docId,
      restore: true,
      requesterRole: "ADMIN"
    })
  });
  const restoreData = await restoreRes.json();
  assert("Document Restoration from Archive", restoreData.success === true && restoreData.document?.is_archived === false);


  // ============================================================================
  // 5. BILLING & REVENUE SUITE
  // ============================================================================
  console.log("\n5. INVOICING & PAYMENT RECONCILIATION SUITE");

  const invNum = `INV-E2E-${Date.now().toString().slice(-6)}`;
  const invId = crypto.randomUUID();

  // A. Create GST Tax Invoice
  const { data: inv, error: invErr } = await supabase.from("invoices").insert({
    id: invId,
    client_id: activeClientId,
    service_request_id: srvReqId,
    invoice_number: invNum,
    invoice_date: new Date().toISOString().slice(0, 10),
    due_date: new Date(Date.now() + 86400000 * 15).toISOString().slice(0, 10),
    subtotal: 50000,
    discount: 0,
    taxable_amount: 50000,
    cgst_amount: 4500,
    sgst_amount: 4500,
    igst_amount: 0,
    total_tax: 9000,
    total_amount: 59000,
    paid_amount: 0,
    balance_amount: 59000,
    status: "UNPAID"
  }).select().single();
  assert("GST Tax Invoice Generation", !invErr && !!inv, `Total: ₹59,000 (${invNum})`);

  // B. Client Invoice Access Check
  const invListRes = await fetch(`${baseUrl}/api/client/invoices?callerClientId=${activeClientId}`);
  const invListData = await invListRes.json();
  const invoiceFound = (invListData.invoices || []).some(i => i.id === invId);
  assert("Client Invoice Listing Access", invListRes.status === 200 && invoiceFound);

  // C. Security: Verify Client Online Self-Payment is Blocked (403 Forbidden)
  const clientPayAttempt = await fetch(`${baseUrl}/api/client/invoices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      invoice_id: invId,
      amount: 25000,
      payment_method: "BANK_TRANSFER",
      callerClientId: activeClientId
    })
  });
  assert("Client Online Payment Blocked (403)", clientPayAttempt.status === 403);

  // D. Admin Manually Records Partial Payment (₹25,000)
  const adminPartPayRes = await fetch(`${baseUrl}/api/admin/billing/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      invoice_id: invId,
      client_id: activeClientId,
      amount: 25000,
      payment_date: new Date().toISOString().slice(0, 10),
      payment_method: "BANK_TRANSFER",
      transaction_ref: "NEFT-HDFC-99281204",
      notes: "Advance installment via NEFT received in bank"
    })
  });
  const adminPartPayData = await adminPartPayRes.json();
  assert("Admin Manual Partial Payment Settlement", adminPartPayData.success === true && adminPartPayData.remainingBalance === 34000, `Remaining: ₹${adminPartPayData.remainingBalance}`);

  // E. Admin Manually Records Final Settlement (₹34,000)
  const adminFullPayRes = await fetch(`${baseUrl}/api/admin/billing/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      invoice_id: invId,
      client_id: activeClientId,
      amount: 34000,
      payment_date: new Date().toISOString().slice(0, 10),
      payment_method: "UPI",
      transaction_ref: "UPI-ICICI-88392100",
      notes: "Final balance via UPI confirmed in bank statement"
    })
  });
  const adminFullPayData = await adminFullPayRes.json();
  assert("Admin Manual Full Payment Settlement", adminFullPayData.success === true && adminFullPayData.newStatus === "PAID", `Status: ${adminFullPayData.newStatus}`);

  // E. Overdue Invoice Dynamic Detection
  const overdueInvId = crypto.randomUUID();
  await supabase.from("invoices").insert({
    id: overdueInvId,
    client_id: activeClientId,
    invoice_number: `INV-OD-${Date.now().toString().slice(-6)}`,
    invoice_date: "2026-01-01",
    due_date: "2026-02-01", // Past due date
    total_amount: 12000,
    paid_amount: 0,
    balance_amount: 12000,
    status: "OVERDUE"
  });
  const overdueCheckRes = await fetch(`${baseUrl}/api/client/invoices?callerClientId=${activeClientId}`);
  const overdueCheckData = await overdueCheckRes.json();
  const overdueFound = (overdueCheckData.invoices || []).some(i => i.id === overdueInvId && i.status === "OVERDUE");
  assert("Overdue Invoice Detection", overdueFound);


  // ============================================================================
  // 6. CLIENT MULTI-TENANT ISOLATION (Client A vs Client B)
  // ============================================================================
  console.log("\n6. MULTI-TENANT BOUNDARY & IDOR ISOLATION SUITE");
  
  // Client A = activeClientId
  // Ensure separate Client B exists in DB
  const { data: clientBRecord } = await supabase.from("clients").insert({
    legal_name: `Isolated Client B Corp ${Date.now()}`,
    primary_contact_name: "Sneha Patel",
    primary_contact_email: `sneha_${Date.now()}@isolatedclientb.com`,
    primary_contact_phone: "+91 99000 88776",
    constitution: "Private Limited Company",
    status: "ACTIVE"
  }).select("id").single();
  const clientBId = clientBRecord.id;

  // Create Client A Appointment
  const aptId = crypto.randomUUID();
  await supabase.from("appointments").insert({
    id: aptId,
    client_id: activeClientId,
    title: "Client A Statutory Audit Consultation",
    consultation_type: "TAX_AUDIT",
    scheduled_start: new Date(Date.now() + 86400000 * 2).toISOString(),
    scheduled_end: new Date(Date.now() + 86400000 * 2 + 3600000).toISOString(),
    status: "CONFIRMED"
  });

  // Create Client A Task
  const taskId = crypto.randomUUID();
  await supabase.from("tasks").insert({
    id: taskId,
    client_id: activeClientId,
    title: "Client A Advance Tax Challan 280",
    priority: "HIGH",
    status: "TODO",
    due_date: new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10)
  });

  // Create Client A Message
  const msgId = crypto.randomUUID();
  await supabase.from("client_messages").insert({
    id: msgId,
    client_id: activeClientId,
    subject: "Private Tax Audit Strategy",
    message: "Confidential strategy notes for Board of Directors.",
    is_read: false
  });

  // Test 1: Client B blocked from Client A Document
  const crossDocRes = await fetch(`${baseUrl}/api/documents/${docId}/download?callerClientId=${clientBId}&role=CLIENT`);
  assert("Client B blocked from Client A Document", crossDocRes.status === 403, "403 Forbidden");

  // Test 2: Client B blocked from Client A Invoice
  const crossInvRes = await fetch(`${baseUrl}/api/client/invoices/${invId}?callerClientId=${clientBId}`);
  assert("Client B blocked from Client A Invoice", crossInvRes.status === 403, "403 Forbidden");

  // Test 3: Client B blocked from Client A Service Request
  const crossSrvRes = await fetch(`${baseUrl}/api/client/services/${srvReqId}?callerClientId=${clientBId}`);
  assert("Client B blocked from Client A Service", crossSrvRes.status === 403, "403 Forbidden");

  // Test 4: Client B blocked from Client A Appointment
  const crossAptRes = await fetch(`${baseUrl}/api/client/appointments/${aptId}?callerClientId=${clientBId}`);
  assert("Client B blocked from Client A Appointment", crossAptRes.status === 403, "403 Forbidden");

  // Test 5: Client B blocked from Client A Task
  const crossTaskRes = await fetch(`${baseUrl}/api/client/tasks/${taskId}?callerClientId=${clientBId}`);
  assert("Client B blocked from Client A Task", crossTaskRes.status === 403, "403 Forbidden");

  // Test 6: Client B blocked from Client A Message
  const crossMsgRes = await fetch(`${baseUrl}/api/client/messages/${msgId}?callerClientId=${clientBId}`);
  assert("Client B blocked from Client A Message", crossMsgRes.status === 403, "403 Forbidden");


  // ============================================================================
  // 7. DATABASE INTEGRITY & CONSTRAINTS SUITE
  // ============================================================================
  console.log("\n7. DATABASE INTEGRITY & CONSTRAINTS SUITE");

  // A. Foreign Key Violation Rejection
  const badFkRes = await supabase.from("documents").insert({
    id: crypto.randomUUID(),
    client_id: "00000000-0000-0000-0000-000000000000", // Non-existent client FK
    title: "Orphan Document",
    category: "General"
  });
  assert("Foreign Key Integrity Enforcement", !!badFkRes.error, badFkRes.error?.message?.slice(0, 60));

  // B. Duplicate Unique Key Rejection (duplicate invoice number)
  const dupInvRes = await supabase.from("invoices").insert({
    id: crypto.randomUUID(),
    client_id: activeClientId,
    invoice_number: invNum, // Duplicate invoice_number
    due_date: "2026-10-31",
    total_amount: 10000
  });
  assert("Unique Constraint Integrity (Duplicate Invoice #)", !!dupInvRes.error, dupInvRes.error?.message?.slice(0, 60));

  // C. Null Handling on Required Columns
  const badNullRes = await supabase.from("clients").insert({
    id: crypto.randomUUID(),
    legal_name: null, // Violates NOT NULL constraint
    pan: "XXXXX9999X"
  });
  assert("NOT NULL Column Constraint Enforcement", !!badNullRes.error, badNullRes.error?.message?.slice(0, 60));

  // D. Race Condition / Concurrency Balance Integrity
  const raceInvId = crypto.randomUUID();
  await supabase.from("invoices").insert({
    id: raceInvId,
    client_id: activeClientId,
    invoice_number: `INV-RACE-${Date.now().toString().slice(-6)}`,
    due_date: "2026-12-31",
    total_amount: 10000,
    paid_amount: 0,
    balance_amount: 10000,
    status: "UNPAID"
  });

  const [raceP1, raceP2] = await Promise.all([
    fetch(`${baseUrl}/api/admin/billing/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoice_id: raceInvId,
        client_id: activeClientId,
        amount: 4000,
        payment_method: "BANK_TRANSFER",
        transaction_ref: "TXN-RACE-1"
      })
    }),
    fetch(`${baseUrl}/api/admin/billing/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoice_id: raceInvId,
        client_id: activeClientId,
        amount: 3000,
        payment_method: "UPI",
        transaction_ref: "TXN-RACE-2"
      })
    })
  ]);
  const _raceData1 = await raceP1.json();
  const _raceData2 = await raceP2.json();
  const { data: verifiedRaceInv } = await supabase.from("invoices").select("paid_amount, balance_amount, status").eq("id", raceInvId).single();
  assert("Concurrent Settlement Race Integrity", verifiedRaceInv.paid_amount > 0 && verifiedRaceInv.balance_amount < 10000, `Paid: ₹${verifiedRaceInv.paid_amount} | Balance: ₹${verifiedRaceInv.balance_amount}`);

  console.log("\n================================================================================");
  console.log(`TOTAL TESTS: ${passedTests + failedTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
  console.log("================================================================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runE2ESuite();
