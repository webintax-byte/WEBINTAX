// scripts/test-public-routes.mjs
const BASE_URL = "http://localhost:3002";

const ROUTES = [
  { path: "/", name: "Homepage (14 Sections)" },
  { path: "/about", name: "About Us" },
  { path: "/services", name: "All Services Catalog" },
  { path: "/services/private-limited-company-registration", name: "Service Detail (Pvt Ltd)" },
  { path: "/business-solutions", name: "Business Solutions" },
  { path: "/team", name: "Team Directory" },
  { path: "/team/yusuf-ahmed-a", name: "Team Member Detail (Yusuf Ahmed A)" },
  { path: "/pricing", name: "Transparent Pricing" },
  { path: "/resources", name: "Resources Hub & Calendars" },
  { path: "/blog", name: "Blog Index" },
  { path: "/blog/new-vs-old-tax-regime-2025-26", name: "Blog Post Detail" },
  { path: "/faq", name: "Frequently Asked Questions" },
  { path: "/book-consultation", name: "Book Consultation Scheduler" },
  { path: "/contact", name: "Contact & Helpline" },
  { path: "/privacy-policy", name: "Privacy Policy" },
  { path: "/terms", name: "Terms of Service" },
  { path: "/refund-policy", name: "Refund & Cancellation Policy" },
];

console.log("==================================================");
console.log("WEBINTAX PUBLIC WEBSITE HEALTH CHECK SUITE");
console.log("==================================================");
console.log("Target Base URL:", BASE_URL);

async function runHealthChecks() {
  let passed = 0;
  let failed = 0;

  for (const route of ROUTES) {
    const targetUrl = `${BASE_URL}${route.path}`;
    try {
      const res = await fetch(targetUrl);
      const text = await res.text();

      const hasTitle = text.includes("<title>") && !text.includes("<title>404");
      const hasHeading = text.includes("<h1") || text.includes("<h2");

      if (res.status === 200 && hasTitle && hasHeading) {
        console.log(`  ✅ [200 OK] ${route.name.padEnd(38)} -> ${route.path}`);
        passed++;
      } else {
        console.log(`  ❌ [FAIL] ${route.name.padEnd(38)} -> Status: ${res.status}, Title: ${hasTitle}`);
        failed++;
      }
    } catch (err) {
      console.log(`  ❌ [ERROR] ${route.name} -> ${err.message}`);
      failed++;
    }
  }

  console.log("\n==================================================");
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED (Total Routes: ${ROUTES.length})`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log("🎉 ALL PUBLIC ROUTES OPERATIONAL & HEALTHY!");
  }
}

runHealthChecks();
