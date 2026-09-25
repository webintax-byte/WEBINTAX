import { NotificationType, WhatsAppPayloadResult } from "@/types/notifications";

export interface WhatsAppMessageOptions {
  phoneNumber: string;
  clientName?: string;
  type: NotificationType;
  customMessage?: string;
  data?: Record<string, any>;
}

export class WhatsAppService {
  private apiToken: string | undefined;
  private phoneNumberId: string | undefined;
  private businessAccountId: string | undefined;

  constructor() {
    this.apiToken = process.env.WHATSAPP_API_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID;
  }

  /**
   * Sanitizes phone number to standard international format without symbols
   */
  public sanitizePhoneNumber(phone: string): string {
    if (!phone) return "";
    let cleaned = phone.replace(/[^\d+]/g, "");
    if (cleaned.startsWith("+")) {
      cleaned = cleaned.substring(1);
    }
    // Default to India (91) if 10 digits
    if (cleaned.length === 10) {
      cleaned = `91${cleaned}`;
    }
    return cleaned;
  }

  /**
   * Checks whether WhatsApp Business API is live configured
   */
  public getStatus(): {
    isApiConfigured: boolean;
    provider: "WhatsApp Cloud API (Live)" | "WhatsApp Click-to-Chat (V1 Active)";
    phoneNumberId?: string;
    notice: string;
  } {
    const isConfigured = !!(
      this.apiToken &&
      !this.apiToken.includes("your_token") &&
      this.phoneNumberId &&
      !this.phoneNumberId.includes("your_phone_id")
    );

    return {
      isApiConfigured: isConfigured,
      provider: isConfigured
        ? "WhatsApp Cloud API (Live)"
        : "WhatsApp Click-to-Chat (V1 Active)",
      phoneNumberId: isConfigured ? this.phoneNumberId : undefined,
      notice: isConfigured
        ? "Direct Meta WhatsApp Cloud API is configured."
        : "Version 1 Click-to-Chat active. WhatsApp Business API ready to connect.",
    };
  }

