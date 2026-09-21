-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION 09: SEED INITIAL DATA
-- ==============================================================================

-- 1. SEED ROLES
INSERT INTO public.roles (id, name, description)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'SUPER_ADMIN', 'Full unrestricted platform and infrastructure access'),
  ('a0000000-0000-0000-0000-000000000002', 'ADMIN', 'Full business management, billing, staff and client oversight'),
  ('a0000000-0000-0000-0000-000000000003', 'MANAGER', 'Team lead, CA/CS assignment manager, quality review'),
  ('a0000000-0000-0000-0000-000000000004', 'STAFF', 'Practicing CA, CS, Tax Associate, Relationship Manager'),
  ('a0000000-0000-0000-0000-000000000005', 'CLIENT', 'Business owner, director, or individual taxpayer')
ON CONFLICT (name) DO NOTHING;

-- 2. SEED PERMISSIONS
INSERT INTO public.permissions (id, code, name, description, module)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'clients.view_all', 'View All Clients', 'Permission to view all clients in the system', 'clients'),
  ('b0000000-0000-0000-0000-000000000002', 'clients.create', 'Create Client', 'Permission to register new client entities', 'clients'),
  ('b0000000-0000-0000-0000-000000000003', 'services.manage', 'Manage Services', 'Permission to edit service offerings and pricing', 'services'),
  ('b0000000-0000-0000-0000-000000000004', 'tasks.assign', 'Assign Tasks', 'Permission to assign tasks to CA and CS staff', 'tasks'),
  ('b0000000-0000-0000-0000-000000000005', 'documents.verify', 'Verify Documents', 'Permission to approve or reject compliance documents', 'documents'),
  ('b0000000-0000-0000-0000-000000000006', 'billing.create_invoice', 'Create Invoices', 'Permission to issue tax invoices and receipts', 'billing'),
  ('b0000000-0000-0000-0000-000000000007', 'billing.record_payment', 'Record Payments', 'Permission to record client payments', 'billing'),
  ('b0000000-0000-0000-0000-000000000008', 'crm.view_leads', 'View CRM Leads', 'Permission to access CRM pipeline and leads', 'crm'),
  ('b0000000-0000-0000-0000-000000000009', 'audit.view', 'View Audit Logs', 'Permission to inspect security audit logs', 'audit')
ON CONFLICT (code) DO NOTHING;

-- Map permissions to SUPER_ADMIN & ADMIN
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 'a0000000-0000-0000-0000-000000000001'::uuid, id FROM public.permissions
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 'a0000000-0000-0000-0000-000000000002'::uuid, id FROM public.permissions
WHERE code != 'audit.view'
ON CONFLICT DO NOTHING;

-- 3. SEED SERVICE CATEGORIES
INSERT INTO public.service_categories (id, name, slug, description, icon, display_order)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Business Setup', 'business_registration', 'Private Limited, LLP, OPC, and Startup India incorporations', 'Building2', 1),
  ('c0000000-0000-0000-0000-000000000002', 'Tax & GST', 'tax_and_gst', 'GST Registration, Monthly Filings, ITR and Tax Audits', 'Receipt', 2),
  ('c0000000-0000-0000-0000-000000000003', 'Corporate Compliance', 'corporate_mca', 'MCA Annual RoC Filings, Director KYC and Due Diligence', 'Briefcase', 3),
  ('c0000000-0000-0000-0000-000000000004', 'Trademark & IP', 'trademark_and_ip', 'Form TM-A Registration, Objections, Copyright and Patents', 'ShieldCheck', 4),
  ('c0000000-0000-0000-0000-000000000005', 'Virtual CFO & Accounting', 'accounting_and_cfo', 'Cloud Bookkeeping, MIS Dashboards, Payroll and CFO Advisory', 'TrendingUp', 5),
  ('c0000000-0000-0000-0000-000000000006', 'Licenses & MSME', 'licenses_and_certifications', 'Udyam MSME, FSSAI Food License, IEC and ISO Certifications', 'Award', 6)
ON CONFLICT (slug) DO NOTHING;

