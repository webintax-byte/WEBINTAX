-- ==============================================================================
-- WEBINTAX COMPLETE SUPABASE / POSTGRESQL DATABASE ARCHITECTURE
-- Platform: WEBINTAX — Tax, Accounting, GST, Business Registration & Compliance
-- Tagline: "SIMPLIFYING TAXES, MAXIMIZING SAVINGS"
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTENSIONS & ENUMS
-- ------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User Role Types
DO $$ BEGIN
  CREATE TYPE user_role_type AS ENUM (
    'SUPER_ADMIN',
    'ADMIN',
    'MANAGER',
    'STAFF',
    'CLIENT'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Service Status Lifecycle
DO $$ BEGIN
  CREATE TYPE service_status AS ENUM (
    'NEW',
    'CONTACTED',
    'DOCUMENTS_PENDING',
    'DOCUMENTS_RECEIVED',
    'IN_PROGRESS',
    'WAITING_FOR_CLIENT',
    'COMPLETED',
    'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Work Management Task Status & Priority
DO $$ BEGIN
  CREATE TYPE task_status AS ENUM (
    'TODO',
    'IN_PROGRESS',
    'WAITING',
    'COMPLETED',
    'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE task_priority AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Document Lifecycle Status
DO $$ BEGIN
  CREATE TYPE document_status AS ENUM (
    'UPLOADED',
    'UNDER_REVIEW',
    'APPROVED',
    'REJECTED',
    'NEEDS_CORRECTION'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Invoicing & Billing Status
DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM (
    'UNPAID',
    'PARTIAL',
    'PAID',
    'OVERDUE',
    'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CRM Lead Status Lifecycle
DO $$ BEGIN
  CREATE TYPE lead_status AS ENUM (
    'NEW',
    'CONTACTED',
    'QUALIFIED',
    'PROPOSAL_SENT',
    'FOLLOW_UP',
    'CONVERTED',
    'LOST'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Supporting Business Enums
DO $$ BEGIN
  CREATE TYPE lead_source AS ENUM (
    'WEBSITE',
    'HERO_FORM',
    'CALCULATOR',
    'REFERRAL',
    'WHATSAPP',
    'HOTLINE',
    'DIRECT'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM (
    'PENDING',
    'COMPLETED',
    'FAILED',
    'REFUNDED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM (
    'BANK_TRANSFER',
    'UPI',
    'CREDIT_CARD',
    'NET_BANKING',
    'RAZORPAY',
    'CASH'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE appointment_status AS ENUM (
    'SCHEDULED',
    'CONFIRMED',
    'IN_PROGRESS',
    'COMPLETED',
    'RESCHEDULED',
    'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE notification_channel AS ENUM (
    'IN_APP',
    'EMAIL',
    'SMS',
    'WHATSAPP'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ------------------------------------------------------------------------------
-- 2. AUTH & USER TABLES
-- ------------------------------------------------------------------------------
-- ROLES
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name user_role_type NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PERMISSIONS
CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  module VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ROLE_PERMISSIONS
CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (role_id, permission_id)
);

-- USER PROFILES (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  avatar_url TEXT,
  designation VARCHAR(100),
  pan_number VARCHAR(10),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 3. CLIENT MANAGEMENT & SERVICES
-- ------------------------------------------------------------------------------
-- CLIENTS
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  legal_name VARCHAR(255) NOT NULL,
  trade_name VARCHAR(255),
  constitution VARCHAR(100) NOT NULL DEFAULT 'Private Limited Company',
  pan VARCHAR(10),
  gstin VARCHAR(15),
  cin VARCHAR(21),
  registered_address TEXT,
  billing_address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  industry VARCHAR(100),
  primary_contact_name VARCHAR(255) NOT NULL,
  primary_contact_email VARCHAR(255) NOT NULL,
  primary_contact_phone VARCHAR(20) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
  assigned_manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_pan_format CHECK (pan IS NULL OR LENGTH(pan) = 10),
  CONSTRAINT chk_gstin_format CHECK (gstin IS NULL OR LENGTH(gstin) = 15)
);

-- CLIENT_NOTES (STRICT: Internal notes must NEVER be visible to clients)
CREATE TABLE IF NOT EXISTS public.client_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title VARCHAR(255),
  content TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CLIENT_MESSAGES
CREATE TABLE IF NOT EXISTS public.client_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SERVICE_CATEGORIES
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SERVICES
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.service_categories(id) ON DELETE RESTRICT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  full_description TEXT,
  base_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  govt_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  turnaround_days INT NOT NULL DEFAULT 7,
  deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SERVICE_REQUESTS
CREATE TABLE IF NOT EXISTS public.service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  status service_status NOT NULL DEFAULT 'NEW',
  priority task_priority NOT NULL DEFAULT 'MEDIUM',
  total_amount NUMERIC(12, 2) NOT NULL,
  notes TEXT,
  govt_acknowledgment_number VARCHAR(100),
  start_date DATE,
  target_completion_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SERVICE_REQUEST_STATUS_HISTORY
CREATE TABLE IF NOT EXISTS public.service_request_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  from_status service_status,
  to_status service_status NOT NULL,
  changed_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SERVICE_DEADLINES
CREATE TABLE IF NOT EXISTS public.service_deadlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  deadline_date DATE NOT NULL,
  statutory_due_date DATE,
  reminder_date DATE,
  is_statutory BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- STAFF_ASSIGNMENTS
CREATE TABLE IF NOT EXISTS public.staff_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_assigned VARCHAR(50) NOT NULL DEFAULT 'ASSOCIATE',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  UNIQUE(service_request_id, staff_id, role_assigned)
);

-- ------------------------------------------------------------------------------
-- 4. CRM & WORK MANAGEMENT
-- ------------------------------------------------------------------------------
-- LEADS
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  city VARCHAR(100),
  state VARCHAR(100),
  service_interested_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_text VARCHAR(255),
  source lead_source NOT NULL DEFAULT 'WEBSITE',
  status lead_status NOT NULL DEFAULT 'NEW',
  estimated_value NUMERIC(12, 2),
  assigned_to_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  converted_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(255),
  message TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'NEW',
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  assigned_to_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- LEAD_FOLLOWUPS
CREATE TABLE IF NOT EXISTS public.lead_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  followup_type VARCHAR(50) NOT NULL DEFAULT 'CALL',
  scheduled_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  outcome TEXT,
  notes TEXT,
  created_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- FOLLOW_UPS
CREATE TABLE IF NOT EXISTS public.follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  assigned_to_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_date TIMESTAMPTZ NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TASKS
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  status task_status NOT NULL DEFAULT 'TODO',
  priority task_priority NOT NULL DEFAULT 'MEDIUM',
  due_date DATE,
  estimated_hours NUMERIC(6, 2),
  actual_hours NUMERIC(6, 2),
  created_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TASK_ASSIGNMENTS
CREATE TABLE IF NOT EXISTS public.task_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  UNIQUE(task_id, staff_id)
);

-- TASK_COMMENTS (Internal comments hidden from clients)
CREATE TABLE IF NOT EXISTS public.task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  comment TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 5. DOCUMENTS & BILLING
-- ------------------------------------------------------------------------------
-- DOCUMENTS (Metadata only - binaries stored exclusively in Cloudflare R2)
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status document_status NOT NULL DEFAULT 'UPLOADED',
  rejection_reason TEXT,
  verified_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  expiry_date DATE,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- STORAGE_FILES (Cloudflare R2 metadata)
CREATE TABLE IF NOT EXISTS public.storage_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  storage_provider VARCHAR(50) NOT NULL DEFAULT 'cloudflare_r2',
  bucket_name VARCHAR(150) NOT NULL DEFAULT 'webintax-documents-vault',
  storage_key VARCHAR(500) NOT NULL UNIQUE,
  file_name VARCHAR(255) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  mime_type VARCHAR(150) NOT NULL,
  checksum_sha256 VARCHAR(64),
  is_encrypted BOOLEAN NOT NULL DEFAULT true,
  uploaded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- DOCUMENT_REQUESTS
CREATE TABLE IF NOT EXISTS public.document_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  document_title VARCHAR(255) NOT NULL,
  description TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT true,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  requested_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- DOCUMENT_AUDIT_LOGS
CREATE TABLE IF NOT EXISTS public.document_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- INVOICES
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  taxable_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  igst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_tax NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  balance_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status invoice_status NOT NULL DEFAULT 'UNPAID',
  notes TEXT,
  terms TEXT,
  pdf_storage_key VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- INVOICE_ITEMS
CREATE TABLE IF NOT EXISTS public.invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  sac_hsn_code VARCHAR(20) NOT NULL DEFAULT '998231',
  quantity INT NOT NULL DEFAULT 1,
  unit_price NUMERIC(12, 2) NOT NULL,
  discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  taxable_amount NUMERIC(12, 2) NOT NULL,
  cgst_rate NUMERIC(5, 2) NOT NULL DEFAULT 9.00,
  sgst_rate NUMERIC(5, 2) NOT NULL DEFAULT 9.00,
  igst_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  cgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  sgst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  igst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL
);

-- PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE RESTRICT,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  payment_number VARCHAR(50) NOT NULL UNIQUE,
  amount NUMERIC(12, 2) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method payment_method NOT NULL DEFAULT 'BANK_TRANSFER',
  transaction_ref VARCHAR(100),
  gateway_response JSONB NOT NULL DEFAULT '{}'::jsonb,
  status payment_status NOT NULL DEFAULT 'COMPLETED',
  notes TEXT,
  recorded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- EXPENSE_CATEGORIES
CREATE TABLE IF NOT EXISTS public.expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- EXPENSES
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.expense_categories(id) ON DELETE RESTRICT,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  paid_to VARCHAR(255),
  payment_method payment_method NOT NULL DEFAULT 'BANK_TRANSFER',
  receipt_storage_key VARCHAR(500),
  is_reimbursable BOOLEAN NOT NULL DEFAULT false,
  billable_to_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  recorded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 6. APPOINTMENTS, NOTIFICATIONS, WEBSITE & SYSTEM
-- ------------------------------------------------------------------------------
-- APPOINTMENTS
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  consultation_type VARCHAR(100) NOT NULL,
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  status appointment_status NOT NULL DEFAULT 'SCHEDULED',
  meeting_link TEXT,
  client_notes TEXT,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  channel notification_channel NOT NULL DEFAULT 'IN_APP',
  type VARCHAR(100) NOT NULL,
  action_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- NOTIFICATION_PREFERENCES
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  email_enabled BOOLEAN NOT NULL DEFAULT true,
  sms_enabled BOOLEAN NOT NULL DEFAULT true,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT true,
  in_app_enabled BOOLEAN NOT NULL DEFAULT true,
  compliance_reminders BOOLEAN NOT NULL DEFAULT true,
  task_updates BOOLEAN NOT NULL DEFAULT true,
  invoice_alerts BOOLEAN NOT NULL DEFAULT true,
  marketing BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TEAM_MEMBERS
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  designation VARCHAR(150) NOT NULL,
  qualifications VARCHAR(150),
  bio TEXT,
  photo_url TEXT,
  role_type VARCHAR(50) NOT NULL DEFAULT 'PARTNER_CA',
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- BLOG_CATEGORIES
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- BLOG_POSTS
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  category_id UUID REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
  published_at TIMESTAMPTZ,
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- FAQS
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(100) NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name VARCHAR(150) NOT NULL,
  client_designation VARCHAR(150),
  company_name VARCHAR(150),
  avatar_url TEXT,
  service_availed VARCHAR(150),
  quote TEXT NOT NULL,
  rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  link_url TEXT,
  badge_text VARCHAR(50) DEFAULT 'ALERT',
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CONTACT_MESSAGES
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  city VARCHAR(100),
  subject VARCHAR(255),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  responded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AUDIT_LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  entity_name VARCHAR(100) NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ACTIVITY_LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  activity_type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SITE_SETTINGS
CREATE TABLE IF NOT EXISTS public.site_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 7. TRIGGERS & PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles',
    'clients',
    'client_notes',
    'services',
    'service_requests',
    'leads',
    'enquiries',
    'tasks',
    'task_comments',
    'documents',
    'document_requests',
    'invoices',
    'expenses',
    'appointments',
    'notification_preferences',
    'blog_posts',
    'faqs',
    'site_settings'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS trg_set_updated_at_%1$s ON public.%1$s;
      CREATE TRIGGER trg_set_updated_at_%1$s
      BEFORE UPDATE ON public.%1$s
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
    ', t);
  END LOOP;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role_id ON public.profiles(role_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);

CREATE INDEX IF NOT EXISTS idx_clients_profile_id ON public.clients(profile_id);
CREATE INDEX IF NOT EXISTS idx_clients_pan ON public.clients(pan);
CREATE INDEX IF NOT EXISTS idx_clients_gstin ON public.clients(gstin);
CREATE INDEX IF NOT EXISTS idx_clients_assigned_manager ON public.clients(assigned_manager_id);
CREATE INDEX IF NOT EXISTS idx_clients_status ON public.clients(status);

CREATE INDEX IF NOT EXISTS idx_client_notes_client_id ON public.client_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_client_notes_is_internal ON public.client_notes(is_internal);
CREATE INDEX IF NOT EXISTS idx_client_messages_client_id ON public.client_messages(client_id);
CREATE INDEX IF NOT EXISTS idx_client_messages_sender ON public.client_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_client_messages_recipient ON public.client_messages(recipient_id);

CREATE INDEX IF NOT EXISTS idx_services_category_id ON public.services(category_id);
CREATE INDEX IF NOT EXISTS idx_services_slug ON public.services(slug);
CREATE INDEX IF NOT EXISTS idx_services_is_active ON public.services(is_active);

CREATE INDEX IF NOT EXISTS idx_service_requests_client_id ON public.service_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_service_id ON public.service_requests(service_id);
CREATE INDEX IF NOT EXISTS idx_service_requests_status ON public.service_requests(status);
CREATE INDEX IF NOT EXISTS idx_service_requests_req_num ON public.service_requests(request_number);

CREATE INDEX IF NOT EXISTS idx_service_status_history_req ON public.service_request_status_history(service_request_id);
CREATE INDEX IF NOT EXISTS idx_service_deadlines_req ON public.service_deadlines(service_request_id);
CREATE INDEX IF NOT EXISTS idx_service_deadlines_date ON public.service_deadlines(deadline_date);
CREATE INDEX IF NOT EXISTS idx_staff_assignments_req ON public.staff_assignments(service_request_id);
CREATE INDEX IF NOT EXISTS idx_staff_assignments_staff ON public.staff_assignments(staff_id);

CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON public.leads(assigned_to_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);
CREATE INDEX IF NOT EXISTS idx_lead_followups_lead ON public.lead_followups(lead_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_entity ON public.follow_ups(entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_tasks_client_id ON public.tasks(client_id);
CREATE INDEX IF NOT EXISTS idx_tasks_service_request ON public.tasks(service_request_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON public.tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_task_assignments_task ON public.task_assignments(task_id);
CREATE INDEX IF NOT EXISTS idx_task_assignments_staff ON public.task_assignments(staff_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_task ON public.task_comments(task_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_internal ON public.task_comments(is_internal);

CREATE INDEX IF NOT EXISTS idx_documents_client_id ON public.documents(client_id);
CREATE INDEX IF NOT EXISTS idx_documents_service_req ON public.documents(service_request_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON public.documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(category);
CREATE INDEX IF NOT EXISTS idx_storage_files_doc ON public.storage_files(document_id);
CREATE INDEX IF NOT EXISTS idx_storage_files_key ON public.storage_files(storage_key);
CREATE INDEX IF NOT EXISTS idx_document_requests_client ON public.document_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_document_audit_doc ON public.document_audit_logs(document_id);

CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON public.invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_service_req ON public.invoices(service_request_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON public.invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON public.invoices(due_date);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_client ON public.payments(client_id);
CREATE INDEX IF NOT EXISTS idx_expenses_service_req ON public.expenses(service_request_id);

CREATE INDEX IF NOT EXISTS idx_appointments_client ON public.appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_staff ON public.appointments(staff_id);
CREATE INDEX IF NOT EXISTS idx_appointments_start ON public.appointments(scheduled_start);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON public.blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_name, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- ------------------------------------------------------------------------------
-- 8. SECURITY FUNCTIONS & ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role_type AS $$
DECLARE
  v_role user_role_type;
BEGIN
  SELECT r.name INTO v_role
  FROM public.profiles p
  JOIN public.roles r ON p.role_id = r.id
  WHERE p.id = auth.uid();
  
  RETURN v_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() = 'SUPER_ADMIN');
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin_or_manager()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER'));
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF'));
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_client()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() = 'CLIENT');
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_current_client_id()
RETURNS UUID AS $$
DECLARE
  v_client_id UUID;
BEGIN
  SELECT id INTO v_client_id
  FROM public.clients
  WHERE profile_id = auth.uid()
  LIMIT 1;

  RETURN v_client_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_assigned_to_service_request(p_request_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF public.is_admin_or_manager() THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.staff_assignments
    WHERE service_request_id = p_request_id AND staff_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_assigned_to_client(p_client_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF public.is_admin_or_manager() THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = p_client_id AND c.assigned_manager_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.service_requests sr
    JOIN public.staff_assignments sa ON sr.id = sa.service_request_id
    WHERE sr.client_id = p_client_id AND sa.staff_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_request_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles
CREATE POLICY "Super Admins have full access to profiles"
  ON public.profiles FOR ALL USING (public.is_super_admin());
CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT USING (public.is_staff());
CREATE POLICY "Users can view and update their own profile"
  ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (id = auth.uid());

-- Roles & Permissions
CREATE POLICY "Roles are readable by authenticated users"
  ON public.roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Super Admins can manage roles"
  ON public.roles FOR ALL USING (public.is_super_admin());
CREATE POLICY "Permissions are readable by staff"
  ON public.permissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Role permissions are readable by staff"
  ON public.role_permissions FOR SELECT USING (public.is_staff());

-- Clients
CREATE POLICY "Admins and Managers have full access to clients"
  ON public.clients FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view clients assigned to them"
  ON public.clients FOR SELECT USING (public.is_assigned_to_client(id));
CREATE POLICY "Clients can view their own client profile"
  ON public.clients FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "Clients can update their own contact details"
  ON public.clients FOR UPDATE USING (profile_id = auth.uid());

-- Client Notes (Strict: Internal notes must NEVER be visible to clients)
CREATE POLICY "Admins and Managers have full access to client notes"
  ON public.client_notes FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view notes for assigned clients"
  ON public.client_notes FOR SELECT USING (public.is_assigned_to_client(client_id));
CREATE POLICY "Staff can create notes for assigned clients"
  ON public.client_notes FOR INSERT WITH CHECK (public.is_assigned_to_client(client_id));
CREATE POLICY "Clients can view non-internal notes only"
  ON public.client_notes FOR SELECT USING (
    NOT is_internal AND client_id = public.get_current_client_id()
  );

-- Client Messages
CREATE POLICY "Admins and Managers can manage all messages"
  ON public.client_messages FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view and send messages for assigned clients"
  ON public.client_messages FOR ALL USING (public.is_assigned_to_client(client_id));
CREATE POLICY "Clients can view their own messages"
  ON public.client_messages FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Clients can send messages"
  ON public.client_messages FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

-- Service Requests
CREATE POLICY "Admins and Managers have full access to service requests"
  ON public.service_requests FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view and update assigned service requests"
  ON public.service_requests FOR SELECT USING (public.is_assigned_to_service_request(id));
CREATE POLICY "Staff can update assigned service requests"
  ON public.service_requests FOR UPDATE USING (public.is_assigned_to_service_request(id));
CREATE POLICY "Clients can view their own service requests"
  ON public.service_requests FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Clients can create service requests"
  ON public.service_requests FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

-- Service Request Status History & Deadlines
CREATE POLICY "Staff can view status history"
  ON public.service_request_status_history FOR SELECT USING (public.is_staff());
CREATE POLICY "Clients can view status history for their requests"
  ON public.service_request_status_history FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_id AND sr.client_id = public.get_current_client_id()
    )
  );
CREATE POLICY "Staff can manage service deadlines"
  ON public.service_deadlines FOR ALL USING (public.is_staff());
CREATE POLICY "Clients can view deadlines for their requests"
  ON public.service_deadlines FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_id AND sr.client_id = public.get_current_client_id()
    )
  );

-- Staff Assignments
CREATE POLICY "Staff can view assignments"
  ON public.staff_assignments FOR SELECT USING (public.is_staff());
CREATE POLICY "Admins and Managers can manage staff assignments"
  ON public.staff_assignments FOR ALL USING (public.is_admin_or_manager());

-- CRM Leads & Enquiries
CREATE POLICY "Staff have full access to CRM leads"
  ON public.leads FOR ALL USING (public.is_staff());
CREATE POLICY "Staff have full access to enquiries"
  ON public.enquiries FOR ALL USING (public.is_staff());
CREATE POLICY "Staff have full access to lead followups"
  ON public.lead_followups FOR ALL USING (public.is_staff());
CREATE POLICY "Staff have full access to follow_ups"
  ON public.follow_ups FOR ALL USING (public.is_staff());

-- Tasks
CREATE POLICY "Admins and Managers have full access to tasks"
  ON public.tasks FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view and update assigned tasks"
  ON public.tasks FOR SELECT USING (
    public.is_admin_or_manager() OR EXISTS (
      SELECT 1 FROM public.task_assignments ta
      WHERE ta.task_id = id AND ta.staff_id = auth.uid()
    )
  );
CREATE POLICY "Staff can update assigned tasks"
  ON public.tasks FOR UPDATE USING (
    public.is_admin_or_manager() OR EXISTS (
      SELECT 1 FROM public.task_assignments ta
      WHERE ta.task_id = id AND ta.staff_id = auth.uid()
    )
  );
CREATE POLICY "Clients can view tasks for their service requests"
  ON public.tasks FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Staff can manage task assignments"
  ON public.task_assignments FOR ALL USING (public.is_staff());

-- Task Comments
CREATE POLICY "Staff can view all task comments"
  ON public.task_comments FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff can insert task comments"
  ON public.task_comments FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Clients can view only non-internal comments for own tasks"
  ON public.task_comments FOR SELECT USING (
    NOT is_internal AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.client_id = public.get_current_client_id()
    )
  );
CREATE POLICY "Clients can insert non-internal comments for own tasks"
  ON public.task_comments FOR INSERT WITH CHECK (
    NOT is_internal AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND t.client_id = public.get_current_client_id()
    )
  );

-- Documents & Storage Files
CREATE POLICY "Admins and Managers have full access to documents"
  ON public.documents FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view and verify documents for assigned clients"
  ON public.documents FOR SELECT USING (public.is_assigned_to_client(client_id));
CREATE POLICY "Staff can update verification status of documents"
  ON public.documents FOR UPDATE USING (public.is_assigned_to_client(client_id));
CREATE POLICY "Clients can view their own documents"
  ON public.documents FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Clients can upload documents for themselves"
  ON public.documents FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

CREATE POLICY "Staff can view storage files"
  ON public.storage_files FOR SELECT USING (public.is_staff());
CREATE POLICY "Clients can view storage metadata of their own documents"
  ON public.storage_files FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.documents d
      WHERE d.id = document_id AND d.client_id = public.get_current_client_id()
    )
  );

CREATE POLICY "Staff can manage document requests"
  ON public.document_requests FOR ALL USING (public.is_staff());
CREATE POLICY "Clients can view document requests for themselves"
  ON public.document_requests FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Only Super Admins can view document audit logs"
  ON public.document_audit_logs FOR SELECT USING (public.is_super_admin());

-- Invoices & Billing
CREATE POLICY "Admins and Managers have full access to invoices"
  ON public.invoices FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view invoices for assigned clients"
  ON public.invoices FOR SELECT USING (public.is_assigned_to_client(client_id));
CREATE POLICY "Clients can view their own invoices"
  ON public.invoices FOR SELECT USING (client_id = public.get_current_client_id());

CREATE POLICY "Invoice items are visible according to invoice policy"
  ON public.invoice_items FOR SELECT USING (
    public.is_staff() OR EXISTS (
      SELECT 1 FROM public.invoices inv
      WHERE inv.id = invoice_id AND inv.client_id = public.get_current_client_id()
    )
  );
CREATE POLICY "Admins can manage invoice items"
  ON public.invoice_items FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Admins can manage payments"
  ON public.payments FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Clients can view their own payments"
  ON public.payments FOR SELECT USING (client_id = public.get_current_client_id());

-- Expenses
CREATE POLICY "Staff can view expenses"
  ON public.expenses FOR SELECT USING (public.is_staff());
CREATE POLICY "Admins and Managers can manage expenses"
  ON public.expenses FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Expense categories are viewable by staff"
  ON public.expense_categories FOR SELECT USING (public.is_staff());

-- Appointments
CREATE POLICY "Admins and Managers have full access to appointments"
  ON public.appointments FOR ALL USING (public.is_admin_or_manager());
CREATE POLICY "Staff can view and manage assigned appointments"
  ON public.appointments FOR ALL USING (staff_id = auth.uid());
CREATE POLICY "Clients can view their own appointments"
  ON public.appointments FOR SELECT USING (client_id = public.get_current_client_id());
CREATE POLICY "Clients can schedule appointments for themselves"
  ON public.appointments FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

-- Notifications & Preferences
CREATE POLICY "Users can manage their own notifications"
  ON public.notifications FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users can manage their own notification preferences"
  ON public.notification_preferences FOR ALL USING (user_id = auth.uid());

-- Website Tables
CREATE POLICY "Service categories are viewable by everyone"
  ON public.service_categories FOR SELECT USING (true);
CREATE POLICY "Admins can manage service categories"
  ON public.service_categories FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Services are viewable by everyone"
  ON public.services FOR SELECT USING (is_active OR public.is_staff());
CREATE POLICY "Admins can manage services"
  ON public.services FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Team members are viewable by everyone"
  ON public.team_members FOR SELECT USING (is_active OR public.is_staff());
CREATE POLICY "Admins can manage team members"
  ON public.team_members FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Blog categories are viewable by everyone"
  ON public.blog_categories FOR SELECT USING (true);
CREATE POLICY "Published blog posts are viewable by everyone"
  ON public.blog_posts FOR SELECT USING (status = 'PUBLISHED' OR public.is_staff());
CREATE POLICY "Staff can manage blog posts"
  ON public.blog_posts FOR ALL USING (public.is_staff());

CREATE POLICY "FAQs are viewable by everyone"
  ON public.faqs FOR SELECT USING (is_active OR public.is_staff());
CREATE POLICY "Admins can manage FAQs"
  ON public.faqs FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Testimonials are viewable by everyone"
  ON public.testimonials FOR SELECT USING (is_active OR public.is_staff());
CREATE POLICY "Admins can manage testimonials"
  ON public.testimonials FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Active announcements are viewable by everyone"
  ON public.announcements FOR SELECT USING (is_active OR public.is_staff());
CREATE POLICY "Admins can manage announcements"
  ON public.announcements FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Anyone can submit a contact message"
  ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff can view and manage contact messages"
  ON public.contact_messages FOR ALL USING (public.is_staff());

-- Audit Logs
CREATE POLICY "Only Super Admins can inspect audit logs"
  ON public.audit_logs FOR SELECT USING (public.is_super_admin());
CREATE POLICY "Staff can view activity logs"
  ON public.activity_logs FOR SELECT USING (public.is_staff());
CREATE POLICY "Clients can view activity logs related to their entity"
  ON public.activity_logs FOR SELECT USING (
    entity_id = public.get_current_client_id()
  );

CREATE POLICY "Site settings are viewable by authenticated users"
  ON public.site_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL USING (public.is_admin_or_manager());

-- ------------------------------------------------------------------------------
-- 9. SEED INITIAL DATA
-- ------------------------------------------------------------------------------
INSERT INTO public.roles (id, name, description)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'SUPER_ADMIN', 'Full unrestricted platform and infrastructure access'),
  ('a0000000-0000-0000-0000-000000000002', 'ADMIN', 'Full business management, billing, staff and client oversight'),
  ('a0000000-0000-0000-0000-000000000003', 'MANAGER', 'Team lead, CA/CS assignment manager, quality review'),
  ('a0000000-0000-0000-0000-000000000004', 'STAFF', 'Practicing CA, CS, Tax Associate, Relationship Manager'),
  ('a0000000-0000-0000-0000-000000000005', 'CLIENT', 'Business owner, director, or individual taxpayer')
ON CONFLICT (name) DO NOTHING;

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

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 'a0000000-0000-0000-0000-000000000001'::uuid, id FROM public.permissions
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 'a0000000-0000-0000-0000-000000000002'::uuid, id FROM public.permissions
WHERE code != 'audit.view'
ON CONFLICT DO NOTHING;

INSERT INTO public.service_categories (id, name, slug, description, icon, display_order)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Business Setup', 'business_registration', 'Private Limited, LLP, OPC, and Startup India incorporations', 'Building2', 1),
  ('c0000000-0000-0000-0000-000000000002', 'Tax & GST', 'tax_and_gst', 'GST Registration, Monthly Filings, ITR and Tax Audits', 'Receipt', 2),
  ('c0000000-0000-0000-0000-000000000003', 'Corporate Compliance', 'corporate_mca', 'MCA Annual RoC Filings, Director KYC and Due Diligence', 'Briefcase', 3),
  ('c0000000-0000-0000-0000-000000000004', 'Trademark & IP', 'trademark_and_ip', 'Form TM-A Registration, Objections, Copyright and Patents', 'ShieldCheck', 4),
  ('c0000000-0000-0000-0000-000000000005', 'Virtual CFO & Accounting', 'accounting_and_cfo', 'Cloud Bookkeeping, MIS Dashboards, Payroll and CFO Advisory', 'TrendingUp', 5),
  ('c0000000-0000-0000-0000-000000000006', 'Licenses & MSME', 'licenses_and_certifications', 'Udyam MSME, FSSAI Food License, IEC and ISO Certifications', 'Award', 6)
ON CONFLICT (slug) DO NOTHING;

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

INSERT INTO public.expense_categories (name, description)
VALUES
  ('Government Statutory Fees', 'MCA challans, GST registration fees, Trademark official fees'),
  ('Digital Signatures & Tokens', 'Class-3 DSC issuance, USB crypto tokens'),
  ('Software Subscriptions', 'Zoho Books, Tally, ClearTax, GST portal utilities'),
  ('Legal & Secretarial Drafting', 'Stamp duty, notary, legal stamping'),
  ('Travel & Conveyance', 'Client visits, departmental hearings')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.site_settings (key, value, description)
VALUES
  ('platform_info', '{"name": "WEBINTAX", "tagline": "SIMPLIFYING TAXES, MAXIMIZING SAVINGS", "support_phone": "+91 800-WEBINTAX", "support_email": "advisory@webintax.com"}'::jsonb, 'Platform identity and contact details'),
  ('tax_defaults', '{"standard_gst_rate": 18, "sac_code": "998231", "cgst_rate": 9, "sgst_rate": 9, "igst_rate": 18}'::jsonb, 'Standard GST configuration for professional services'),
  ('storage_config', '{"provider": "cloudflare_r2", "bucket": "webintax-documents-vault", "region": "auto", "encryption": "AES-256"}'::jsonb, 'Cloudflare R2 vault settings')
ON CONFLICT (key) DO NOTHING;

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
