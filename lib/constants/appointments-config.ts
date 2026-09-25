export const APPOINTMENT_TYPES = [
  "Consultation",
  "Tax Discussion",
  "GST Meeting",
  "Accounting Meeting",
  "Business Consultation",
  "Document Verification",
] as const;

export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

export const APPOINTMENT_STATUSES = [
  "SCHEDULED",
  "CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "COMPLETED",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const DURATION_OPTIONS = [
  { label: "15 Minutes", value: 15 },
  { label: "30 Minutes (Standard)", value: 30 },
  { label: "45 Minutes", value: 45 },
  { label: "60 Minutes (In-Depth)", value: 60 },
  { label: "90 Minutes (Audit/CFO Review)", value: 90 },
];

export const OFFICIAL_PARTNERS = [
  {
    id: "yusuf-ahmed",
    name: "Yusuf Ahmed A",
    role: "Auditor | Co - Partner",
    email: "Yusufahmed@webintax.com",
    phone: "+91 9087 632001",
    specialty: "Statutory Audits, Corporate Tax & FEMA",
  },
  {
    id: "praveen-vijayan",
    name: "Praveen Vijayan",
    role: "Auditor | Co - Partner",
    email: "praveen@webintax.com",
    phone: "+91 9345 632001",
    specialty: "GST Advisory, Audits & Cross-Border Structuring",
  },
  {
    id: "aaqib-musthafa",
    name: "Aaqib Musthafa CMA.,",
    role: "Auditor | Co - Partner",
    email: "Aaqib@webintax.com",
    phone: "+91 96292 62608",
    specialty: "Cost Accounting, Virtual CFO & Management Consulting",
  },
];

export type CalendarItemType = "APPOINTMENT" | "TASK_DEADLINE" | "SERVICE_DEADLINE" | "FOLLOW_UP";

export interface UnifiedCalendarEvent {
  id: string;
  title: string;
  type: CalendarItemType;
  start: string; // ISO string
  end?: string; // ISO string
  allDay?: boolean;
  status?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  clientName?: string;
  clientId?: string;
  staffName?: string;
  staffId?: string;
  notes?: string;
  meetingLink?: string;
  referenceUrl?: string;
  meta?: Record<string, any>;
}
