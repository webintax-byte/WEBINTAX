import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "PROPOSAL_SENT"
  | "FOLLOW_UP"
  | "CONVERTED"
  | "LOST";

export const ALL_LEAD_STATUSES: { id: LeadStatus; label: string; color: string }[] = [
  { id: "NEW", label: "New Lead", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { id: "CONTACTED", label: "Contacted", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { id: "QUALIFIED", label: "Qualified", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { id: "PROPOSAL_SENT", label: "Proposal Sent", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { id: "FOLLOW_UP", label: "Follow-up", color: "bg-orange-50 text-orange-700 border-orange-200" },
  { id: "CONVERTED", label: "Converted", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { id: "LOST", label: "Lost", color: "bg-slate-100 text-slate-600 border-slate-200" },
];

export type LeadSource =
  | "Website"
  | "Google"
  | "WhatsApp"
  | "Instagram"
  | "Referral"
  | "Walk-in"
  | "Phone"
  | "Other";

export const ALL_LEAD_SOURCES: { id: LeadSource; label: string }[] = [
  { id: "Website", label: "Website" },
  { id: "Google", label: "Google" },
  { id: "WhatsApp", label: "WhatsApp" },
  { id: "Instagram", label: "Instagram" },
  { id: "Referral", label: "Referral" },
  { id: "Walk-in", label: "Walk-in" },
  { id: "Phone", label: "Phone" },
  { id: "Other", label: "Other" },
];

/**
 * Maps user-facing LeadSource to PostgreSQL enum lead_source safely
 */
export function toDbSource(source?: string): string {
  if (!source) return "WEBSITE";
  const s = source.toLowerCase().trim();
  if (s.includes("google")) return "DIRECT"; // or GOOGLE if enum added
  if (s.includes("whatsapp")) return "WHATSAPP";
  if (s.includes("instagram")) return "DIRECT";
  if (s.includes("referral")) return "REFERRAL";
  if (s.includes("walk")) return "DIRECT";
  if (s.includes("phone")) return "HOTLINE";
  if (s.includes("hero")) return "HERO_FORM";
  if (s.includes("calc")) return "CALCULATOR";
  return "WEBSITE";
}

/**
 * Formats DB source back to clean user-friendly string
 */
export function formatSource(source?: string): string {
  if (!source) return "Website";
  const s = source.toUpperCase();
  if (s === "WEBSITE" || s === "HERO_FORM" || s === "CALCULATOR") return "Website";
  if (s === "WHATSAPP") return "WhatsApp";
  if (s === "REFERRAL") return "Referral";
  if (s === "HOTLINE") return "Phone";
  if (s === "DIRECT") return "Walk-in";
  if (s === "GOOGLE") return "Google";
  if (s === "INSTAGRAM") return "Instagram";
  return source;
}

export interface StaffProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  designation?: string | null;
  role?: {
    name: string;
  };
}

export interface LeadFollowupRecord {
  id: string;
  lead_id: string;
  followup_type: "CALL" | "EMAIL" | "WHATSAPP" | "MEETING";
  scheduled_at: string;
  completed_at?: string | null;
  status: "PENDING" | "COMPLETED" | "CANCELLED";
  outcome?: string | null;
  notes?: string | null;
  created_by_id?: string | null;
  created_at: string;
  created_by?: StaffProfile;
}

export interface LeadRecord {
  id: string;
  full_name: string;
  company_name?: string | null;
  email: string;
  phone: string;
  city?: string | null;
  state?: string | null;
  service_interested_id?: string | null;
  service_text?: string | null;
  source: string;
  status: LeadStatus;
  estimated_value?: number | null;
  assigned_to_id?: string | null;
  converted_client_id?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  assigned_to?: StaffProfile;
  converted_client?: {
    id: string;
    legal_name: string;
    trade_name?: string | null;
    primary_contact_name: string;
    status: string;
  };
  followups?: LeadFollowupRecord[];
  next_followup?: LeadFollowupRecord | null;
}

export interface ClientRecord {
  id: string;
  legal_name: string;
  trade_name?: string | null;
  constitution: string;
  pan?: string | null;
  gstin?: string | null;
  cin?: string | null;
  registered_address?: string | null;
  billing_address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  industry?: string | null;
  primary_contact_name: string;
  primary_contact_email: string;
  primary_contact_phone: string;
  status: string;
  assigned_manager_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Fetch assignable internal CA staff profiles
 */
export async function getAssignableStaff(): Promise<StaffProfile[]> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, designation, role:roles(name)")
      .eq("is_active", true);

    if (error) {
      console.error("Error fetching staff profiles:", error);
      return [];
    }

    // Return staff that are not client role
    return (data || [])
      .map((p: any) => {
        const roleName = Array.isArray(p.role) ? p.role[0]?.name : p.role?.name;
        return {
          id: p.id,
          full_name: p.full_name,
          email: p.email,
          phone: p.phone,
          designation: p.designation,
          role: roleName ? { name: roleName } : undefined,
        };
      })
      .filter((p) => p.role?.name && p.role.name !== "CLIENT") as StaffProfile[];
  } catch (err) {
    console.error("Failed getAssignableStaff:", err);
    return [];
  }
}

/**
 * Fetch Leads with advanced filtering, searching, sorting, and pagination
 */
export async function getLeads(options?: {
  status?: string;
  source?: string;
  assigned_to_id?: string;
  search?: string;
  sort_by?: "created_at" | "full_name" | "status" | "estimated_value";
  sort_dir?: "asc" | "desc";
  page?: number;
  limit?: number;
}): Promise<{
  leads: LeadRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  try {
    const supabase = getAdminSupabaseClient();
    const page = Math.max(1, options?.page || 1);
    const limit = Math.max(1, options?.limit || 20);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("leads")
      .select(
        "*, assigned_to:profiles!assigned_to_id(id, full_name, email, designation), converted_client:clients!converted_client_id(id, legal_name, trade_name, primary_contact_name, status)",
        { count: "exact" }
      );

    if (options?.status && options.status !== "ALL") {
      query = query.eq("status", options.status.toUpperCase());
    }

    if (options?.source && options.source !== "ALL") {
      const dbSrc = toDbSource(options.source);
      query = query.eq("source", dbSrc);
    }

    if (options?.assigned_to_id && options.assigned_to_id !== "ALL") {
      query = query.eq("assigned_to_id", options.assigned_to_id);
    }

    if (options?.search) {
      const q = `%${options.search.trim()}%`;
      query = query.or(
        `full_name.ilike.${q},email.ilike.${q},phone.ilike.${q},company_name.ilike.${q},service_text.ilike.${q},city.ilike.${q}`
      );
    }

    const sortBy = options?.sort_by || "created_at";
    const sortDir = options?.sort_dir === "asc";
    query = query.order(sortBy, { ascending: sortDir });
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) {
      console.error("Error querying leads:", error);
      return { leads: [], total: 0, page, limit, totalPages: 0 };
    }

    // Also fetch upcoming pending follow-ups for each lead in batch
    const leadIds = (data || []).map((l: any) => l.id);
    let followupsMap: Record<string, LeadFollowupRecord[]> = {};

    if (leadIds.length > 0) {
      const { data: followups } = await supabase
        .from("lead_followups")
        .select("*, created_by:profiles!created_by_id(id, full_name)")
        .in("lead_id", leadIds)
        .order("scheduled_at", { ascending: true });

      if (followups) {
        followups.forEach((f: any) => {
          if (!followupsMap[f.lead_id]) followupsMap[f.lead_id] = [];
          followupsMap[f.lead_id].push(f);
        });
      }
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    const enrichedLeads: LeadRecord[] = (data || []).map((l: any) => {
      const fList = followupsMap[l.id] || [];
      const pendingFollowup = fList.find((f) => f.status === "PENDING") || null;
      return {
        ...l,
        followups: fList,
        next_followup: pendingFollowup,
      };
    });

    return {
      leads: enrichedLeads,
      total,
      page,
      limit,
      totalPages,
    };
  } catch (err) {
    console.error("Failed getLeads:", err);
    return { leads: [], total: 0, page: 1, limit: 20, totalPages: 0 };
  }
}

/**
 * Fetch a single lead by ID with full details, followups, and client link
 */
export async function getLeadById(id: string): Promise<LeadRecord | null> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data: lead, error } = await supabase
      .from("leads")
      .select(
        "*, assigned_to:profiles!assigned_to_id(id, full_name, email, designation), converted_client:clients!converted_client_id(id, legal_name, trade_name, primary_contact_name, status)"
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !lead) {
      console.error(`Error fetching lead with ID ${id}:`, error);
      return null;
    }

    // Fetch followups for this lead
    const { data: followups } = await supabase
      .from("lead_followups")
      .select("*, created_by:profiles!created_by_id(id, full_name)")
      .eq("lead_id", id)
      .order("scheduled_at", { ascending: false });

    return {
      ...lead,
      followups: (followups as LeadFollowupRecord[]) || [],
      next_followup: followups?.find((f) => f.status === "PENDING") || null,
    };
  } catch (err) {
    console.error(`Failed getLeadById(${id}):`, err);
    return null;
  }
}