-- 4. SEED CORE SERVICES
INSERT INTO public.services (
  id, category_id, name, slug, short_description, full_description, base_price, govt_fee, turnaround_days, deliverables
)
VALUES
  (
    'd0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'Private Limited Company Registration',
    'private-limited-company-registration',
    'Incorporate with SPICe+ MCA approval, PAN, TAN, MOA, AOA, and 2 Director DINs.',
    'A Private Limited Company is the most recognized corporate legal structure in India, offering limited liability protection and high investor credibility.',
    6999.00,
    1500.00,
    7,
    '["2 Class-3 DSCs", "RUN Name Reservation", "MoA and AoA Drafting", "Certificate of Incorporation with CIN", "Corporate PAN and TAN", "Zero Balance Corporate Bank Account Setup"]'::jsonb
  ),
  (
    'd0000000-0000-0000-0000-000000000002',
    'c0000000-0000-0000-0000-000000000002',
    'GST Registration Online',
    'gst-registration-online',
    'Obtain your 15-digit GSTIN with Aadhaar authentication and accurate HSN/SAC code mapping.',
    'Mandatory for businesses exceeding statutory turnover thresholds or conducting interstate trade.',
    1499.00,
    0.00,
    4,
    '["HSN/SAC Mapping", "Form GST REG-01 Submission", "Aadhaar e-KYC Verification", "ARN Tracking", "Official GST Certificate (REG-06)"]'::jsonb
  ),
  (
    'd0000000-0000-0000-0000-000000000003',
    'c0000000-0000-0000-0000-000000000002',
    'Income Tax Return (ITR) Filing',
    'income-tax-return-filing',
    'CA-assisted ITR-1 to ITR-7 filing for salaried individuals, freelancers, and capital gains.',
    'Maximizes legitimate deductions under Old vs New Tax Regimes with full AIS/26AS cross-verification.',
    999.00,
    0.00,
    2,
    '["Form 16 / AIS Reconciliation", "Dual Regime Comparison", "Tax Computation Sheet", "ITD E-filing", "ITR-V Acknowledgment"]'::jsonb
  ),
  (
    'd0000000-0000-0000-0000-000000000004',
    'c0000000-0000-0000-0000-000000000004',
    'Trademark Registration Online',
    'trademark-registration-online',
    'Secure exclusive brand name and logo protection across 45 classes with immediate ™ rights.',
    'Conducts thorough search on IP India registry and files Form TM-A with attorney verification.',
    2499.00,
    4500.00,
    1,
    '["Class Search Report", "Form TM-A Drafting", "IP India E-filing", "Immediate ™ Symbol Legal Use", "Application Number Generation"]'::jsonb
  ),
  (
    'd0000000-0000-0000-0000-000000000005',
    'c0000000-0000-0000-0000-000000000003',
    'MCA Annual RoC Compliance',
    'mca-annual-compliance-roc',
    'Mandatory filing of Form AOC-4 and MGT-7 with Ministry of Corporate Affairs to avoid ₹100/day fines.',
    'Comprehensive annual secretarial filing including Director DIR-3 KYC and board meeting resolutions.',
    7999.00,
    800.00,
    7,
    '["Form AOC-4 Financials Filing", "Form MGT-7 Annual Return", "DIR-3 KYC for 2 Directors", "Board Resolutions Drafting", "RoC Challan Receipts"]'::jsonb
  ),
  (
    'd0000000-0000-0000-0000-000000000006',
    'c0000000-0000-0000-0000-000000000006',
    'Udyam MSME Registration',
    'msme-udyam-registration',
    'Government of India MSME Certificate for collateral-free bank loans and 45-day payment protection.',
    'Official recognition unlocking Section 43B(h) buyer payment protection and 50% patent/trademark subsidies.',
    999.00,
    0.00,
    1,
    '["NIC Code Classification", "Udyam Portal Submission", "QR-Coded Certificate", "Section 43B(h) Protection Advisory"]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. SEED EXPENSE CATEGORIES
INSERT INTO public.expense_categories (name, description)
VALUES
  ('Government Statutory Fees', 'MCA challans, GST registration fees, Trademark official fees'),
  ('Digital Signatures & Tokens', 'Class-3 DSC issuance, USB crypto tokens'),
  ('Software Subscriptions', 'Zoho Books, Tally, ClearTax, GST portal utilities'),
  ('Legal & Secretarial Drafting', 'Stamp duty, notary, legal stamping'),
  ('Travel & Conveyance', 'Client visits, departmental hearings')
ON CONFLICT (name) DO NOTHING;

-- 6. SEED SITE SETTINGS
INSERT INTO public.site_settings (key, value, description)
VALUES
  ('platform_info', '{"name": "WEBINTAX", "tagline": "SIMPLIFYING TAXES, MAXIMIZING SAVINGS", "support_phone": "+91 800-WEBINTAX", "support_email": "advisory@webintax.com"}'::jsonb, 'Platform identity and contact details'),
  ('tax_defaults', '{"standard_gst_rate": 18, "sac_code": "998231", "cgst_rate": 9, "sgst_rate": 9, "igst_rate": 18}'::jsonb, 'Standard GST configuration for professional services'),
  ('storage_config', '{"provider": "cloudflare_r2", "bucket": "webintax-documents-vault", "region": "auto", "encryption": "AES-256"}'::jsonb, 'Cloudflare R2 vault settings')
ON CONFLICT (key) DO NOTHING;

-- 7. SEED INITIAL ANNOUNCEMENTS
INSERT INTO public.announcements (title, content, link_url, badge_text, is_active)
VALUES
  (
    'Advance Tax Q4 & GST Due Date Alert',
    'Advance Tax installment and monthly GSTR-1/3B filing windows are now open. Avoid statutory penalties by filing early.',
    '/services#tax_and_gst',
    'DUE DATE ALERT',
    true
  )
ON CONFLICT DO NOTHING;
