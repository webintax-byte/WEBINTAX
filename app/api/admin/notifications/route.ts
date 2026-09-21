import { NextRequest, NextResponse } from "next/server";
import { unifiedNotificationsService } from "@/lib/services/notifications.service";
import { emailService } from "@/lib/services/email/email.service";
import { whatsappService } from "@/lib/services/whatsapp.service";
import { NotificationType, NotificationChannel } from "@/types/notifications";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const unreadOnly = searchParams.get("unread") === "true";
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 50;

    const notifications = await unifiedNotificationsService.getAdminNotifications({
      type,
      unreadOnly,
      limit,
    });

    const unreadCount = notifications.filter((n) => !n.is_read).length;
    const emailStatus = emailService.getProviderStatus();
    const whatsappStatus = whatsappService.getStatus();

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
      providers: {
        email: emailStatus,
        whatsapp: whatsappStatus,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      message,
      type = "NEW_LEAD",
      channel = ["IN_APP"],
      action_url,
      user_id,
      recipient_email,
      recipient_phone,
      recipient_name,
      template_type,
      template_data,
    } = body;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: "Title and message are required." },
        { status: 400 }
      );
    }

    const result = await unifiedNotificationsService.dispatchNotification({
      title,
      message,
      type: type as NotificationType,
      channel: channel as NotificationChannel | NotificationChannel[],
      actionUrl: action_url,
      userId: user_id,
      recipientEmail: recipient_email,
      recipientPhone: recipient_phone,
      recipientName: recipient_name,
      templateType: template_type,
      templateData: template_data,
    });

    return NextResponse.json({
      success: true,
      result,
      message: "Notification dispatched successfully",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { id, markAllRead } = body;

    if (markAllRead) {
      await unifiedNotificationsService.markAllAsRead();
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (id) {
      await unifiedNotificationsService.markAsRead(id);
      return NextResponse.json({ success: true, message: "Notification marked as read" });
    }

    return NextResponse.json(
      { success: false, error: "Notification ID or markAllRead is required" },
      { status: 400 }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
