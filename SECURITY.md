# WEBINTAX Production Security Policy & Architecture

**Document Version**: 2.0.0 (Hardened Production Release)  
**Last Updated**: September 2026  
**Platform Identity**: WEBINTAX — Tax Consultancy & Business Support Platform  
**Compliance Standard**: Indian Information Technology Act (2000), SPDI Rules (2011), Digital Personal Data Protection (DPDP) Act (2023), and OWASP Top 10 Enterprise Architecture.

---

## 1. Executive Summary & Security Philosophy

WEBINTAX handles statutory tax filings, GST compliance, MCA corporate records, accounting statements, PAN/Aadhaar identity proofs, invoices, manual payment receipts, and confidential business consultations.

We apply a strict **Defense-in-Depth**, **Zero-Trust**, **Fail-Closed**, and **Data Minimization** architecture across every layer of the technology stack:

1. **Defense in Depth**: Security controls are enforced at DNS, CDN, Edge Middleware, Next.js Server Components, Server-Side API Handlers, PostgreSQL Row Level Security (RLS), and Cloudflare R2 Vault access policies.
2. **Zero Trust & Least Privilege**: Every request is authenticated and authorized at runtime. Client-side declarations of identity, role, or tenancy are never trusted.
3. **Fail Closed**: In the event of network disruption, database timeout, or unhandled errors, operations fail securely, refusing access and returning standardized error codes without leaking internal stack traces or database schema details.
4. **Data Minimization**: API endpoints return only the minimum data required for the caller's role. Internal staff notes, risk scores, and practice records are strictly isolated from client-facing responses.

> **Important Security Notice**: While WEBINTAX employs enterprise-grade cryptographic controls, automated isolation, and rigorous auditing, no computer system or Internet platform is 100% immune to vulnerabilities. Security is an ongoing operational commitment.

---

## 2. Business Identity & Payment Processing Model

- **Business Identity**: WEBINTAX is strictly a **Tax Consultancy and Business Support Platform**. WEBINTAX is not a Chartered Accountant (CA) firm or Company Secretary (CS) firm. Independent professionals and consultants may be engaged or retained as required by law.
- **Manual Payment Policy**: WEBINTAX does **NOT** collect online payments, store credit cards, or process transactions via payment gateways (no Razorpay, Stripe, Paytm, or automatic checkouts). All fee settlements are arranged manually via official bank transfers (NEFT / RTGS / IMPS / Cheque / Direct UPI). Staff manually verify bank credits and record receipts with reference numbers (UTR).

---

## 3. Threat Model & Asset Protection

| Asset Category | Data Elements | Threat Scenarios | Defense Mechanism |
| :--- | :--- | :--- | :--- |
| **Client Identity** | PAN, Aadhaar, Name, Email, Phone | Identity theft, spoofing, enumeration | Input regex validation, Bcrypt/Argon2 auth hashing, Rate limiting |
| **Confidential Tax Records** | ITR-V, Form 3CD, Computation, Audit docs | Unauthorized docket access, cross-tenant leaks | Cloudflare R2 pre-signed URLs (5m TTL), PostgreSQL RLS by `client_id` |
| **Corporate Filings** | MoA, AoA, COI, Director KYC, DIN | Data leakage, corporate espionage | RLS isolation, Tenant authorization guards |
| **Billing & Settlements** | Invoices, Manual Payment Receipts, Bank UTRs | Financial tampering, IDOR invoice access | Server-side role & client matching, audit ledger |
| **Staff & Practice Data** | Internal notes, staff assignments, audit logs | Privilege escalation, employee snooping | Role-based permissions, search_path fixation, append-only logs |

---

## 4. Multi-Tenant Isolation & Authorization Architecture

### 4.1. Dual-Portal Separation
- **Public Website & Auth**: `/`, `/about`, `/services/*`, `/login`, `/register`, `/contact`
- **Client Portal**: `/client-portal/*` — restricted strictly to authenticated accounts with `CLIENT` role.
- **Staff / Admin Portal**: `/admin/*` — restricted strictly to `STAFF_ROLES` (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `STAFF`). Cross-portal navigation attempts automatically redirect to designated roots.

### 4.2. Server-Side Identity Resolution
APIs never trust role or client identifiers from request bodies or URL parameters:
- User identity is established exclusively via cryptographically signed HTTP-only session cookies managed by `@supabase/ssr`.
- Roles are queried server-side from the database using `getCurrentUserProfile()` and checked against statutory permissions.
- In `POST /api/documents/upload-url`, `POST /api/admin/staff`, and `GET /api/admin/audit-logs`, role spoofing is neutralized by enforcing server session roles.

