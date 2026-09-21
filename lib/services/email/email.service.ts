import { EmailTemplateType, EmailRenderResult } from "@/types/notifications";
import { renderEmailTemplate } from "./email-templates";

export interface EmailDispatchOptions {
  to: string;
  subject?: string;
  html?: string;
  text?: string;
  from?: string;
  templateType?: EmailTemplateType;
  templateData?: Record<string, any>;
}

export interface EmailDispatchResponse {
  success: boolean;
  provider: "resend" | "mock" | "unconfigured";
  messageId?: string;
  error?: string;
}

export class EmailService {
  private resendApiKey: string | undefined;
  private defaultFrom: string;

  constructor() {
    this.resendApiKey = process.env.RESEND_API_KEY;
    this.defaultFrom =
      process.env.EMAIL_FROM || "WEBINTAX Advisory <advisory@webintax.com>";
  }

  public getProviderStatus(): {
    isConfigured: boolean;
    provider: string;
    fromEmail: string;
  } {
    const isConfigured = !!(
      this.resendApiKey &&
      !this.resendApiKey.includes("your_api_key") &&
      this.resendApiKey.startsWith("re_")
    );
    return {
      isConfigured,
      provider: isConfigured ? "Resend (Live API)" : "Simulated Local Dispatch (Mock Provider)",
      fromEmail: this.defaultFrom,
    };
  }

  public renderTemplate(
    templateType: EmailTemplateType,
    data: Record<string, any>
  ): EmailRenderResult {
    return renderEmailTemplate(templateType, data);
  }

  public async sendEmail(
    options: EmailDispatchOptions
  ): Promise<EmailDispatchResponse> {
    const { to, from = this.defaultFrom, templateType, templateData = {} } = options;

    let finalSubject = options.subject;
    let finalHtml = options.html;
    let finalText = options.text;

    if (templateType) {
      const rendered = this.renderTemplate(templateType, templateData);
      finalSubject = finalSubject || rendered.subject;
      finalHtml = finalHtml || rendered.html;
      finalText = finalText || rendered.text;
    }

    if (!finalSubject || !finalHtml) {
      return {
        success: false,
        provider: "unconfigured",
        error: "Missing email subject or content.",
      };
    }

    const isLiveResend = !!(
      this.resendApiKey &&
      !this.resendApiKey.includes("your_api_key") &&
      this.resendApiKey.startsWith("re_")
    );

    if (isLiveResend && this.resendApiKey) {
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [to],
            subject: finalSubject,
            html: finalHtml,
            text: finalText,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          console.warn("[EmailService] Resend API error:", data);
          return {
            success: false,
            provider: "resend",
            error: data.message || "Resend API error",
          };
        }

        return {
          success: true,
          provider: "resend",
          messageId: data.id,
        };
      } catch (err: any) {
        console.error("[EmailService] Failed to send via Resend:", err);
        return {
          success: false,
          provider: "resend",
          error: err.message,
        };
      }
    }

    // Mock / Development simulated dispatch
    const mockId = `mock_mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    console.log(
      `[EmailService:Mock] Dispatched email to ${to} | Subject: "${finalSubject}" | ID: ${mockId}`
    );

    return {
      success: true,
      provider: "mock",
      messageId: mockId,
    };
  }
}

export const emailService = new EmailService();
