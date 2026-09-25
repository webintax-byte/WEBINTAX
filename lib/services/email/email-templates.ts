import { EmailTemplateType, EmailRenderResult } from "@/types/notifications";

const BASE_STYLES = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1e293b;
  line-height: 1.6;
  background-color: #f8fafc;
  margin: 0;
  padding: 0;
`;

function renderLayout(content: string, preheader: string = "WEBINTAX — Tax Consultancy & Business Support"): string {
  const currentYear = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WEBINTAX Advisory</title>
  <style>
    body { ${BASE_STYLES} }
    .container { max-width: 600px; margin: 24px auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { background: #0B192C; padding: 28px 32px; text-align: left; border-bottom: 3px solid #E0115F; }
    .header h1 { color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { color: #94a3b8; margin: 4px 0 0 0; font-size: 12px; font-weight: 500; }
    .body { padding: 32px; }
    .footer { background: #f1f5f9; padding: 24px 32px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-bottom: 12px; }
    .badge-primary { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
    .badge-success { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-warning { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
    .badge-error { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .btn { display: inline-block; padding: 12px 24px; background: #0B192C; color: #ffffff !important; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 13px; margin: 16px 0; }
    .btn:hover { background: #1E293B; }
    .card-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0; font-size: 13px; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e2e8f0; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { color: #64748b; font-weight: 500; }
    .detail-value { color: #0f172a; font-weight: 700; }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${preheader}
  </div>
  <div class="container">
    <div class="header">
      <h1>WEBINTAX</h1>
      <p>Tax Consultancy • Business Support • GST & Corporate Compliance</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: #334155;">WEBINTAX Financial & Statutory Advisory Services</p>
      <p style="margin: 0 0 6px 0;">Partners: Yusuf Ahmed A • Praveen Vijayan • Aaqib Musthafa CMA.,</p>
      <p style="margin: 0;">Vellore • Katpadi • Chennai • Contact: info@webintax.com | +91 9087 632001</p>
      <p style="margin: 10px 0 0 0; font-size: 10px; color: #94a3b8;">© ${currentYear} WEBINTAX. All statutory compliance rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

export function renderEmailTemplate(
  templateType: EmailTemplateType,
  data: Record<string, any>
): EmailRenderResult {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3002";
  const clientName = data.clientName || data.name || "Valued Client";

  switch (templateType) {
    case "WELCOME": {
      const subject = `Welcome to WEBINTAX Portal, ${clientName}`;
      const portalUrl = data.portalUrl || `${appUrl}/client-portal/dashboard`;
      const htmlContent = `
        <span class="badge badge-primary">Account Activated</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Welcome to WEBINTAX Client Portal</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          Your official client account has been provisioned on the WEBINTAX digital advisory platform. You can now securely manage your GST filings, Income Tax returns, statutory document vault, invoices, and consult with our professional tax consultants.
        </p>
        <div class="card-box">
          <div style="font-weight: 700; color: #0f172a; margin-bottom: 8px;">Your Account Summary:</div>
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Registered Email:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.email || "Your primary email"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Assigned Engagement Partner:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.partnerName || "Yusuf Ahmed A"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Entity / Business Name:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.companyName || "Private Retainer"}</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${portalUrl}" class="btn">Access Client Portal</a>
        </div>
        <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
          For instant support, WhatsApp our practice desk or reply directly to this email.
        </p>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, "Welcome to WEBINTAX Client Advisory Portal"),
        text: `Welcome to WEBINTAX, ${clientName}! Your client portal account is active. Log in at ${portalUrl} to manage your filings and documents.`,
      };
    }

    case "DOCUMENT_REQUEST": {
      const docName = data.documentName || data.title || "Statutory Document";
      const deadline = data.deadline || "Within 3 Business Days";
      const subject = `Action Required: Document Requested — ${docName}`;
      const uploadUrl = data.uploadUrl || `${appUrl}/client-portal/documents`;
      const htmlContent = `
        <span class="badge badge-warning">Action Required</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Statutory Document Request</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          Our compliance team requires the following document to proceed with your ongoing statutory filing or audit review:
        </p>
        <div class="card-box" style="border-left: 4px solid #b45309;">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Document Requested:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; text-align: right;">${docName}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Service Engagement:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.serviceName || "Statutory Compliance"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Target Submission Date:</td><td style="padding: 4px 0; font-weight: 700; color: #b91c1c; text-align: right;">${deadline}</td></tr>
            ${data.instructions ? `<tr><td colspan="2" style="padding: 8px 0 0 0; color: #475569; border-top: 1px dashed #cbd5e1; font-style: italic;">Note: ${data.instructions}</td></tr>` : ""}
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${uploadUrl}" class="btn">Upload to Secure Vault</a>
        </div>
        <p style="font-size: 12px; color: #64748b;">
          Please ensure the document is clear, signed/stamped if applicable, and in PDF/JPG format under 15MB.
        </p>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Document required for filing: ${docName}`),
        text: `Action Required for ${clientName}: Please upload ${docName} before ${deadline} via ${uploadUrl}.`,
      };
    }

    case "DOCUMENT_APPROVED": {
      const docName = data.documentName || data.title || "Compliance Record";
      const subject = `Document Approved & Verified — ${docName}`;
      const portalUrl = data.portalUrl || `${appUrl}/client-portal/documents`;
      const htmlContent = `
        <span class="badge badge-success">Verified & Sealed</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Document Successfully Approved</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          We have verified and accepted your uploaded compliance document:
        </p>
        <div class="card-box" style="border-left: 4px solid #059669;">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Document Name:</td><td style="padding: 4px 0; font-weight: 800; color: #047857; text-align: right;">${docName}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Verified By:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.verifiedBy || "Tax Associate Desk"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Verification Date:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${new Date().toLocaleDateString("en-IN")}</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${portalUrl}" class="btn">View in Document Vault</a>
        </div>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Document approved: ${docName}`),
        text: `Great news ${clientName}! Your document ${docName} has been verified and approved by the WEBINTAX tax team.`,
      };
    }

    case "DOCUMENT_REJECTED": {
      const docName = data.documentName || data.title || "Uploaded Document";
      const reason = data.reason || data.remarks || "Illegible scan / missing signature on page 2";
      const subject = `Action Required: Document Correction Requested — ${docName}`;
      const uploadUrl = data.uploadUrl || `${appUrl}/client-portal/documents`;
      const htmlContent = `
        <span class="badge badge-error">Correction Required</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Document Needs Amendment</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          During our verification of <strong>${docName}</strong>, our compliance team identified a discrepancy that prevents regulatory submission.
        </p>
        <div class="card-box" style="border-left: 4px solid #b91c1c; background: #fff5f5;">
          <div style="font-weight: 700; color: #991b1b; margin-bottom: 6px;">Reason for Rejection / Required Correction:</div>
          <p style="margin: 0; color: #7f1d1d; font-size: 13px; font-weight: 500;">${reason}</p>
        </div>
        <div style="text-align: center;">
          <a href="${uploadUrl}" class="btn">Re-upload Corrected Document</a>
        </div>
        <p style="font-size: 12px; color: #64748b;">
          If you have questions regarding this requirement, contact your assigned partner directly.
        </p>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Document correction needed: ${docName}`),
        text: `Action Required for ${clientName}: Document ${docName} requires correction. Reason: ${reason}. Re-upload at ${uploadUrl}.`,
      };
    }

    case "INVOICE": {
      const invoiceNumber = data.invoiceNumber || "INV-2026-001";
      const totalAmount = data.totalAmount || "₹15,000";
      const dueDate = data.dueDate || "15 Days";
      const subject = `Tax Invoice ${invoiceNumber} from WEBINTAX — ${totalAmount}`;
      const invoiceUrl = data.invoiceUrl || `${appUrl}/client-portal/invoices`;
      const htmlContent = `
        <span class="badge badge-primary">Tax Invoice</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Tax Invoice Generated</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          Your WEBINTAX invoice is ready. Please contact WEBINTAX to arrange payment.
        </p>
        <div class="card-box">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Invoice Number:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; text-align: right;">${invoiceNumber}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Invoice Amount:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; font-size: 15px; text-align: right;">${totalAmount}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Due Date:</td><td style="padding: 4px 0; font-weight: 700; color: #b91c1c; text-align: right;">${dueDate}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">GST Treatment:</td><td style="padding: 4px 0; font-weight: 500; text-align: right;">18% GST Breakdown Included</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${invoiceUrl}" class="btn">View Invoice Details</a>
        </div>
        <p style="font-size: 12px; color: #64748b; margin-top: 16px;">
          All payments are handled manually. To arrange settlement via Bank Transfer (NEFT/RTGS), UPI, or Cheque, please contact our desk at +91 9087 632001 or info@webintax.com.
        </p>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Tax Invoice ${invoiceNumber}: ${totalAmount}`),
        text: `Dear ${clientName}, your WEBINTAX invoice ${invoiceNumber} for ${totalAmount} is ready. Please contact WEBINTAX to arrange payment. View invoice: ${invoiceUrl}.`,
      };
    }

    case "PAYMENT_CONFIRMATION": {
      const receiptNumber = data.receiptNumber || `REC-${Date.now().toString().slice(-6)}`;
      const paidAmount = data.paidAmount || data.amount || "₹15,000";
      const subject = `Payment Acknowledged — Receipt ${receiptNumber}`;
      const portalUrl = data.portalUrl || `${appUrl}/client-portal/invoices`;
      const htmlContent = `
        <span class="badge badge-success">Payment Credited</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Payment Receipt Confirmation</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          We gratefully acknowledge receipt of your payment for professional advisory services.
        </p>
        <div class="card-box" style="border-left: 4px solid #059669;">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Receipt Number:</td><td style="padding: 4px 0; font-weight: 800; color: #047857; text-align: right;">${receiptNumber}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Amount Paid:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; font-size: 15px; text-align: right;">${paidAmount}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Payment Method:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.paymentMethod || "Bank Transfer / UPI"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Date & Time:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${new Date().toLocaleString("en-IN")}</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${portalUrl}" class="btn">Download E-Receipt</a>
        </div>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Payment receipt ${receiptNumber} confirmed: ${paidAmount}`),
        text: `Thank you ${clientName}! Payment of ${paidAmount} acknowledged (Receipt ${receiptNumber}). Download receipt: ${portalUrl}.`,
      };
    }

    case "SERVICE_COMPLETED": {
      const serviceName = data.serviceName || "Statutory Filing & Advisory";
      const ackNumber = data.ackNumber || data.arnNumber || `ACK-${Date.now().toString().slice(-8)}`;
      const subject = `Service Completed: ${serviceName} — WEBINTAX`;
      const portalUrl = data.portalUrl || `${appUrl}/client-portal/services`;
      const htmlContent = `
        <span class="badge badge-success">Filing Completed</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Engagement Successfully Completed</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          We are pleased to inform you that your statutory engagement has been completed and formally lodged with the regulatory department.
        </p>
        <div class="card-box" style="border-left: 4px solid #059669;">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Service Engagement:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; text-align: right;">${serviceName}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Statutory Acknowledgment / ARN:</td><td style="padding: 4px 0; font-weight: 800; color: #047857; text-align: right;">${ackNumber}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Lead Partner:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.partnerName || "Yusuf Ahmed A"}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Completion Date:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${new Date().toLocaleDateString("en-IN")}</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${portalUrl}" class="btn">Download Final Deliverables & ARN</a>
        </div>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Filing completed for ${serviceName}`),
        text: `Service Completed for ${clientName}: ${serviceName} is complete with ARN ${ackNumber}. Download files: ${portalUrl}.`,
      };
    }

    case "APPOINTMENT_REMINDER": {
      const apptType = data.appointmentType || "Tax Advisory & Strategy Session";
      const apptDate = data.appointmentDate || "Tomorrow";
      const apptTime = data.appointmentTime || "11:00 AM IST";
      const staffName = data.staffName || "Yusuf Ahmed A";
      const meetLink = data.meetLink || "https://meet.google.com/webintax-consult";
      const subject = `Reminder: Upcoming Appointment — ${apptType} (${apptDate} at ${apptTime})`;
      const htmlContent = `
        <span class="badge badge-primary">Appointment Reminder</span>
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">Consultation Appointment Reminder</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">
          Dear <strong>${clientName}</strong>,
        </p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">
          This is a reminder for your upcoming consultation with our practice team:
        </p>
        <div class="card-box">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <tr><td style="padding: 4px 0; color: #64748b;">Consultation Topic:</td><td style="padding: 4px 0; font-weight: 800; color: #0B192C; text-align: right;">${apptType}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Date & Time:</td><td style="padding: 4px 0; font-weight: 800; color: #1d4ed8; text-align: right;">${apptDate} @ ${apptTime}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Advisory Lead:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${staffName}</td></tr>
            <tr><td style="padding: 4px 0; color: #64748b;">Location / Mode:</td><td style="padding: 4px 0; font-weight: 700; text-align: right;">${data.location || "Google Meet / Video Conference"}</td></tr>
          </table>
        </div>
        <div style="text-align: center;">
          <a href="${meetLink}" class="btn">Join Video Consultation</a>
        </div>
        <p style="font-size: 12px; color: #64748b;">
          Please have your relevant books of accounts, GST returns, or notices ready for quick screen-sharing.
        </p>
      `;
      return {
        subject,
        html: renderLayout(htmlContent, `Appointment reminder: ${apptType} on ${apptDate} at ${apptTime}`),
        text: `Reminder for ${clientName}: Your ${apptType} with ${staffName} is scheduled for ${apptDate} at ${apptTime}. Join link: ${meetLink}.`,
      };
    }

    default: {
      const subject = data.title || "Statutory Notice from WEBINTAX";
      const htmlContent = `
        <h2 style="font-size: 20px; font-weight: 800; color: #0B192C; margin: 0 0 12px 0;">${data.title || "Practice Notification"}</h2>
        <p style="font-size: 14px; color: #334155; margin: 0 0 16px 0;">Dear <strong>${clientName}</strong>,</p>
        <p style="font-size: 13px; color: #475569; margin: 0 0 16px 0;">${data.message || "You have a new update regarding your compliance file."}</p>
        ${data.actionUrl ? `<div style="text-align: center;"><a href="${data.actionUrl}" class="btn">View Details</a></div>` : ""}
      `;
      return {
        subject,
        html: renderLayout(htmlContent, data.title || "WEBINTAX Notice"),
        text: `${data.title || "WEBINTAX Notification"}: ${data.message || ""}`,
      };
    }
  }
}
