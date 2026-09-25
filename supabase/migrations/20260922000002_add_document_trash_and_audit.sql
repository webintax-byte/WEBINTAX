-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION: DOCUMENT TRASH & AUDIT ENHANCEMENTS
-- ==============================================================================
-- 1. Adds Trash retention tracking (30-day lifecycle) to public.documents
-- 2. Adds structured details payload to public.document_audit_logs
-- ==============================================================================

-- 1. Alter public.documents
ALTER TABLE IF EXISTS public.documents
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS trash_expires_at TIMESTAMPTZ DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS original_category VARCHAR(100) DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_documents_trash_lifecycle 
  ON public.documents(is_archived, deleted_at, trash_expires_at);

-- 2. Alter public.document_audit_logs
ALTER TABLE IF EXISTS public.document_audit_logs
  ADD COLUMN IF NOT EXISTS details JSONB DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_document_audit_logs_action
  ON public.document_audit_logs(document_id, action, created_at DESC);
