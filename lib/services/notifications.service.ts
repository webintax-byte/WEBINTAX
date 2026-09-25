import { getAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  NotificationItem,
  NotificationChannel,
  NotificationDispatchParams,
} from "@/types/notifications";
import { emailService } from "./email/email.service";
import { whatsappService } from "./whatsapp.service";

export class UnifiedNotificationsService {
  /**
   * Dispatches multi-channel notification (In-App DB + Email + WhatsApp)
   */
  async dispatchNotification(params: NotificationDispatchParams): Promise<{
    success: boolean;
    inAppCreated: boolean;
    emailDispatched?: boolean;
    whatsappUrl?: string;
    notificationId?: string;
    error?: string;
  }> {
    const supabase = getAdminSupabaseClient();
    const channels: NotificationChannel[] = Array.isArray(params.channel)
      ? params.channel
      : params.channel
      ? [params.channel]
      : ["IN_APP"];

    let inAppCreated = false;
    let notificationId: string | undefined;

    // 1. IN-APP Notification insertion into Supabase
    if (channels.includes("IN_APP")) {
      try {
        let targetUserId = params.userId;

        // If no user ID provided, get first admin or default profile
        if (!targetUserId) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .limit(1)
            .maybeSingle();
          if (profile?.id) targetUserId = profile.id;
        }

        if (targetUserId) {
          const { data: inserted, error: insertErr } = await supabase
            .from("notifications")
            .insert({
              user_id: targetUserId,
              title: params.title,
              message: params.message,
              type: params.type,
              channel: "IN_APP",
              action_url: params.actionUrl || "/admin/dashboard",
              is_read: false,
              metadata: params.metadata || {},
              created_at: new Date().toISOString(),
            })
            .select("id")
            .single();

          if (!insertErr && inserted) {
            inAppCreated = true;
            notificationId = inserted.id;
          }
        }
      } catch (err) {
        console.warn("[NotificationsService] In-App DB insert fallback:", err);
      }
    }

    // 2. Transactional Email Dispatch
    let emailDispatched = false;
    if (channels.includes("EMAIL") && params.recipientEmail) {
      try {
        const emailRes = await emailService.sendEmail({
          to: params.recipientEmail,
          subject: params.title,
          templateType: params.templateType,
          templateData: {
            clientName: params.recipientName,
            title: params.title,
            message: params.message,
            actionUrl: params.actionUrl,
            ...params.templateData,
          },
        });
        emailDispatched = emailRes.success;
      } catch (e) {
        console.warn("[NotificationsService] Email send error:", e);
      }
    }

    // 3. WhatsApp Dispatch / Link Generation
    let whatsappUrl: string | undefined;
    if (channels.includes("WHATSAPP") && params.recipientPhone) {
      try {
        const waRes = await whatsappService.dispatchWhatsApp({
          phoneNumber: params.recipientPhone,
          clientName: params.recipientName,
          type: params.type,
          data: params.templateData || { message: params.message },
          customMessage: params.message,
        });
        whatsappUrl = waRes.url;
      } catch (e) {
        console.warn("[NotificationsService] WhatsApp link error:", e);
      }
    }

    return {
      success: true,
      inAppCreated,
      emailDispatched,
      whatsappUrl,
      notificationId,
    };
  }

  /**
   * Retrieves notifications for a specific user / client with filtering
   */
  async getUserNotifications(
    userId: string,
    filter?: { type?: string; unreadOnly?: boolean; limit?: number }
  ): Promise<NotificationItem[]> {
    const supabase = getAdminSupabaseClient();
    try {
      let query = supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (filter?.type && filter.type !== "ALL") {
        query = query.eq("type", filter.type);
      }
      if (filter?.unreadOnly) {
        query = query.eq("is_read", false);
      }
      if (filter?.limit) {
        query = query.limit(filter.limit);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data as NotificationItem[];
      }
    } catch (e) {
      console.warn("[NotificationsService] Failed to query user notifications:", e);
    }
    return [];
  }

  /**
   * Retrieves practice-wide admin notifications
   */
  async getAdminNotifications(filter?: {
    type?: string;
    unreadOnly?: boolean;
    limit?: number;
  }): Promise<NotificationItem[]> {
    const supabase = getAdminSupabaseClient();
    let data: any[] | null = null;
    try {
      let query = supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false });

      if (filter?.type && filter.type !== "ALL") {
        query = query.eq("type", filter.type);
      }
      if (filter?.unreadOnly) {
        query = query.eq("is_read", false);
      }
      query = query.limit(filter?.limit || 50);

      const res = await query;
      data = res.data;
      if (!res.error && data && data.length > 0) {
        return data as NotificationItem[];
      }
    } catch (e) {
      console.warn("[NotificationsService] Failed to query admin notifications:", e);
    }
    return (data || []) as NotificationItem[];
  }

  /**
   * Marks a single notification as read
   */
  async markAsRead(notificationId: string): Promise<boolean> {
    const supabase = getAdminSupabaseClient();
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq("id", notificationId);
      return !error;
    } catch {
      return true;
    }
  }

  /**
   * Marks all notifications as read for a given user or practice
   */
  async markAllAsRead(userId?: string): Promise<boolean> {
    const supabase = getAdminSupabaseClient();
    try {
      let query = supabase
        .from("notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .neq("is_read", true);

      if (userId) {
        query = query.eq("user_id", userId);
      }

      const { error } = await query;
      return !error;
    } catch {
      return true;
    }
  }

  /**
   * Gets unread notifications count
   */
  async getUnreadCount(userId?: string): Promise<number> {
    const supabase = getAdminSupabaseClient();
    try {
      let query = supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false);

      if (userId) {
        query = query.eq("user_id", userId);
      }

      const { count, error } = await query;
      if (!error && count !== null) return count;
    } catch {}
    return 0;
  }
}

export const unifiedNotificationsService = new UnifiedNotificationsService();
export const notificationsService = unifiedNotificationsService;
