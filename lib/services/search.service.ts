import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export type SearchEntityType =
  | "CLIENT"
  | "LEAD"
  | "SERVICE"
  | "DOCUMENT"
  | "INVOICE"
  | "TASK"
  | "APPOINTMENT";

export interface GlobalSearchResultItem {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string;
  badge: {
    label: string;
    variant: "blue" | "emerald" | "purple" | "amber" | "rose" | "slate";
  };
  url: string;
  metadata?: Record<string, any>;
  createdAt?: string;
}

export interface GlobalSearchResponse {
  query: string;
  totalResults: number;
  resultsByType: Record<SearchEntityType, GlobalSearchResultItem[]>;
  allResults: GlobalSearchResultItem[];
}

export class GlobalSearchService {
  /**
   * Searches across all 7 core practice entities in parallel
   */
  public async search(query: string, filterType: string = "ALL"): Promise<GlobalSearchResponse> {
    const trimmedQuery = query.trim().toLowerCase();
    const supabase = getAdminSupabaseClient();

    const emptyResponse: GlobalSearchResponse = {
      query: trimmedQuery,
      totalResults: 0,
      resultsByType: {
        CLIENT: [],
        LEAD: [],
        SERVICE: [],
        DOCUMENT: [],
        INVOICE: [],
        TASK: [],
        APPOINTMENT: [],
      },
      allResults: [],
    };

    if (!trimmedQuery) {
      return emptyResponse;
    }

    try {
      // Execute 7 parallel queries across entities with search query
      const [
        clientsRes,
        leadsRes,
        servicesRes,
        documentsRes,
        invoicesRes,
        tasksRes,
        appointmentsRes,
      ] = await Promise.all([
        supabase
          .from("clients")
          .select("id, legal_name, trade_name, pan, gstin, email, phone, client_type, status, created_at")
          .or(
            `legal_name.ilike.%${trimmedQuery}%,trade_name.ilike.%${trimmedQuery}%,pan.ilike.%${trimmedQuery}%,gstin.ilike.%${trimmedQuery}%,email.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("leads")
          .select("id, full_name, email, phone, company_name, service_interest, status, created_at")
          .or(
            `full_name.ilike.%${trimmedQuery}%,email.ilike.%${trimmedQuery}%,phone.ilike.%${trimmedQuery}%,company_name.ilike.%${trimmedQuery}%,service_interest.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("services")
          .select("id, name, code, category, description, is_active, created_at")
          .or(
            `name.ilike.%${trimmedQuery}%,code.ilike.%${trimmedQuery}%,category.ilike.%${trimmedQuery}%,description.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("documents")
          .select("id, file_name, title, document_type, category, status, client_id, created_at, client:clients(legal_name)")
          .or(
            `file_name.ilike.%${trimmedQuery}%,title.ilike.%${trimmedQuery}%,document_type.ilike.%${trimmedQuery}%,category.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("invoices")
          .select("id, invoice_number, total_amount, status, due_date, client_id, created_at, client:clients(legal_name)")
          .or(
            `invoice_number.ilike.%${trimmedQuery}%,notes.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("tasks")
          .select("id, title, description, priority, status, due_date, client_id, created_at, client:clients(legal_name)")
          .or(
            `title.ilike.%${trimmedQuery}%,description.ilike.%${trimmedQuery}%`
          )
          .limit(10),

        supabase
          .from("appointments")
          .select("id, title, client_name, client_email, appointment_type, status, scheduled_at, created_at")
          .or(
            `title.ilike.%${trimmedQuery}%,client_name.ilike.%${trimmedQuery}%,client_email.ilike.%${trimmedQuery}%,appointment_type.ilike.%${trimmedQuery}%`
          )
          .limit(10),
      ]);

      const clientItems: GlobalSearchResultItem[] = (clientsRes.data || []).map((c: any) => ({
        id: c.id,
        type: "CLIENT",
        title: c.legal_name || c.trade_name || "Client Entity",
        subtitle: `PAN: ${c.pan || "N/A"} • GSTIN: ${c.gstin || "N/A"} • ${c.client_type || "Corporate"}`,
        badge: {
          label: c.status || "ACTIVE",
          variant: c.status === "ACTIVE" ? "emerald" : "amber",
        },
        url: `/admin/clients`,
        metadata: { pan: c.pan, gstin: c.gstin, email: c.email },
        createdAt: c.created_at,
      }));

      const leadItems: GlobalSearchResultItem[] = (leadsRes.data || []).map((l: any) => ({
        id: l.id,
        type: "LEAD",
        title: l.full_name || l.company_name || "Inbound Lead",
        subtitle: `${l.company_name ? `${l.company_name} • ` : ""}${l.service_interest || "Advisory Inquiry"} • ${l.email || ""}`,
        badge: {
          label: l.status || "NEW",
          variant: "blue",
        },
        url: `/admin/leads`,
        metadata: { email: l.email, phone: l.phone },
        createdAt: l.created_at,
      }));

      const serviceItems: GlobalSearchResultItem[] = (servicesRes.data || []).map((s: any) => ({
        id: s.id,
        type: "SERVICE",
        title: s.name,
        subtitle: `Code: ${s.code || "SRV"} • Category: ${s.category || "Statutory"}`,
        badge: {
          label: s.category || "SERVICE",
          variant: "purple",
        },
        url: `/admin/services`,
        metadata: { code: s.code, category: s.category },
        createdAt: s.created_at,
      }));

      const documentItems: GlobalSearchResultItem[] = (documentsRes.data || []).map((d: any) => ({
        id: d.id,
        type: "DOCUMENT",
        title: d.title || d.file_name || "Statutory Document",
        subtitle: `Client: ${d.client?.legal_name || "Vault File"} • Type: ${d.document_type || "Filing"}`,
        badge: {
          label: d.status || "STORED",
          variant: d.status === "VERIFIED" ? "emerald" : "slate",
        },
        url: `/admin/documents`,
        metadata: { fileName: d.file_name, type: d.document_type },
        createdAt: d.created_at,
      }));

      const invoiceItems: GlobalSearchResultItem[] = (invoicesRes.data || []).map((i: any) => ({
        id: i.id,
        type: "INVOICE",
        title: `Invoice #${i.invoice_number}`,
        subtitle: `Client: ${i.client?.legal_name || "Client"} • ₹${Number(i.total_amount || 0).toLocaleString("en-IN")}`,
        badge: {
          label: i.status || "PENDING",
          variant: i.status === "PAID" ? "emerald" : i.status === "OVERDUE" ? "rose" : "amber",
        },
        url: `/admin/billing/invoices`,
        metadata: { amount: i.total_amount, status: i.status },
        createdAt: i.created_at,
      }));

      const taskItems: GlobalSearchResultItem[] = (tasksRes.data || []).map((t: any) => ({
        id: t.id,
        type: "TASK",
        title: t.title,
        subtitle: `Client: ${t.client?.legal_name || "Internal"} • Priority: ${t.priority || "MEDIUM"} • Due: ${t.due_date ? new Date(t.due_date).toLocaleDateString() : "No date"}`,
        badge: {
          label: t.status || "TODO",
          variant: t.status === "COMPLETED" ? "emerald" : "blue",
        },
        url: `/admin/tasks`,
        metadata: { priority: t.priority, status: t.status },
        createdAt: t.created_at,
      }));

      const appointmentItems: GlobalSearchResultItem[] = (appointmentsRes.data || []).map((a: any) => ({
        id: a.id,
        type: "APPOINTMENT",
        title: a.title || `Consultation with ${a.client_name}`,
        subtitle: `${a.client_name || "Client"} • ${a.appointment_type || "Advisory"} • ${a.scheduled_at ? new Date(a.scheduled_at).toLocaleString() : "TBD"}`,
        badge: {
          label: a.status || "SCHEDULED",
          variant: "purple",
        },
        url: `/admin/appointments`,
        metadata: { client: a.client_name, type: a.appointment_type },
        createdAt: a.created_at,
      }));

      const resultsByType: Record<SearchEntityType, GlobalSearchResultItem[]> = {
        CLIENT: clientItems,
        LEAD: leadItems,
        SERVICE: serviceItems,
        DOCUMENT: documentItems,
        INVOICE: invoiceItems,
        TASK: taskItems,
        APPOINTMENT: appointmentItems,
      };

      let allResults = [
        ...clientItems,
        ...leadItems,
        ...serviceItems,
        ...documentItems,
        ...invoiceItems,
        ...taskItems,
        ...appointmentItems,
      ];

      if (filterType !== "ALL") {
        allResults = allResults.filter((r) => r.type === filterType.toUpperCase());
      }

      return {
        query: trimmedQuery,
        totalResults: allResults.length,
        resultsByType,
        allResults,
      };
    } catch (err: any) {
      console.error("[GlobalSearchService] Error performing search:", err);
      return emptyResponse;
    }
  }
}

export const globalSearchService = new GlobalSearchService();
