import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getAuthenticatedClientContext,
  mapServiceStageProgress,
} from "@/lib/services/client-portal.service";

export async function GET(_req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access to client portal" },
        { status: 401 }
      );
    }

    const { clientId, client } = context;
    const supabase = getAdminSupabaseClient();

    // Query client-isolated data in parallel
    const [
      servicesRes,
      documentsRes,
      docRequestsRes,
      invoicesRes,
      messagesRes,
      deadlinesRes,
    ] = await Promise.all([
      supabase
        .from("service_requests")
        .select(`
          id,
          status,
          priority,
          target_completion_date,
          created_at,
          service:services(id, name, slug)
        `)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false }),

      supabase
        .from("documents")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false })
        .limit(6),

      supabase
        .from("document_requests")
        .select("*")
        .eq("client_id", clientId)
        .eq("status", "PENDING")
        .order("due_date", { ascending: true }),

      supabase
        .from("invoices")
        .select("id, invoice_number, grand_total, status, due_date")
        .eq("client_id", clientId)
        .in("status", ["UNPAID", "OVERDUE", "PARTIALLY_PAID"]),

      supabase
        .from("client_messages")
        .select("id, subject, message, is_read, created_at, sender_id")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("service_deadlines")
        .select("id, statutory_due_date, form_code, description, is_critical")
        .gte("statutory_due_date", new Date().toISOString().slice(0, 10))
        .order("statutory_due_date", { ascending: true })
        .limit(4),
    ]);

    // Active services with 5-stage progress mapping
    const activeServices = (servicesRes.data || []).map((sr: any) => ({
      ...sr,
      pipeline: mapServiceStageProgress(sr.status),
    }));

    const documents = documentsRes.data || [];
    const docRequests = docRequestsRes.data || [];

    const pendingInvoices = invoicesRes.data || [];
    const pendingPaymentsAmount = pendingInvoices.reduce(
      (acc, inv) => acc + Number(inv.grand_total || 0),
      0
    );

    const messages: any[] = messagesRes.data || [];
    const deadlines = deadlinesRes.data || [];

    return NextResponse.json({
      success: true,
      welcomeMessage: `Welcome back, ${client.primary_contact_name || client.legal_name}`,
      clientProfile: {
        id: client.id,
        legal_name: client.legal_name,
        trade_name: client.trade_name,
        gstin: client.gstin,
        pan: client.pan,
        constitution: client.constitution,
        primary_contact_name: client.primary_contact_name,
        primary_contact_email: client.primary_contact_email,
        primary_contact_phone: client.primary_contact_phone,
      },
      kpis: {
        activeServicesCount: activeServices.length,
        pendingDocumentsCount: docRequests.length,
        upcomingDeadlinesCount: deadlines.length,
        pendingPaymentsAmount: pendingPaymentsAmount || 0,
      },
      activeServices,
      pendingDocumentRequests: docRequests,
      recentDocuments: documents,
      recentMessages: messages,
      upcomingDeadlines: deadlines,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
