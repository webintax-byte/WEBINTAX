# WEBINTAX — Digital Tax, CA & Corporate Compliance Platform

WEBINTAX is a Next.js platform designed for Chartered Accountants, corporate compliance advisors, and enterprise retainers in India. It unifies corporate advisory, statutory tax audits, MCA compliance, GST filings, Cloudflare R2 encrypted document storage, multi-tenant client portals, automated billing, and audit logs into a high-security ecosystem.

---

## 1. Architecture Overview

```
                          ┌───────────────────────────┐
                          │    End Users & Clients    │
                          └─────────────┬─────────────┘
                                        │ (HTTPS / DNS)
                                        ▼
                          ┌───────────────────────────┐
                          │   Cloudflare Edge (DNS)   │
                          │     https://webintax.com  │
                          └─────────────┬─────────────┘
                                        │
                                        ▼
   ┌────────────────────────────────────────────────────────────────────────┐
   │                       Vercel Production Deployment                     │
   │               Next.js 16 (App Router + React Server Actions)           │
   │                                                                        │
   │  ┌───────────────────────┐                  ┌──────────────────────┐  │
   │  │ Public Marketing &    │                  │  Client Portal &     │  │
   │  │ Statutory Catalogue   │                  │  Admin Control Suite │  │
   │  └───────────────────────┘                  └──────────────────────┘  │
   └────────────────────┬───────────────────────────────────┬───────────────┘
                        │                                   │
       (Postgres / Auth / RLS / Realtime)       (Pre-signed PUT / GET / Vault)
                        ▼                                   ▼
          ┌───────────────────────────┐       ┌───────────────────────────┐
          │     Supabase Cloud        │       │  Cloudflare R2 Storage    │
          │   PostgreSQL 15 Database  │       │  (Encrypted at Rest)      │
          │  Row Level Security (RLS) │       │  Private Bucket Vault     │
          │  Transactional Auth       │       │  Time-limited Signed URLs │
          └───────────────────────────┘       └───────────────────────────┘
```

---

## 2. Prerequisites & Local Setup

### System Requirements
- **Node.js**: `v20.x` or `v22.x` (LTS recommended)
- **Package Manager**: `npm` (v10+)
- **Git**: Installed and configured

### Initial Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/webintax.git
   cd webintax
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

---

## 3. Environment Variables Configuration

Create a local environment file `.env.local` by copying `.env.example`:
```bash
cp .env.example .env.local
```

### Production Environment Variables Reference

| Variable | Scope | Description | Example |
|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public / Browser | Canonical root domain | `https://webintax.com` |
| `NEXT_PUBLIC_APP_NAME` | Public / Browser | Application Brand Header | `WEBINTAX` |
| `NEXT_PUBLIC_SUPPORT_PHONE` | Public / Browser | Official Client Helpline | `+91 800-WEBINTAX` |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Public / Browser | Official Support Inbox | `advisory@webintax.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Browser | Supabase API endpoint URL | `https://xyzcompany.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public / Browser | Supabase anonymous public client key | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Only** | Supabase privileged admin service role key | `eyJhbGciOi...` |
| `R2_ACCOUNT_ID` | **Server Only** | Cloudflare account identifier | `8fa79...` |
| `R2_ACCESS_KEY_ID` | **Server Only** | Cloudflare R2 API token access ID | `e83f...` |
| `R2_SECRET_ACCESS_KEY` | **Server Only** | Cloudflare R2 API token secret key | `4b1c...` |
| `R2_BUCKET_NAME` | **Server Only** | Private Cloudflare R2 bucket name | `webintax-documents-vault` |
| `RESEND_API_KEY` | **Server Only** | Transactional email provider API key | `re_...` |
| `EMAIL_FROM` | **Server Only** | Transactional sender envelope address | `WEBINTAX <alerts@webintax.com>` |

> [!CAUTION]
> Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `R2_SECRET_ACCESS_KEY`, or `R2_ACCESS_KEY_ID` with `NEXT_PUBLIC_`. These keys must remain server-side.

---

## 4. Database Setup & Migrations

WEBINTAX utilizes Supabase PostgreSQL with strict Row Level Security (RLS) and database triggers.

### Running Migrations
All SQL schema files are located in `supabase/migrations/` in sequential order:

