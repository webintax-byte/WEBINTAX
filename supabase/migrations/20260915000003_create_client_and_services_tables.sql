-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION 03: CLIENT MANAGEMENT & SERVICES
-- ==============================================================================

-- 1. CLIENTS TABLE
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

-- 2. CLIENT_NOTES TABLE (Internal notes must NEVER be visible to clients)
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

-- 3. CLIENT_MESSAGES TABLE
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

-- 4. SERVICE_CATEGORIES TABLE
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

-- 5. SERVICES TABLE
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

-- 6. SERVICE_REQUESTS TABLE (Orders / Filings)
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

-- 7. SERVICE_REQUEST_STATUS_HISTORY TABLE (Audit trail of status transitions)
CREATE TABLE IF NOT EXISTS public.service_request_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  from_status service_status,
  to_status service_status NOT NULL,
  changed_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. SERVICE_DEADLINES TABLE (Statutory filing and compliance deadlines)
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

-- 9. STAFF_ASSIGNMENTS TABLE (CA, CS, Associate assignments to service requests)
CREATE TABLE IF NOT EXISTS public.staff_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  staff_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_assigned VARCHAR(50) NOT NULL DEFAULT 'ASSOCIATE', -- e.g. 'CA_LEAD', 'CS_LEAD', 'REVIEWER', 'RELATIONSHIP_MANAGER'
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  UNIQUE(service_request_id, staff_id, role_assigned)
);
