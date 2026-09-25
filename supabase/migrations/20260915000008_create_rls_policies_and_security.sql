-- ==============================================================================
-- WEBINTAX DATABASE ARCHITECTURE - MIGRATION 08: RLS POLICIES & SECURITY
-- ==============================================================================

-- 1. SECURITY HELPER FUNCTIONS

-- Get role of currently authenticated user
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

-- Check if current user is SUPER_ADMIN
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() = 'SUPER_ADMIN');
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Check if current user is ADMIN or MANAGER
CREATE OR REPLACE FUNCTION public.is_admin_or_manager()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER'));
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Check if current user is any STAFF member (Tax Consultant, Business Specialist, Associate, Manager, Admin)
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF'));
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Check if current user is a CLIENT
CREATE OR REPLACE FUNCTION public.is_client()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (public.current_user_role() = 'CLIENT');
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Get Client ID associated with the current user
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

-- Check if staff user is assigned to a service request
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

-- Check if staff user is assigned to a client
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

-- 2. ENABLE ROW LEVEL SECURITY ON ALL TABLES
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

-- 3. RLS POLICIES

-- PROFILES
CREATE POLICY "Super Admins have full access to profiles"
  ON public.profiles FOR ALL USING (public.is_super_admin());

CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT USING (public.is_staff());

CREATE POLICY "Users can view and update their own profile"
  ON public.profiles FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (id = auth.uid());

-- ROLES & PERMISSIONS (Read by staff, write only by Super Admin)
CREATE POLICY "Roles are readable by authenticated users"
  ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Super Admins can manage roles"
  ON public.roles FOR ALL USING (public.is_super_admin());

CREATE POLICY "Permissions are readable by staff"
  ON public.permissions FOR SELECT USING (public.is_staff());

CREATE POLICY "Role permissions are readable by staff"
  ON public.role_permissions FOR SELECT USING (public.is_staff());

-- CLIENTS
CREATE POLICY "Admins and Managers have full access to clients"
  ON public.clients FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Staff can view clients assigned to them"
  ON public.clients FOR SELECT USING (public.is_assigned_to_client(id));

CREATE POLICY "Clients can view their own client profile"
  ON public.clients FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "Clients can update their own contact details"
  ON public.clients FOR UPDATE USING (profile_id = auth.uid());

-- CLIENT NOTES (STRICT: Internal notes must NEVER be visible to clients)
CREATE POLICY "Admins and Managers have full access to client notes"
  ON public.client_notes FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Staff can view notes for assigned clients"
  ON public.client_notes FOR SELECT USING (public.is_assigned_to_client(client_id));

CREATE POLICY "Staff can create notes for assigned clients"
  ON public.client_notes FOR INSERT WITH CHECK (public.is_assigned_to_client(client_id));

-- Note: Clients are strictly prohibited from viewing internal notes
CREATE POLICY "Clients can view non-internal notes only"
  ON public.client_notes FOR SELECT USING (
    NOT is_internal AND client_id = public.get_current_client_id()
  );

-- CLIENT MESSAGES
CREATE POLICY "Admins and Managers can manage all messages"
  ON public.client_messages FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Staff can view and send messages for assigned clients"
  ON public.client_messages FOR ALL USING (public.is_assigned_to_client(client_id));

CREATE POLICY "Clients can view their own messages"
  ON public.client_messages FOR SELECT USING (client_id = public.get_current_client_id());

CREATE POLICY "Clients can send messages"
  ON public.client_messages FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

-- SERVICE REQUESTS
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

-- SERVICE REQUEST STATUS HISTORY & DEADLINES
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

-- STAFF ASSIGNMENTS
CREATE POLICY "Staff can view assignments"
  ON public.staff_assignments FOR SELECT USING (public.is_staff());

CREATE POLICY "Admins and Managers can manage staff assignments"
  ON public.staff_assignments FOR ALL USING (public.is_admin_or_manager());

-- CRM LEADS & ENQUIRIES (Internal only - clients have zero access)
CREATE POLICY "Staff have full access to CRM leads"
  ON public.leads FOR ALL USING (public.is_staff());

CREATE POLICY "Staff have full access to enquiries"
  ON public.enquiries FOR ALL USING (public.is_staff());

CREATE POLICY "Staff have full access to lead followups"
  ON public.lead_followups FOR ALL USING (public.is_staff());

CREATE POLICY "Staff have full access to follow_ups"
  ON public.follow_ups FOR ALL USING (public.is_staff());

-- TASKS & TASK ASSIGNMENTS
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

-- TASK COMMENTS (STRICT: Internal task comments hidden from clients)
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

-- DOCUMENTS & STORAGE FILES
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

-- INVOICES & BILLING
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

-- EXPENSES (Internal only - clients have zero access)
CREATE POLICY "Staff can view expenses"
  ON public.expenses FOR SELECT USING (public.is_staff());

CREATE POLICY "Admins and Managers can manage expenses"
  ON public.expenses FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Expense categories are viewable by staff"
  ON public.expense_categories FOR SELECT USING (public.is_staff());

-- APPOINTMENTS
CREATE POLICY "Admins and Managers have full access to appointments"
  ON public.appointments FOR ALL USING (public.is_admin_or_manager());

CREATE POLICY "Staff can view and manage assigned appointments"
  ON public.appointments FOR ALL USING (staff_id = auth.uid());

CREATE POLICY "Clients can view their own appointments"
  ON public.appointments FOR SELECT USING (client_id = public.get_current_client_id());

CREATE POLICY "Clients can schedule appointments for themselves"
  ON public.appointments FOR INSERT WITH CHECK (client_id = public.get_current_client_id());

-- NOTIFICATIONS & PREFERENCES
CREATE POLICY "Users can manage their own notifications"
  ON public.notifications FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own notification preferences"
  ON public.notification_preferences FOR ALL USING (user_id = auth.uid());

-- PUBLIC WEBSITE CONTENT TABLES (Public read, admin write)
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

-- CONTACT MESSAGES (Anyone can create, only staff can view/respond)
CREATE POLICY "Anyone can submit a contact message"
  ON public.contact_messages FOR INSERT WITH CHECK (true);

CREATE POLICY "Staff can view and manage contact messages"
  ON public.contact_messages FOR ALL USING (public.is_staff());

-- AUDIT & ACTIVITY LOGS
CREATE POLICY "Only Super Admins can inspect audit logs"
  ON public.audit_logs FOR SELECT USING (public.is_super_admin());

CREATE POLICY "Staff can view activity logs"
  ON public.activity_logs FOR SELECT USING (public.is_staff());

CREATE POLICY "Clients can view activity logs related to their entity"
  ON public.activity_logs FOR SELECT USING (
    entity_id = public.get_current_client_id()
  );

-- SITE SETTINGS
CREATE POLICY "Site settings are viewable by authenticated users"
  ON public.site_settings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL USING (public.is_admin_or_manager());
