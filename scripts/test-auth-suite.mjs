import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Load .env.local
const envFile = fs.readFileSync(".env.local", "utf8");
const getVal = (key) => {
  const match = envFile.match(new RegExp(key + '=\\\"?(.*?)\\\"?$|^' + key + '=(.*)', 'm'));
  return (match?.[1] || match?.[2] || "").replace(/^[\"']|[\"']$/g, "").trim();
};

const supabaseUrl = getVal("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = getVal("SUPABASE_SERVICE_ROLE_KEY");
const _anonKey = getVal("NEXT_PUBLIC_SUPABASE_ANON_KEY");

const BASE_URL = "http://localhost:3002";

console.log("==================================================");
console.log("WEBINTAX PRODUCTION AUTHENTICATION TEST SUITE");
console.log("==================================================");
console.log("Target App URL:   ", BASE_URL);
console.log("Supabase URL:     ", supabaseUrl);

const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const CLIENT_ROLE_ID = "a0000000-0000-0000-0000-000000000005"; // CLIENT
const STAFF_ROLE_ID = "a0000000-0000-0000-0000-000000000004";  // STAFF

async function runTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.log(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // Setup / Ensure Test Users in Supabase
  console.log("\n[Setup] Ensuring test users exist in Supabase database...");
  const testClientEmail = "test.client@webintax.com";
  const testClientPass = "TestClientPass@2026";

  const testStaffEmail = "test.staff@webintax.com";
  const testStaffPass = "TestStaffPass@2026";

  // Create or retrieve Client user
  let clientUser;
  const { data: clientAuth, error: clientErr } = await adminSupabase.auth.admin.createUser({
    email: testClientEmail,
    password: testClientPass,
    email_confirm: true,
    user_metadata: { full_name: "Test Client Director", role: "CLIENT", company_name: "Test Entity Pvt Ltd" },
  });

  if (clientAuth?.user) {
    clientUser = clientAuth.user;
  } else if (clientErr?.message?.includes("already been registered")) {
    const { data: list } = await adminSupabase.auth.admin.listUsers();
    clientUser = list.users.find((u) => u.email === testClientEmail);
    // Update password to ensure known state
    if (clientUser) {
      await adminSupabase.auth.admin.updateUserById(clientUser.id, { password: testClientPass });
    }
  }

  if (clientUser) {
    // Ensure profile row exists in public.profiles with CLIENT role
    await adminSupabase.from("profiles").upsert({
      id: clientUser.id,
      email: testClientEmail,
      full_name: "Test Client Director",
      role_id: CLIENT_ROLE_ID,
      is_active: true,
    });
  }

  // Create or retrieve Staff user
  let staffUser;
  const { data: staffAuth, error: staffErr } = await adminSupabase.auth.admin.createUser({
    email: testStaffEmail,
    password: testStaffPass,
    email_confirm: true,
    user_metadata: { full_name: "Test CA Staff Lead", role: "STAFF" },
  });

  if (staffAuth?.user) {
    staffUser = staffAuth.user;
  } else if (staffErr?.message?.includes("already been registered")) {
    const { data: list } = await adminSupabase.auth.admin.listUsers();
    staffUser = list.users.find((u) => u.email === testStaffEmail);
    if (staffUser) {
      await adminSupabase.auth.admin.updateUserById(staffUser.id, { password: testStaffPass });
    }
  }

  if (staffUser) {
    // Ensure profile row exists in public.profiles with STAFF role
    await adminSupabase.from("profiles").upsert({
      id: staffUser.id,
      email: testStaffEmail,
      full_name: "Test CA Staff Lead",
      role_id: STAFF_ROLE_ID,
      is_active: true,
    });
  }

  console.log("  Ready with Client:", clientUser?.id, "and Staff:", staffUser?.id);

  // ---------------------------------------------------------
  // TEST 1: Unauthorized Route Protection -> /client-portal
  // ---------------------------------------------------------
  console.log("\n[Test 1] Unauthorized Route Protection -> /client-portal");
  {
    const res = await fetch(`${BASE_URL}/client-portal`, { redirect: "manual" });
    const location = res.headers.get("location") || "";
    assert(
      res.status === 307 || res.status === 302 || res.status === 308,
      `Unauthenticated /client-portal returned redirect status (${res.status})`
    );
    assert(
      location.includes("/login"),
      `Redirects unauthorized user to /login (location: ${location})`
    );
  }

  // ---------------------------------------------------------
  // TEST 2: Unauthorized Route Protection -> /admin/dashboard
  // ---------------------------------------------------------
  console.log("\n[Test 2] Unauthorized Route Protection -> /admin/dashboard");
  {
    const res = await fetch(`${BASE_URL}/admin/dashboard`, { redirect: "manual" });
    const location = res.headers.get("location") || "";
    assert(
      res.status === 307 || res.status === 302 || res.status === 308,
      `Unauthenticated /admin/dashboard returned redirect status (${res.status})`
    );
    assert(
      location.includes("/admin/login"),
      `Redirects unauthorized user to /admin/login (location: ${location})`
    );
  }

  // ---------------------------------------------------------
  // TEST 3: Login with Wrong Password
  // ---------------------------------------------------------
  console.log("\n[Test 3] Login with Wrong Password");
  {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testClientEmail, password: "TotallyWrongPassword!999" }),
    });
    const data = await res.json();
    assert(res.status === 401, `Wrong password returns 401 status (${res.status})`);
    assert(data.success === false, "Returns success: false");
    assert(data.error && data.error.length > 0, `Returns user-friendly error: "${data.error}"`);
  }

  // ---------------------------------------------------------
  // TEST 4: Login with Correct Password & Session Cookies
  // ---------------------------------------------------------
  console.log("\n[Test 4] Login with Correct Password & Session Cookies");
  let clientCookieHeader = "";
  {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testClientEmail, password: testClientPass, portalType: "client" }),
    });
    const data = await res.json();
    const rawCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get("set-cookie") || ""];
    clientCookieHeader = rawCookies.map((c) => c.split(";")[0]).filter(Boolean).join("; ");

    assert(res.status === 200, `Valid login returns 200 OK (${res.status})`);
    assert(data.success === true, "Returns success: true");
    assert(data.user?.role === "CLIENT", `Verified role is CLIENT (role: ${data.user?.role})`);
    assert(clientCookieHeader.length > 0, "Session cookies returned in Set-Cookie header");
  }

  // ---------------------------------------------------------
  // TEST 5: Access /client-portal with Valid Client Session
  // ---------------------------------------------------------
  console.log("\n[Test 5] Access /client-portal with Authenticated Client Session");
  {
    const res = await fetch(`${BASE_URL}/client-portal`, {
      headers: { Cookie: clientCookieHeader },
      redirect: "manual",
    });
    assert(res.status === 200, `Authenticated CLIENT successfully accesses /client-portal (status: ${res.status})`);
  }

  // ---------------------------------------------------------
  // TEST 6: Role Restriction: CLIENT attempting /admin/dashboard -> /403
  // ---------------------------------------------------------
  console.log("\n[Test 6] Role Restriction: CLIENT attempting /admin/dashboard");
  {
    const res = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Cookie: clientCookieHeader },
      redirect: "manual",
    });
    const location = res.headers.get("location") || "";
    assert(
      res.status === 307 || res.status === 302 || res.status === 308,
      `Non-staff user blocked from /admin/dashboard with redirect (${res.status})`
    );
    assert(
      location.includes("/403"),
      `Redirected to /403 Forbidden Access Denied (location: ${location})`
    );
  }

  // ---------------------------------------------------------
  // TEST 7: Staff Login & Access to /admin/dashboard
  // ---------------------------------------------------------
  console.log("\n[Test 7] Staff Login & Access to /admin/dashboard");
  let staffCookieHeader = "";
  {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testStaffEmail, password: testStaffPass, portalType: "staff" }),
    });
    const data = await res.json();
    const rawCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get("set-cookie") || ""];
    staffCookieHeader = rawCookies.map((c) => c.split(";")[0]).filter(Boolean).join("; ");

    assert(res.status === 200, `Staff login returns 200 OK (${res.status})`);
    assert(data.user?.role === "STAFF", `Verified role is STAFF (${data.user?.role})`);

    const adminRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Cookie: staffCookieHeader },
      redirect: "manual",
    });
    assert(adminRes.status === 200, `Staff user successfully accesses /admin/dashboard (${adminRes.status})`);
  }

  // ---------------------------------------------------------
  // TEST 8: Password Reset Request Flow
  // ---------------------------------------------------------
  console.log("\n[Test 8] Password Reset Request Flow");
  {
    const res = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testClientEmail }),
    });
    const data = await res.json();
    assert(res.status === 200, `Password reset request returns 200 OK (${res.status})`);
    assert(data.success === true, "Returns success: true with dispatch confirmation");
  }

  // ---------------------------------------------------------
  // TEST 9: Logout & Verify User Record Persistence
  // ---------------------------------------------------------
  console.log("\n[Test 9] Logout & Verify User Record NOT Deleted");
  {
    const res = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Cookie: clientCookieHeader,
      },
    });
    const data = await res.json();
    assert(res.status === 200, `Logout endpoint returns 200 OK (${res.status})`);
    assert(data.success === true, "Logout confirmed");

    // Critical Requirement: Verify user record in Supabase was NOT deleted
    const { data: verifiedUser, error: checkErr } = await adminSupabase.auth.admin.getUserById(clientUser.id);
    assert(!checkErr && verifiedUser?.user?.id === clientUser.id, "User record is preserved in auth.users database");

    const { data: verifiedProfile } = await adminSupabase.from("profiles").select("id").eq("id", clientUser.id).single();
    assert(verifiedProfile?.id === clientUser.id, "User profile record is preserved in public.profiles table");
  }

  // ---------------------------------------------------------
  // Summary
  // ---------------------------------------------------------
  console.log("\n==================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log("🎉 ALL AUTHENTICATION & ROLE-BASED ACCESS TESTS PASSED!");
  }
}

runTests().catch((err) => {
  console.error("Test suite fatal error:", err);
  process.exit(1);
});
