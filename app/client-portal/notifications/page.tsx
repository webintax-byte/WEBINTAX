"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck,
  CreditCard,
  Video,
  ShieldCheck,
  Smartphone,
  Mail,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  channel: "IN_APP" | "WHATSAPP" | "EMAIL" | "SMS";
  type:
    | "compliance_due_date"
    | "document_status_update"
    | "task_progress"
    | "invoice_generated"
    | "appointment_reminder"
    | "security_alert"
    | string;
  action_url?: string;
  is_read: boolean;
  created_at: string;
}

export default function ClientNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<"ALL" | "UNREAD" | "DEADLINE" | "DOCUMENT" | "BILLING">("ALL");
  const [updating, setUpdating] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/client/notifications");
      const data = await res.json();
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id?: string, markAll = false) => {
    try {
      setUpdating(true);
      const res = await fetch("/api/client/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id, markAll }),
      });
      const data = await res.json();
      if (data.success) {
        if (markAll) {
          setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        } else if (id) {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
          );
        }
      }
    } catch (err) {
      console.error("Failed to mark notification read", err);
    } finally {
      setUpdating(false);
    }
  };

  const getChannelBadge = (channel: string) => {
    switch (channel) {
      case "WHATSAPP":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800">
            <Smartphone className="w-3 h-3" /> WhatsApp
          </span>
        );
      case "EMAIL":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-300 dark:border-sky-800">
            <Mail className="w-3 h-3" /> Email
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-300 dark:border-indigo-800">
            <Bell className="w-3 h-3" /> In-App Portal
          </span>
        );
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "compliance_due_date":
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "document_status_update":
        return <FileCheck className="w-5 h-5 text-emerald-500" />;
      case "invoice_generated":
        return <CreditCard className="w-5 h-5 text-blue-500" />;
      case "appointment_reminder":
        return <Video className="w-5 h-5 text-purple-500" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-slate-500" />;
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "UNREAD") return !n.is_read;
    if (activeFilter === "DEADLINE") return n.type === "compliance_due_date";
    if (activeFilter === "DOCUMENT") return n.type === "document_status_update";
    if (activeFilter === "BILLING") return n.type === "invoice_generated";
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <Bell className="w-4 h-4 text-indigo-400" />
            Statutory Alerts & Practice Notifications
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Notification Center</h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Real-time compliance alerts, filing acknowledgments, document verification states, and invoice updates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleMarkAsRead(undefined, true)}
            disabled={updating || unreadCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm transition-all shadow-md"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark All as Read
          </button>
          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
              activeFilter === "ALL"
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            All Alerts
            <span className="px-1.5 py-0.2 bg-slate-700 dark:bg-slate-300 text-white dark:text-slate-900 rounded-full text-[10px]">
              {notifications.length}
            </span>
          </button>

          <button
            onClick={() => setActiveFilter("UNREAD")}
            className={`px-3.5 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
              activeFilter === "UNREAD"
                ? "bg-amber-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            Unread
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded-full text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveFilter("DEADLINE")}
            className={`px-3.5 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all ${
              activeFilter === "DEADLINE"
                ? "bg-red-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            Deadlines & GST
          </button>

          <button
            onClick={() => setActiveFilter("DOCUMENT")}
            className={`px-3.5 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all ${
              activeFilter === "DOCUMENT"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            Documents
          </button>

          <button
            onClick={() => setActiveFilter("BILLING")}
            className={`px-3.5 py-1.5 rounded-xl font-medium text-xs sm:text-sm transition-all ${
              activeFilter === "BILLING"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            Invoices & Payments
          </button>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Showing {filteredNotifications.length} notifications
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500 mb-3" />
            <p className="text-sm">Fetching statutory notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
            <p className="font-semibold text-slate-800 dark:text-slate-200">You are all caught up!</p>
            <p className="text-xs text-slate-500 mt-1">
              No pending statutory notices or notifications matching your filter.
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start justify-between gap-4 ${
                notif.is_read
                  ? "border-slate-200 dark:border-slate-800 opacity-80"
                  : "border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/20 dark:bg-indigo-950/10 shadow-md ring-1 ring-indigo-500/10"
              }`}
            >
              <div className="flex items-start gap-4 flex-1">
                <div
                  className={`p-3 rounded-xl shrink-0 ${
                    notif.is_read
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      : "bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300"
                  }`}
                >
                  {getTypeIcon(notif.type)}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                      {notif.title}
                    </h3>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                    )}
                    {getChannelBadge(notif.channel)}
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(notif.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      at{" "}
                      {new Date(notif.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center sm:flex-col sm:items-end gap-2 shrink-0 self-end sm:self-center">
                {notif.action_url && (
                  <Link
                    href={notif.action_url}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-medium text-xs hover:bg-slate-800 dark:hover:bg-white transition-all shadow-xs"
                  >
                    Take Action
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}

                {!notif.is_read && (
                  <button
                    onClick={() => handleMarkAsRead(notif.id)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
