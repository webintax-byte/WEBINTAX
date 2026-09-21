-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION 10: EXPAND LEAD SOURCES & CRM ENHANCEMENTS
-- ==============================================================================

-- Expand lead_source enum with additional marketing and referral channels
DO $$ BEGIN
  ALTER TYPE lead_source ADD VALUE IF NOT EXISTS 'GOOGLE';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE lead_source ADD VALUE IF NOT EXISTS 'INSTAGRAM';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE lead_source ADD VALUE IF NOT EXISTS 'WALK_IN';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE lead_source ADD VALUE IF NOT EXISTS 'PHONE';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TYPE lead_source ADD VALUE IF NOT EXISTS 'OTHER';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Ensure indexes for CRM performance
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_source ON public.leads(source);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON public.leads(assigned_to_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_followups_scheduled ON public.lead_followups(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_lead_followups_status ON public.lead_followups(status);
