import { NextRequest, NextResponse } from "next/server";
import { emailService } from "@/lib/services/email/email.service";
import { whatsappService } from "@/lib/services/whatsapp.service";
import {
  EMAIL_TEMPLATES_CONFIG,
  NOTIFICATION_CATALOG,
} from "@/lib/constants/notifications-config";
import { EmailTemplateType, NotificationType } from "@/types/notifications";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const templateType = (searchParams.get("template") || "WELCOME") as EmailTemplateType;
    const notificationType = (searchParams.get("notif_type") || "NEW_CLIENT") as NotificationType;
    const clientName = searchParams.get("client_name") || "TechCorp Solutions LLP";
    const phone = searchParams.get("phone") || "919876543210";

    const sampleData: Record<string, any> = {
      clientName,
      name: clientName,
      email: "finance@techcorp.in",
      partnerName: "Yusuf Ahmed A",
      companyName: "TechCorp Solutions LLP",
      documentName: "Form 26AS & Bank Statement Q4",
      serviceName: "Statutory Tax Audit & Return Filing",
      deadline: "15th March 2026",
      instructions: "Ensure both pages are signed with organizational DSC.",
      reason: "Missing director digital signature on Annexure B.",
      invoiceNumber: "INV-2026-8894",
      totalAmount: "₹47,200 (incl. 18% GST)",
      dueDate: "15 Business Days",
      receiptNumber: "REC-2026-0914",
      paidAmount: "₹47,200",
      paymentMethod: "NEFT / Instant UPI",
      ackNumber: "ARN-GST-2026-904128",
      appointmentType: "Quarterly Tax Strategy Consultation",
      appointmentDate: "Wednesday, 25 March 2026",
      appointmentTime: "04:30 PM IST",
      staffName: "Yusuf Ahmed A",
      location: "Google Meet / Video Advisory",
      meetLink: "https://meet.google.com/webintax-consult",
    };

    // Render email template preview
    const emailPreview = emailService.renderTemplate(templateType, sampleData);

    // Render WhatsApp click-to-chat preview
    const whatsappPreview = whatsappService.generateClickToChat({
      phoneNumber: phone,
      clientName,
      type: notificationType,
      data: sampleData,
    });

    return NextResponse.json({
      success: true,
      availableEmailTemplates: EMAIL_TEMPLATES_CONFIG,
      availableNotificationTypes: NOTIFICATION_CATALOG,
      emailPreview,
      whatsappPreview,
      providers: {
        email: emailService.getProviderStatus(),
        whatsapp: whatsappService.getStatus(),
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