/**
 * Create a new Lead
 */
export async function createLead(payload: {
  full_name: string;
  company_name?: string;
  email: string;
  phone: string;
  city?: string;
  state?: string;
  service_interested_id?: string;
  service_text?: string;
  source?: string;
  status?: LeadStatus;
  estimated_value?: number;
  assigned_to_id?: string;
  notes?: string;
}): Promise<LeadRecord> {
  const supabase = getAdminSupabaseClient();
  const dbSource = toDbSource(payload.source);

  const insertData = {
    full_name: payload.full_name.trim(),
    company_name: payload.company_name?.trim() || null,
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    city: payload.city?.trim() || null,
    state: payload.state?.trim() || null,
    service_interested_id: payload.service_interested_id || null,
    service_text: payload.service_text?.trim() || null,
    source: dbSource,
    status: (payload.status || "NEW") as LeadStatus,
    estimated_value: payload.estimated_value || null,
    assigned_to_id: payload.assigned_to_id || null,
    notes: payload.notes?.trim() || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("leads")
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error("Error creating lead:", error);
    throw error;
  }

  return data as LeadRecord;
}

/**
 * Update an existing Lead
 */
export async function updateLead(
  id: string,
  payload: Partial<{
    full_name: string;
    company_name: string;
    email: string;
    phone: string;
    city: string;
    state: string;
    service_interested_id: string;
    service_text: string;
    source: string;
    status: LeadStatus;
    estimated_value: number;
    assigned_to_id: string | null;
    notes: string;
  }>
): Promise<LeadRecord> {
  const supabase = getAdminSupabaseClient();

  const updateData: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (payload.full_name !== undefined) updateData.full_name = payload.full_name.trim();
  if (payload.company_name !== undefined) updateData.company_name = payload.company_name?.trim() || null;
  if (payload.email !== undefined) updateData.email = payload.email.trim().toLowerCase();
  if (payload.phone !== undefined) updateData.phone = payload.phone.trim();
  if (payload.city !== undefined) updateData.city = payload.city?.trim() || null;
  if (payload.state !== undefined) updateData.state = payload.state?.trim() || null;
  if (payload.service_interested_id !== undefined) updateData.service_interested_id = payload.service_interested_id || null;
  if (payload.service_text !== undefined) updateData.service_text = payload.service_text?.trim() || null;
  if (payload.source !== undefined) updateData.source = toDbSource(payload.source);
  if (payload.status !== undefined) updateData.status = payload.status;
  if (payload.estimated_value !== undefined) updateData.estimated_value = payload.estimated_value;
  if (payload.assigned_to_id !== undefined) updateData.assigned_to_id = payload.assigned_to_id || null;
  if (payload.notes !== undefined) updateData.notes = payload.notes?.trim() || null;

  const { data, error } = await supabase
    .from("leads")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(`Error updating lead ${id}:`, error);
    throw error;
  }

  return data as LeadRecord;
}