  /**
   * Formats a professional notification message for WhatsApp
   */
  public formatMessage(
    type: NotificationType,
    clientName: string = "Valued Client",
    data: Record<string, any> = {},
    customMessage?: string
  ): string {
    if (customMessage) {
      return `*WEBINTAX Advisory Alert*\n\nDear ${clientName},\n\n${customMessage}\n\n—\n*WEBINTAX Tax & Business Consultancy*\n📞 +91 9087 632001 | 🌐 webintax.com`;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://webintax.com";

    switch (type) {
      case "NEW_LEAD":
        return `*🔔 WEBINTAX Inbound Lead Notification*\n\nClient: *${clientName}*\nService: *${data.service || "Advisory"}*\nContact: *${data.phone || "N/A"}*\n\nPlease log into the Admin CRM to assign and follow up:\n🔗 ${appUrl}/admin/leads`;

      case "NEW_CLIENT":
        return `*🎉 Welcome to WEBINTAX, ${clientName}!* \n\nYour digital tax & compliance portal account is now active. Access your file, track filings, and upload records anytime:\n🔗 ${appUrl}/client-portal/dashboard\n\nAdvisory Partner: *${data.partnerName || "Yusuf Ahmed A"}*\n\nFeel free to message us here for assistance!`;

      case "DOCUMENT_REQUESTED":
      case "CORRECTION_REQUIRED":
        return `*📑 Action Required: Document Request — WEBINTAX*\n\nDear *${clientName}*,\n\nOur compliance desk requires: *${data.documentName || "Statutory Document"}* for your *${data.serviceName || "filing"}*.\n\nTarget Date: *${data.deadline || "Immediate"}*\n${data.reason ? `Note: _${data.reason}_\n` : ""}Upload directly via your portal:\n🔗 ${appUrl}/client-portal/documents\n\n— WEBINTAX Compliance Team`;

      case "DOCUMENT_APPROVED":
        return `*✅ Document Verified & Approved — WEBINTAX*\n\nDear *${clientName}*,\n\nYour document *${data.documentName || "Compliance Record"}* has been verified and safely lodged into your secure vault.\n\nView Vault: ${appUrl}/client-portal/documents`;

      case "DOCUMENT_REJECTED":
        return `*⚠️ Document Correction Required — WEBINTAX*\n\nDear *${clientName}*,\n\nYour uploaded document *${data.documentName || "Document"}* could not be processed.\n*Reason:* ${data.reason || "Illegible scan or signature required"}.\n\nPlease upload the corrected file:\n🔗 ${appUrl}/client-portal/documents`;

      case "APPOINTMENT_REMINDER":
        return `*📅 Appointment Reminder — WEBINTAX*\n\nDear *${clientName}*,\n\nReminder for your upcoming session:\n• Topic: *${data.appointmentType || "Tax Advisory Session"}*\n• Time: *${data.appointmentDate || "Tomorrow"} at ${data.appointmentTime || "11:00 AM IST"}*\n• Lead: *${data.staffName || "Yusuf Ahmed A"}*\n• Link/Location: ${data.meetLink || "Google Meet"}\n\nReply to this message if you need to reschedule.`;

      case "INVOICE_CREATED":
        return `*🧾 Tax Invoice Notification — WEBINTAX*\n\nDear *${clientName}*,\n\nYour WEBINTAX invoice *${data.invoiceNumber || "INV-2026-001"}* for *${data.totalAmount || "₹15,000"}* is ready. Please contact WEBINTAX to arrange payment.\n\n• Due Date: *${data.dueDate || "Within 15 Days"}*\n• View Invoice Details: ${appUrl}/client-portal/invoices\n\nPayment is handled manually. Our accounts team will record and issue your verified receipt upon settlement.`;

      case "PAYMENT_RECEIVED":
        return `*💳 Payment Receipt Acknowledged — WEBINTAX*\n\nDear *${clientName}*,\n\nWe have recorded your manual payment of *${data.paidAmount || data.amount || "₹15,000"}* (Receipt: *${data.receiptNumber || "REC-MANUAL"}*).\n\nThank you for choosing WEBINTAX! Download your e-receipt: ${appUrl}/client-portal/payments`;

      case "SERVICE_COMPLETED":
        return `*🎉 Engagement Completed — WEBINTAX*\n\nDear *${clientName}*,\n\nYour engagement *${data.serviceName || "Statutory Filing"}* is complete!\n• Acknowledgment / ARN: *${data.ackNumber || data.arnNumber || "Verified"}*\n\nDownload formal documents: ${appUrl}/client-portal/services`;

      case "TASK_ASSIGNED":
      case "TASK_OVERDUE":
        return `*⚡ Practice Task Alert — WEBINTAX*\n\nTask: *${data.taskTitle || "Compliance Task"}*\nClient: *${clientName}*\nPriority: *${data.priority || "High"}*\nDeadline: *${data.deadline || "Today"}*\n\nOpen Workspace: ${appUrl}/admin/tasks`;

      default:
        return `*🔔 WEBINTAX Practice Update*\n\nDear *${clientName}*,\n\n${data.message || "You have an update on your tax & compliance portal."}\n\n🔗 ${appUrl}/client-portal/dashboard`;
    }
  }

  /**
   * Generates a Click-to-Chat WhatsApp URL
   */
  public generateClickToChat(options: WhatsAppMessageOptions): WhatsAppPayloadResult {
    const cleanPhone = this.sanitizePhoneNumber(options.phoneNumber);
    const message = this.formatMessage(
      options.type,
      options.clientName,
      options.data,
      options.customMessage
    );
    const encodedText = encodeURIComponent(message);
    const clickToChatUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;

    const { isApiConfigured } = this.getStatus();

    return {
      phoneNumber: cleanPhone,
      message,
      clickToChatUrl,
      isApiConfigured,
    };
  }

  /**
   * Sends direct WhatsApp message via Cloud API if configured, or returns Click-to-chat payload
   */
  public async dispatchWhatsApp(
    options: WhatsAppMessageOptions
  ): Promise<{
    success: boolean;
    mode: "cloud_api" | "click_to_chat";
    url?: string;
    messageId?: string;
    error?: string;
  }> {
    const payload = this.generateClickToChat(options);

    if (payload.isApiConfigured && this.apiToken && this.phoneNumberId) {
      try {
        const response = await fetch(
          `https://graph.facebook.com/v18.0/${this.phoneNumberId}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${this.apiToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: payload.phoneNumber,
              type: "text",
              text: { body: payload.message },
            }),
          }
        );

        const data = await response.json();
        if (!response.ok) {
          console.warn("[WhatsAppService] Cloud API Error:", data);
          return {
            success: true, // Graceful fallback to click-to-chat
            mode: "click_to_chat",
            url: payload.clickToChatUrl,
            error: data.error?.message,
          };
        }

        return {
          success: true,
          mode: "cloud_api",
          messageId: data.messages?.[0]?.id,
        };
      } catch (err: any) {
        console.error("[WhatsAppService] Cloud API Network Error:", err);
        return {
          success: true,
          mode: "click_to_chat",
          url: payload.clickToChatUrl,
        };
      }
    }

    return {
      success: true,
      mode: "click_to_chat",
      url: payload.clickToChatUrl,
    };
  }
}

export const whatsappService = new WhatsAppService();
