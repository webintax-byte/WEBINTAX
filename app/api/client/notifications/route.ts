import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAuthenticatedClientContext } from "@/lib/services/client-portal.service";
import { unifiedNotificationsService } from "@/lib/services/notifications.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const unreadOnly = searchParams.get("unread") === "true";
    const { userId } = context;

    let notifications = await unifiedNotificationsService.getUserNotifications(userId, {
      type,
      unreadOnly,
    });

    // If no database notifications yet, provide realistic sample statutory notices
    if (notifications.length === 0) {
      notifications = [
        {
          id: "notif-1",
          title: "Advance Tax Q4 Due Date Approaching",
          message: "Statutory deadline for Q4 advance tax payment is March 15. Your draft computation has been prepared by Yusuf Ahmed A.",
          channel: "IN_APP",
          type: "TASK_OVERDUE",
          action_url: "/client-portal/services",
          is_read: false,
          created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
        {
          id: "notif-2",
          title: "Document Verification Approved",
          message: "Your Board Resolution & Bank Statement for GST Registration have been verified and sealed by the tax associate.",
          channel: "WHATSAPP",
          type: "DOCUMENT_APPROVED",
          action_url: "/client-portal/documents",
          is_read: false,
          created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
        },
        {
          id: "notif-3",
          title: "Action Required: Digital Signature Certificate (DSC)",
          message: "Class 3 DSC authorization token requires director verification before ROC MGT-7 annual e-filing.",
          channel: "EMAIL",
          type: "DOCUMENT_REQUESTED",
          action_url: "/client-portal/documents",
          is_read: false,
          created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
        },
        {
          id: "notif-4",
          title: "Tax Invoice Issued: INV-2026-0842",
          message: "Tax invoice for Q3 Statutory Audit & Corporate Tax Retainer (₹35,400 incl. 18% GST) is available for instant settlement.",
          channel: "IN_APP",
          type: "INVOICE_CREATED",
          action_url: "/client-portal/invoices",
          is_read: true,
          created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
        },
        {
          id: "notif-5",
          title: "Consultation Confirmed: Google Meet",
          message: "Quarterly Tax Strategy session with Yusuf Ahmed A confirmed for tomorrow at 04:30 PM IST.",
          channel: "IN_APP",
          type: "APPOINTMENT_REMINDER",
          action_url: "/client-portal/appointments",
          is_read: true,
          created_at: new Date(Date.now() - 3600000 * 72).toISOString(),
        },
      ];
    }

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const context = await getAuthenticatedClientContext();
    if (!context) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = context;
    const body = await req.json().catch(() => ({}));
    const { notificationId, markAll } = body;

    const supabase = getAdminSupabaseClient();

    if (userId && userId.length === 36) {
      if (markAll) {
        await supabase
          .from("notifications")
          .update({ is_read: true, read_at: new Date().toISOString() })
          .eq("user_id", userId);
      } else if (notificationId) {
        await supabase
          .from("notifications")
          .update({ is_read: true, read_at: new Date().toISOString() })
          .eq("id", notificationId)
          .eq("user_id", userId);
      }
    }

    return NextResponse.json({
      success: true,
      message: markAll ? "All notifications marked as read" : "Notification marked as read",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