/**
 * CONVERT LEAD TO CLIENT
 * 1. Checks for existing client by email or phone to prevent duplicates
 * 2. If client does not exist, creates client record
 * 3. Sets lead status to CONVERTED
 * 4. Links converted_client_id
 * 5. Adds client note preserving lead history
 */
export async function convertLeadToClient(
  leadId: string,
  clientOverrides?: Partial<{
    legal_name: string;
    trade_name: string;
    constitution: string;
    pan: string;
    gstin: string;
    city: string;
    state: string;
  }>
): Promise<{ client: ClientRecord; lead: LeadRecord; wasExisting: boolean }> {
  const supabase = getAdminSupabaseClient();

  // 1. Fetch Lead
  const lead = await getLeadById(leadId);
  if (!lead) throw new Error(`Lead with ID "${leadId}" not found.`);

  // 2. Check for duplicate client by email or phone
  const { data: existingClients } = await supabase
    .from("clients")
    .select("*")
    .or(`primary_contact_email.eq.${lead.email},primary_contact_phone.eq.${lead.phone}`)
    .limit(1);

  let targetClient: ClientRecord;
  let wasExisting = false;

  if (existingClients && existingClients.length > 0) {
    targetClient = existingClients[0] as ClientRecord;
    wasExisting = true;
  } else {
    // 3. Create new Client
    const clientPayload = {
      legal_name:
        clientOverrides?.legal_name?.trim() ||
        lead.company_name?.trim() ||
        lead.full_name.trim(),
      trade_name:
        clientOverrides?.trade_name?.trim() ||
        lead.company_name?.trim() ||
        null,
      constitution: clientOverrides?.constitution || "Private Limited Company",
      pan: clientOverrides?.pan?.trim() || null,
      gstin: clientOverrides?.gstin?.trim() || null,
      city: clientOverrides?.city?.trim() || lead.city || null,
      state: clientOverrides?.state?.trim() || lead.state || null,
      primary_contact_name: lead.full_name,
      primary_contact_email: lead.email,
      primary_contact_phone: lead.phone,
      status: "ACTIVE",
      assigned_manager_id: lead.assigned_to_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: newClient, error: clientErr } = await supabase
      .from("clients")
      .insert(clientPayload)
      .select()
      .single();

    if (clientErr) {
      console.error("Error creating client during conversion:", clientErr);
      throw clientErr;
    }

    targetClient = newClient as ClientRecord;
  }

  // 4. Update Lead to CONVERTED with link
  const auditNote = `[CONVERTED TO CLIENT on ${new Date().toLocaleDateString()}] Client ID: ${targetClient.id} (${targetClient.legal_name}). Original Notes: ${lead.notes || "None"}`;
  const updatedNotes = lead.notes ? `${lead.notes}\n\n${auditNote}` : auditNote;

  const { data: updatedLead, error: leadErr } = await supabase
    .from("leads")
    .update({
      status: "CONVERTED",
      converted_client_id: targetClient.id,
      notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", leadId)
    .select()
    .single();

  if (leadErr) {
    console.error("Error updating lead conversion link:", leadErr);
    throw leadErr;
  }

  // 5. Add note to Client Notes
  await supabase.from("client_notes").insert({
    client_id: targetClient.id,
    title: "Converted from CRM Lead",
    content: `Converted from Lead "${lead.full_name}" (Email: ${lead.email}, Phone: ${lead.phone}, Source: ${formatSource(lead.source)}, Service: ${lead.service_text || "General"}).`,
    is_internal: true,
  });

  return {
    client: targetClient,
    lead: updatedLead as LeadRecord,
    wasExisting,
  };
}

/**
 * Fetch Today's Follow-ups & Overdue Follow-ups
 */
export async function getTodayFollowups(): Promise<{
  today: LeadFollowupRecord[];
  overdue: LeadFollowupRecord[];
  allPendingCount: number;
}> {
  try {
    const supabase = getAdminSupabaseClient();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString();

    // Fetch pending followups with lead details
    const { data, error } = await supabase
      .from("lead_followups")
      .select(
        "*, lead:leads(id, full_name, company_name, email, phone, status, service_text), created_by:profiles!created_by_id(id, full_name)"
      )
      .eq("status", "PENDING")
      .order("scheduled_at", { ascending: true });

    if (error) {
      console.error("Error fetching today followups:", error);
      return { today: [], overdue: [], allPendingCount: 0 };
    }

    const allPending = (data || []) as any[];
    const today: LeadFollowupRecord[] = [];
    const overdue: LeadFollowupRecord[] = [];

    allPending.forEach((f) => {
      const sched = new Date(f.scheduled_at).toISOString();
      if (sched < startOfToday) {
        overdue.push(f);
      } else if (sched <= endOfToday) {
        today.push(f);
      }
    });

    return {
      today,
      overdue,
      allPendingCount: allPending.length,
    };
  } catch (err) {
    console.error("Failed getTodayFollowups:", err);
    return { today: [], overdue: [], allPendingCount: 0 };
  }
}

/**
 * Create a new Scheduled Follow-up for a Lead
 */
export async function createFollowup(payload: {
  lead_id: string;
  followup_type?: "CALL" | "EMAIL" | "WHATSAPP" | "MEETING";
  scheduled_at: string;
  notes?: string;
  created_by_id?: string;
}): Promise<LeadFollowupRecord> {
  const supabase = getAdminSupabaseClient();

  const insertData = {
    lead_id: payload.lead_id,
    followup_type: payload.followup_type || "CALL",
    scheduled_at: new Date(payload.scheduled_at).toISOString(),
    status: "PENDING",
    notes: payload.notes?.trim() || null,
    created_by_id: payload.created_by_id || null,
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("lead_followups")
    .insert(insertData)
    .select("*, created_by:profiles!created_by_id(id, full_name)")
    .single();

  if (error) {
    console.error("Error creating followup:", error);
    throw error;
  }

  // Also update lead status to FOLLOW_UP if currently NEW or CONTACTED
  await supabase
    .from("leads")
    .update({ status: "FOLLOW_UP", updated_at: new Date().toISOString() })
    .eq("id", payload.lead_id)
    .in("status", ["NEW", "CONTACTED"]);

  return data as LeadFollowupRecord;
}

/**
 * Update Follow-up status (e.g. mark COMPLETED or CANCELLED)
 */
export async function updateFollowup(
  id: string,
  payload: {
    status: "PENDING" | "COMPLETED" | "CANCELLED";
    outcome?: string;
    notes?: string;
  }
): Promise<LeadFollowupRecord> {
  const supabase = getAdminSupabaseClient();

  const updateData: Record<string, any> = {
    status: payload.status,
  };

  if (payload.status === "COMPLETED") {
    updateData.completed_at = new Date().toISOString();
  }
  if (payload.outcome !== undefined) updateData.outcome = payload.outcome?.trim() || null;
  if (payload.notes !== undefined) updateData.notes = payload.notes?.trim() || null;

  const { data, error } = await supabase
    .from("lead_followups")
    .update(updateData)
    .eq("id", id)
    .select("*, created_by:profiles!created_by_id(id, full_name)")
    .single();

  if (error) {
    console.error(`Error updating followup ${id}:`, error);
    throw error;
  }

  return data as LeadFollowupRecord;
}

/**
 * Record a public website enquiry:
 * 1. Creates/Updates Lead in public.leads
 * 2. Creates Enquiry in public.enquiries linked to the lead
 * 3. Records in contact_messages
 */
export async function recordWebsiteEnquiry(payload: {
  name: string;
  phone: string;
  email: string;
  service?: string;
  message?: string;
  source?: string;
  city?: string;
}): Promise<{ leadId: string; enquiryId?: string }> {
  const supabase = getAdminSupabaseClient();
  const dbSource = toDbSource(payload.source || "Website");

  // 1. Check if lead already exists by email or phone
  const { data: existingLeads } = await supabase
    .from("leads")
    .select("id, status, notes")
    .or(`email.eq.${payload.email.trim().toLowerCase()},phone.eq.${payload.phone.trim()}`)
    .order("created_at", { ascending: false })
    .limit(1);

  let leadId: string;

  if (existingLeads && existingLeads.length > 0) {
    leadId = existingLeads[0].id;
    // Append new inquiry note
    const updatedNote = existingLeads[0].notes
      ? `${existingLeads[0].notes}\n[New Enquiry ${new Date().toLocaleDateString()}]: ${payload.message || "Consultation Request"}`
      : payload.message || "Consultation Request";

    await supabase
      .from("leads")
      .update({
        service_text: payload.service || undefined,
        notes: updatedNote,
        updated_at: new Date().toISOString(),
      })
      .eq("id", leadId);
  } else {
    // Create new lead
    const newLead = await createLead({
      full_name: payload.name,
      email: payload.email,
      phone: payload.phone,
      city: payload.city,
      service_text: payload.service,
      source: payload.source || "Website",
      status: "NEW",
      notes: payload.message,
    });
    leadId = newLead.id;
  }

  // 2. Insert into public.enquiries table
  let enquiryId: string | undefined;
  const { data: enqData } = await supabase
    .from("enquiries")
    .insert({
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      subject: payload.service ? `Inquiry for ${payload.service}` : "General Consultation Enquiry",
      message: payload.message || "User submitted consultation request via website form.",
      status: "NEW",
      lead_id: leadId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (enqData) enquiryId = enqData.id;

  // 3. Insert into contact_messages for legacy compatibility
  await supabase.from("contact_messages").insert({
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    city: payload.city || null,
    subject: payload.service ? `Inquiry for ${payload.service}` : "Website Enquiry",
    message: payload.message || "New web inquiry.",
  });

  return { leadId, enquiryId };
}

/**
 * Fetch Pipeline Summary Counts
 */
export async function getPipelineMetrics(): Promise<Record<LeadStatus, number>> {
  try {
    const supabase = getAdminSupabaseClient();
    const { data, error } = await supabase.from("leads").select("status");

    const metrics: Record<LeadStatus, number> = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      PROPOSAL_SENT: 0,
      FOLLOW_UP: 0,
      CONVERTED: 0,
      LOST: 0,
    };

    if (error || !data) return metrics;

    data.forEach((row: any) => {
      const st = row.status as LeadStatus;
      if (metrics[st] !== undefined) {
        metrics[st]++;
      }
    });

    return metrics;
  } catch (err) {
    console.error("Failed getPipelineMetrics:", err);
    return {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      PROPOSAL_SENT: 0,
      FOLLOW_UP: 0,
      CONVERTED: 0,
      LOST: 0,
    };
  }
}
