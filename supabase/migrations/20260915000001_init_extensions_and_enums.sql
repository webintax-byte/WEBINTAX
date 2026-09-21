-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION 01: EXTENSIONS & ENUMS
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
-- User Roles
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
