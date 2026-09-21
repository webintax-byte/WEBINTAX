export type NotificationChannel = "IN_APP" | "EMAIL" | "WHATSAPP" | "SMS";

export type NotificationType =
  | "NEW_LEAD"
  | "NEW_CLIENT"
  | "DOCUMENT_UPLOADED"
  | "DOCUMENT_APPROVED"
  | "DOCUMENT_REJECTED"
  | "CORRECTION_REQUIRED"
  | "TASK_ASSIGNED"
  | "TASK_OVERDUE"
  | "APPOINTMENT_REMINDER"
  | "INVOICE_CREATED"
  | "PAYMENT_RECEIVED"
  | "DOCUMENT_REQUESTED"
  | "SERVICE_COMPLETED"
  // Legacy / Fallback aliases
  | "COMPLIANCE"
  | "DOCUMENT"
  | "BILLING"
  | "LEAD"
  | "GENERAL"
  | "compliance_due_date"
  | "document_status_update"
  | "task_progress"
  | "invoice_generated"
  | "appointment_reminder"
  | "security_alert";

export type EmailTemplateType =
  | "WELCOME"
  | "DOCUMENT_REQUEST"
  | "DOCUMENT_APPROVED"
  | "DOCUMENT_REJECTED"
  | "INVOICE"
  | "PAYMENT_CONFIRMATION"
  | "SERVICE_COMPLETED"
  | "APPOINTMENT_REMINDER";

export interface NotificationItem {
  id: string;
  user_id?: string;
  userId?: string;
  title: string;
  message: string;
  channel: NotificationChannel | string;
  type: NotificationType;
  action_url?: string;
  actionUrl?: string;
  is_read: boolean;
  isRead?: boolean;
  read_at?: string;
  metadata?: Record<string, any>;
  created_at: string;
  createdAt?: string;
}

export interface NotificationDispatchParams {
  userId?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  title: string;
  message: string;
  type: NotificationType;
  channel?: NotificationChannel | NotificationChannel[];
  actionUrl?: string;
  templateType?: EmailTemplateType;
  templateData?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface EmailRenderResult {
  subject: string;
  html: string;
  text: string;
}

export interface WhatsAppPayloadResult {
  phoneNumber: string;
  message: string;
  clickToChatUrl: string;
  isApiConfigured: boolean;
}
