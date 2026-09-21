export type LeadStatus = 
  | "new" 
  | "contacted" 
  | "qualified" 
  | "proposal_sent" 
  | "follow_up"
  | "converted" 
  | "lost";

export type LeadSource = 
  | "website_hero_form" 
  | "service_page" 
  | "calculator_widget" 
  | "whatsapp" 
  | "phone_hotline" 
  | "referral";

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  serviceOfInterest: string;
  status: LeadStatus;
  source: LeadSource;
  assignedAgentId?: string;
  notes?: string;
  estimatedBudget?: number;
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationRequest {
  fullName: string;
  email: string;
  phone: string;
  serviceCategory: string;
  city: string;
  preferredTime?: string;
  message?: string;
}