### 4.3. Database Row Level Security (RLS)
Every sensitive table in PostgreSQL has RLS enabled:
- `clients`: Clients access only `profile_id = auth.uid()`; staff access assigned clients or practice-wide if authorized.
- `documents`: Clients can only access documents where `client_id = get_current_client_id()`.
- `invoices` & `payments`: Clients can view only invoices issued to their `client_id`.
- `audit_logs`: Immutable, append-only ledger. Super admins and admins have read-only access. Direct `UPDATE` and `DELETE` queries are prohibited.
- **Security Definer Hardening**: All security helper functions (`current_user_role()`, `is_super_admin()`, `get_current_client_id()`, etc.) have their `search_path` strictly pinned to `public, pg_temp` to prevent search-path hijacking attacks (OWASP A01 / CWE-426).

---

## 5. Storage Vault & Cloudflare R2 File Protection

All client tax dockets, financial statements, and KYC forms are stored in an encrypted Cloudflare R2 Object Storage vault (`webintax-documents-vault`):

1. **Zero Web-Server Storage**: Files never touch the Next.js web application disk or memory. Uploads and downloads occur directly between the authenticated browser and Cloudflare R2 via pre-signed URLs.
2. **Short-Lived Signed URLs**:
   - Pre-signed Upload PUT URLs expire in **15 minutes** (900 seconds).
   - Pre-signed View/Download GET URLs expire in **5 minutes** (300 seconds).
3. **Strict Executable & Script Blocking**:
   - Prohibited extensions: `.exe`, `.bat`, `.cmd`, `.sh`, `.bin`, `.msi`, `.vbs`, `.js`, `.scr`, `.pif`, `.app`, `.jar`, `.ps1`, `.py`, `.php`, `.asp`, `.dll`, `.so`, `.dylib`.
   - Double-extension detection: Filenames like `report.pdf.exe` or `tax.exe.pdf` are identified and rejected with HTTP 400.
   - Null-byte and path-traversal sanitization: Blocks `../`, `..\`, and `\0`.
4. **MIME-Type Whitelist & Extension Correlation**:
   - Allowed types: `application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (docx), `application/msword` (doc), `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (xlsx), `application/vnd.ms-excel` (xls), `text/csv`, `application/zip`.
   - MIME and extension must match (e.g. an executable renamed to `.pdf` is rejected).
5. **Storage Limits**:
   - Maximum single file size: **25 MB** (enforced in validator and pre-signed policy).
   - Practice-wide vault quota: **20 GB** (21,474,836,480 bytes). Upload requests that would exceed practice capacity are rejected with HTTP 413.

---

## 6. HTTP & Network Hardening

The Next.js edge middleware (`middleware.ts`) automatically injects enterprise security headers on all incoming requests:

- **Content-Security-Policy (CSP)**:
  `default-src 'self'; script-src 'self' 'unsafe-inline' (plus 'unsafe-eval' in dev for React sourcemap inspection); style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.r2.cloudflarestorage.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`
- **Strict-Transport-Security (HSTS)**: `max-age=31536000; includeSubDomains; preload`
- **X-Frame-Options**: `DENY` (clickjacking defense)
- **X-Content-Type-Options**: `nosniff` (MIME sniffing defense)
- **X-XSS-Protection**: `1; mode=block`
- **Referrer-Policy**: `strict-origin-when-cross-origin`
- **Permissions-Policy**: `camera=(), microphone=(), geolocation=()`
- **Restricted CORS**: API routes (`/api/*`) respond to preflight requests and restrict origin headers to authorized WEBINTAX domains and localhost environments.
- **Rate Limiting**:
  - `POST /api/auth/login`: 10 requests / minute / IP
  - `POST /api/auth/register`: 5 requests / minute / IP
  - `POST /api/auth/forgot-password`: 5 requests / minute / IP
  - `POST /api/leads`: 15 requests / minute / IP
  - `GET /api/search`: 30 requests / minute / IP

---

## 7. Secrets Management & Credential Hygiene

- **Repository Cleanliness**: The repository tracks **zero** secrets, private keys, `.env`, or `.pem` files.
- **Public vs. Private Variables**:
  - `NEXT_PUBLIC_*` variables contain only public resources (Supabase project URL and anon public key).
  - Privileged credentials (`SUPABASE_SERVICE_ROLE_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `SESSION_SECRET`) are server-only and throw immediate exceptions if accessed in client-side bundles.
- **Credential Rotation**: Production service keys are rotated every 90 days or immediately following any suspected team credential exposure.

---

## 8. Vulnerability Reporting & Incident Response

If you discover a potential security vulnerability in the WEBINTAX platform:

1. **Email**: Send detailed reproduction steps, HTTP requests, and proof of concept to **security@webintax.com**.
2. **Coordinated Disclosure**: Please allow our engineering team 48 hours to validate and respond before public disclosure.
3. **Scope**: In-scope items include multi-tenant data leakage, authentication bypass, SQL/NoSQL injection, unauthorized file access, and privilege escalation. Denial of Service (DoS/DDoS) and social engineering of staff are out of scope.
