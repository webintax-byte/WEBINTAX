import { NotificationType, EmailTemplateType } from "@/types/notifications";

export interface NotificationMeta {
  type: NotificationType;
  label: string;
  category: "CRM" | "Documents" | "Tasks" | "Appointments" | "Billing" | "Services";
  defaultSeverity: "info" | "success" | "warning" | "error" | "priority";
  defaultChannels: ("IN_APP" | "EMAIL" | "WHATSAPP")[];
  description: string;
  iconName: string;
}

export const NOTIFICATION_CATALOG: Record<string, NotificationMeta> = {
  NEW_LEAD: {
    type: "NEW_LEAD",
    label: "New Lead Inbound",
    category: "CRM",
    defaultSeverity: "priority",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Prospective corporate or individual client submitted an advisory enquiry.",
    iconName: "UserPlus",
  },
  NEW_CLIENT: {
    type: "NEW_CLIENT",
    label: "New Client Onboarded",
    category: "CRM",
    defaultSeverity: "success",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "New client profile activated with portal login access.",
    iconName: "UserCheck",
  },
  DOCUMENT_UPLOADED: {
    type: "DOCUMENT_UPLOADED",
    label: "Document Uploaded",
    category: "Documents",
    defaultSeverity: "info",
    defaultChannels: ["IN_APP"],
    description: "Client uploaded a compliance certificate, bank statement, or KYC record.",
    iconName: "UploadCloud",
  },
  DOCUMENT_APPROVED: {
    type: "DOCUMENT_APPROVED",
    label: "Document Approved",
    category: "Documents",
    defaultSeverity: "success",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Uploaded document verified, stamped, and approved by tax associate.",
    iconName: "FileCheck",
  },
  DOCUMENT_REJECTED: {
    type: "DOCUMENT_REJECTED",
    label: "Document Rejected",
    category: "Documents",
    defaultSeverity: "error",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Document rejected due to illegibility, invalid period, or mismatch.",
    iconName: "FileX",
  },
  CORRECTION_REQUIRED: {
    type: "CORRECTION_REQUIRED",
    label: "Correction Required",
    category: "Documents",
    defaultSeverity: "warning",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Uploaded file needs re-attestation or signature amendment.",
    iconName: "AlertTriangle",
  },
  TASK_ASSIGNED: {
    type: "TASK_ASSIGNED",
    label: "Task Assigned",
    category: "Tasks",
    defaultSeverity: "info",
    defaultChannels: ["IN_APP", "EMAIL"],
    description: "Internal engagement task assigned to partner or tax associate.",
    iconName: "CheckSquare",
  },
  TASK_OVERDUE: {
    type: "TASK_OVERDUE",
    label: "Task Overdue",
    category: "Tasks",
    defaultSeverity: "error",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Statutory task has breached internal SLA or statutory cut-off.",
    iconName: "ClockAlert",
  },
  APPOINTMENT_REMINDER: {
    type: "APPOINTMENT_REMINDER",
    label: "Appointment Reminder",
    category: "Appointments",
    defaultSeverity: "priority",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Upcoming consultation or strategy session starting soon.",
    iconName: "CalendarClock",
  },
  INVOICE_CREATED: {
    type: "INVOICE_CREATED",
    label: "Invoice Generated",
    category: "Billing",
    defaultSeverity: "info",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Tax invoice generated with GST breakdown. Payment arranged manually with WEBINTAX.",
    iconName: "Receipt",
  },
  PAYMENT_RECEIVED: {
    type: "PAYMENT_RECEIVED",
    label: "Payment Received",
    category: "Billing",
    defaultSeverity: "success",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Payment credited and e-receipt issued for client account.",
    iconName: "CreditCard",
  },
  DOCUMENT_REQUESTED: {
    type: "DOCUMENT_REQUESTED",
    label: "Document Requested",
    category: "Documents",
    defaultSeverity: "warning",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Practice requested specific statutory documents from client.",
    iconName: "FileQuestion",
  },
  SERVICE_COMPLETED: {
    type: "SERVICE_COMPLETED",
    label: "Service Completed",
    category: "Services",
    defaultSeverity: "success",
    defaultChannels: ["IN_APP", "EMAIL", "WHATSAPP"],
    description: "Engagement successfully completed with statutory acknowledgment.",
    iconName: "ShieldCheck",
  },
};

export const EMAIL_TEMPLATES_CONFIG: Record<
  EmailTemplateType,
  { name: string; description: string; defaultSubject: string }
> = {
  WELCOME: {
    name: "Client Onboarding Welcome",
    description: "Sent when a new client account is created with login credentials and portal guide.",
    defaultSubject: "Welcome to WEBINTAX — Your Professional Tax & Advisory Portal",
  },
  DOCUMENT_REQUEST: {
    name: "Statutory Document Request",
    description: "Requests specific missing or pending documents required for filing or audit.",
    defaultSubject: "Action Required: Documents Requested for Your Filing — WEBINTAX",
  },
  DOCUMENT_APPROVED: {
    name: "Document Verification Approved",
    description: "Confirms that an uploaded compliance record has been reviewed and verified.",
    defaultSubject: "Document Verified & Approved — WEBINTAX Compliance Vault",
  },
  DOCUMENT_REJECTED: {
    name: "Document Correction / Rejection Notice",
    description: "Notifies the client that a document was rejected with clear instructions for re-upload.",
    defaultSubject: "Action Required: Document Correction Requested — WEBINTAX",
  },
  INVOICE: {
    name: "Tax Invoice Notification",
    description: "Itemized tax invoice with CGST/SGST/IGST breakdown and manual payment instructions.",
    defaultSubject: "Tax Invoice from WEBINTAX — {invoiceNumber}",
  },
  PAYMENT_CONFIRMATION: {
    name: "Payment Acknowledgment Receipt",
    description: "Receipt confirming realization of invoice settlement with balance details.",
    defaultSubject: "Payment Receipt Acknowledgment — WEBINTAX ({receiptNumber})",
  },
  SERVICE_COMPLETED: {
    name: "Service Engagement Completed",
    description: "Formal completion certificate and statutory filing acknowledgment.",
    defaultSubject: "Engagement Completed: {serviceName} — WEBINTAX",
  },
  APPOINTMENT_REMINDER: {
    name: "Consultation Appointment Reminder",
    description: "Reminder with meeting link, location, partner name, and scheduled time.",
    defaultSubject: "Upcoming Appointment Reminder: {appointmentType} — WEBINTAX",
  },
};
