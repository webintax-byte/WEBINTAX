import { ConsultationRequest, Lead, LeadStatus } from "@/types/crm";

export interface ICRMService {
  captureLead(leadData: ConsultationRequest): Promise<{ success: boolean; leadId?: string; message: string }>;
  getLeads(status?: LeadStatus): Promise<Lead[]>;
  updateLeadStatus(leadId: string, status: LeadStatus, notes?: string): Promise<boolean>;
}

export class CRMService implements ICRMService {
  async captureLead(leadData: ConsultationRequest): Promise<{ success: boolean; leadId?: string; message: string }> {
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to submit consultation request");
      }

      return {
        success: true,
        leadId: data.leadId,
        message: data.message || "Your consultation request has been routed to our Senior Tax Advisory Team.",
      };
    } catch (err: unknown) {
      console.error("[CRMService] Lead submission error:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to connect to consultation engine.";
      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  async getLeads(status?: LeadStatus): Promise<Lead[]> {
    try {
      const url = status ? `/api/leads?status=${encodeURIComponent(status)}` : "/api/leads";
      const response = await fetch(url);
      if (!response.ok) return [];
      const data = await response.json();
      return data.leads || [];
    } catch {
      return [];
    }
  }

  async updateLeadStatus(leadId: string, status: LeadStatus, notes?: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notes }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const crmService = new CRMService();