1. `20260915000001_init_extensions_and_enums.sql` — Extensions (`uuid-ossp`, `pgcrypto`) & PostgreSQL enums (`user_role_type`, `document_status`, `invoice_status`, `payment_method`, etc.)
2. `20260915000002_create_auth_and_user_tables.sql` — `roles`, `permissions`, and user `profiles`
3. `20260915000003_create_client_and_services_tables.sql` — `clients`, `services`, `service_categories`
4. `20260915000004_create_crm_and_work_tables.sql` — `leads`, `enquiries`, `lead_followups`, `service_requests`
5. `20260915000005_create_documents_and_billing_tables.sql` — `documents`, `storage_files`, `invoices`, `payments`
6. `20260915000006_create_appointments_notifications_website_system_tables.sql` — `appointments`, `notifications`, `audit_logs`
7. `20260915000007_create_indexes_and_triggers.sql` — Performance B-Tree indexes, updated_at timestamps
8. `20260915000008_create_rls_policies_and_security.sql` — Row Level Security (RLS) policies for multi-tenancy
9. `20260915000009_seed_initial_data.sql` — Roles (`SUPER_ADMIN`, `ADMIN`, `MANAGER`, `STAFF`, `CLIENT`) and base permissions

Apply migrations via the Supabase CLI:
```bash
npx supabase db push
```
Or execute the scripts directly in your Supabase SQL Editor.

