import {
  APPOINTMENT_TYPES,
  AppointmentType,
  APPOINTMENT_STATUSES,
  AppointmentStatus,
  UnifiedCalendarEvent,
  CalendarItemType,
} from "@/lib/constants/appointments-config";

export {
  APPOINTMENT_TYPES,
  type AppointmentType,
  APPOINTMENT_STATUSES,
  type AppointmentStatus,
  type UnifiedCalendarEvent,
  type CalendarItemType,
};

export type ConsultationType =
  | "Consultation"
  | "Tax Discussion"
  | "GST Meeting"
  | "Accounting Meeting"
  | "Business Consultation"
  | "Document Verification"
  | "tax_planning"
  | "company_incorporation"
  | "gst_notice_advisory"
  | "trademark_strategy"
  | "virtual_cfo_audit"
  | "general_consultation";

export interface ExpertAppointment {
  id: string;
  clientId: string;
  clientName?: string;
  expertId?: string; // Consultant user ID or staffId
  staffId?: string;
  staffName?: string;
  consultationType: ConsultationType | AppointmentType;
  type?: AppointmentType;
  title: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  scheduled_start?: string;
  scheduled_end?: string;
  meetingLink?: string;
  status: AppointmentStatus | string;
  clientNotes?: string;
  expertSummaryNotes?: string;
  internalNotes?: string;
  remindersSent?: boolean;
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  client_id: string;
  staff_id?: string | null;
  lead_id?: string | null;
  title: string;
  consultation_type: AppointmentType | string;
  scheduled_start: string;
  scheduled_end: string;
  status: AppointmentStatus;
  meeting_link?: string | null;
  client_notes?: string | null;
  internal_notes?: string | null;
  created_at: string;
  updated_at: string;
  client?: {
    id: string;
    legal_name: string;
    primary_contact_name?: string;
    primary_contact_email?: string;
    primary_contact_phone?: string;
  };
  staff?: {
    id: string;
    full_name: string;
    email?: string;
  };
}