### Verifying Row Level Security (RLS)
Ensure RLS is enabled on all tables by querying:
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```
All tables must have `rowsecurity = true`.

---

## 5. Cloudflare R2 Document Vault Setup

All client compliance files, incorporation deeds, tax returns, and audit papers are stored in private Cloudflare R2 object storage.

### 1. Create Private Bucket
1. Log in to the Cloudflare Dashboard -> **R2 Storage**.
2. Click **Create bucket**.
3. Name: `webintax-documents-vault`.
4. Leave Public Access **Disabled** (Private Bucket).

### 2. Configure CORS Policy
In your R2 Bucket settings -> **CORS Policy**, apply the following configuration:
```json
[
  {
    "AllowedOrigins": [
      "https://webintax.com",
      "https://www.webintax.com",
      "http://localhost:3000",
      "http://localhost:3002"
    ],
    "AllowedMethods": [
      "GET",
      "PUT",
      "HEAD"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

### 3. Generate R2 API Credentials
1. Go to **R2** -> **Manage R2 API Tokens**.
2. Click **Create API Token**.
3. Permissions: **Admin Read & Write** (or scoped to `webintax-documents-vault`).
4. Copy the generated:
   - Account ID (`R2_ACCOUNT_ID`)
   - Access Key ID (`R2_ACCESS_KEY_ID`)
   - Secret Access Key (`R2_SECRET_ACCESS_KEY`)
5. Save into your production environment variables (Vercel & `.env.local`).

### 4. Verify R2 Connection
Test the live R2 connection:
```bash
node scripts/test-r2.mjs
```

---

## 6. Development & Build Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts local Next.js development server on `http://localhost:3000` |
| `npm run build` | Builds optimized production bundle (`next build`) |
| `npm run start` | Runs production server locally after build |
| `npx tsc --noEmit` | Runs strict TypeScript type-checking |
| `node scripts/e2e-full-test.mjs` | Executes full 41-assertion End-to-End verification test suite |

---

## 7. Production Deployment (GitHub -> Vercel)

### Architecture
Deploying WEBINTAX follows standard CI/CD:
`git push origin main` -> Vercel Webhook -> Automatic Next.js Build -> Global Edge Deployment.

### Step-by-Step Vercel Setup
1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "chore: prepare WEBINTAX for production deployment"
   git branch -M main
   git remote add origin https://github.com/<your-org>/webintax.git
   git push -u origin main
   ```
2. **Import into Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new).
   - Select the `webintax` repository.
   - Framework Preset: **Next.js**.
   - Root Directory: `./`.
3. **Configure Environment Variables**:
   In the Vercel Project Settings -> **Environment Variables**, add:
   - `NEXT_PUBLIC_APP_URL`: `https://webintax.com`
   - `NEXT_PUBLIC_SUPABASE_URL`: (from Supabase Project Settings -> API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: (from Supabase Project Settings -> API)
   - `SUPABASE_SERVICE_ROLE_KEY`: (from Supabase Project Settings -> API)
   - `R2_ACCOUNT_ID`: (from Cloudflare R2)
   - `R2_ACCESS_KEY_ID`: (from Cloudflare R2)
   - `R2_SECRET_ACCESS_KEY`: (from Cloudflare R2)
   - `R2_BUCKET_NAME`: `webintax-documents-vault`
4. **Deploy**:
   - Click **Deploy**.
   - Vercel builds the 157 static and dynamic routes.

---

## 8. Domain Configuration (`webintax.com`)

1. In Vercel Project -> **Settings** -> **Domains**:
   - Add `webintax.com`
   - Add `www.webintax.com` (redirects to `webintax.com`)
2. In your DNS Provider (Cloudflare / Namecheap / GoDaddy):
   - Type `A`: `@` -> `76.76.21.21` (or CNAME `cname.vercel-dns.com`)
   - Type `CNAME`: `www` -> `cname.vercel-dns.com`
3. SSL certificates are provisioned automatically by Vercel / Cloudflare with zero downtime.

---

## 9. Admin & Role Setup

### Role Hierarchy

| Role | Access Level | Description |
|---|---|---|
| `SUPER_ADMIN` | Level 5 (Root) | Full database access, audit log viewing, staff role management |
| `ADMIN` | Level 4 | Client onboarding, invoicing, statutory assignments, documents |
| `MANAGER` | Level 3 | Team workload oversight, task delegation, CRM conversion |
| `STAFF` | Level 2 | Service request execution, filing reviews, client chats |
| `CLIENT` | Level 1 (Tenant) | Own documents, invoices, payment history, appointments |

### Creating the First Super Admin
To assign the `SUPER_ADMIN` role to your root administrator:
1. Register an account via `/auth/register` (e.g. `admin@webintax.com`).
2. Run this SQL query in your Supabase SQL Editor:
   ```sql
   UPDATE public.profiles
   SET role_id = (SELECT id FROM public.roles WHERE name = 'SUPER_ADMIN')
   WHERE email = 'admin@webintax.com';
   ```
3. Log in at `https://webintax.com/admin/login`. You will now have complete access to the Admin Command Center, Staff Management, Audit Trail, and Invoicing.

---

## 10. Troubleshooting & FAQ

### 1. `invalid input value for enum document_status`
- **Cause**: Using unofficial status strings.
- **Solution**: The database strictly supports `APPROVED`, `REJECTED`, `UPLOADED`, `NEEDS_CORRECTION`, and `UNDER_REVIEW`. The API router transparently maps `VERIFIED` -> `APPROVED` and `CORRECTION_REQUIRED` -> `NEEDS_CORRECTION`.

### 2. `Cross-Tenant Access 403 Forbidden`
- **Cause**: Tenant isolation guard detected a client attempting to access another organization's document or invoice.
- **Solution**: This is intended behavior. The platform asserts multi-tenant boundaries at the database and application layer. All violations are logged to `audit_logs`.

### 3. Supabase Email Rate Limit Exceeded during Signups
- **Cause**: Supabase free-tier SMTP enforces a 3-4 signup/hour burst limit.
- **Solution**: The registration route (`/api/auth/register`) automatically falls back to `admin.auth.admin.createUser({ email_confirm: true })` using the privileged service role key. For production, configure a custom SMTP provider (SendGrid / AWS SES / Resend) in Supabase Dashboard -> **Authentication** -> **SMTP Settings**.

### 4. Direct Upload Fails to R2
- **Cause**: CORS policy missing on Cloudflare R2 bucket.
- **Solution**: Verify the CORS configuration in section 5.2 includes your production domain.

---

## 11. Security Audit Verification

The platform has passed a comprehensive 41-assertion automated security and regression test suite:
- **Tenant Isolation**: Client A cannot access Client B's documents, invoices, services, tasks, appointments, or messages.
- **File Validation**: Executable binaries (`.exe`, `.bat`, `.sh`, `.cmd`, `.msi`) and compound extensions (`.pdf.exe`) are rejected at the edge.
- **Secrets Protection**: Zero secrets are exposed in client-side bundles.
- **Audit Logging**: Immutable logging for logins, logouts, role changes, and file downloads.
