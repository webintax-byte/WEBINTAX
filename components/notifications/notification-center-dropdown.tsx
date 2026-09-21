"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  ExternalLink,
  ShieldAlert,
  FileCheck,
  FileX,
  CreditCard,
  UserPlus,
  CalendarClock,
  ClockAlert,
  Mail,
  MessageSquare,
  AlertTriangle,
  Receipt,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { NotificationItem, NotificationType } from "@/types/notifications";

interface NotificationCenterDropdownProps {
  portalType: "admin" | "client";
  allNotificationsUrl: string;
}

export function NotificationCenterDropdown({
  portalType,
  allNotificationsUrl,
}: NotificationCenterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const endpoint =
        portalType === "admin"
          ? "/api/admin/notifications"
          : "/api/client/notifications";
      const res = await fetch(endpoint);
      const data = await res.json();
      if (data.success) {
        const list: NotificationItem[] = data.notifications || [];
        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      }
    } catch (e) {
      console.error("Failed to load notifications:", e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Refresh interval every 45s for live notifications
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, [portalType]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const endpoint =
        portalType === "admin"
          ? "/api/admin/notifications"
          : "/api/client/notifications";
      await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          portalType === "admin" ? { id } : { notificationId: id }
        ),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const endpoint =
        portalType === "admin"
          ? "/api/admin/notifications"
          : "/api/client/notifications";
      await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          portalType === "admin" ? { markAllRead: true } : { markAll: true }
        ),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const getIcon = (type: NotificationType | string) => {
    const t = String(type).toUpperCase();
    if (t.includes("LEAD")) return <UserPlus className="w-4 h-4 text-purple-600" />;
    if (t.includes("CLIENT")) return <Sparkles className="w-4 h-4 text-emerald-600" />;
    if (t.includes("APPROVED")) return <FileCheck className="w-4 h-4 text-emerald-600" />;
    if (t.includes("REJECTED")) return <FileX className="w-4 h-4 text-rose-600" />;
    if (t.includes("CORRECTION") || t.includes("WARNING"))
      return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    if (t.includes("INVOICE")) return <Receipt className="w-4 h-4 text-blue-600" />;
    if (t.includes("PAYMENT")) return <CreditCard className="w-4 h-4 text-emerald-600" />;
    if (t.includes("APPOINTMENT")) return <CalendarClock className="w-4 h-4 text-indigo-600" />;
    if (t.includes("OVERDUE") || t.includes("COMPLIANCE"))
      return <ClockAlert className="w-4 h-4 text-brand-red-600" />;
    if (t.includes("SERVICE")) return <ShieldCheck className="w-4 h-4 text-teal-600" />;
    return <Bell className="w-4 h-4 text-slate-600" />;
  };

  const filtered =
    activeTab === "unread" ? notifications.filter((n) => !n.is_read) : notifications;

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open notifications center"
        className="relative p-2.5 rounded-xl text-slate-600 hover:text-navy-950 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red-600 px-1.5 text-[10px] font-black text-white shadow-xs animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-brand-red-500/20 text-brand-red-400 rounded-lg">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-tight">Notification Center</h4>
                <p className="text-[10px] text-slate-400 font-medium">
                  {unreadCount} unread practice notices
                </p>
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Read All</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center border-b border-slate-100 bg-slate-50/80 px-3 py-1.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeTab === "all"
                  ? "bg-white text-navy-950 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab("unread")}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeTab === "unread"
                  ? "bg-white text-brand-red-600 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300 opacity-60" />
                <p className="text-xs font-semibold text-slate-600">All caught up!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  No {activeTab === "unread" ? "unread " : ""}notifications at this time.
                </p>
              </div>
            ) : (
              filtered.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  onClick={() => !item.is_read && handleMarkAsRead(item.id)}
                  className={`p-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                    !item.is_read
                      ? "bg-brand-red-50/20 hover:bg-brand-red-50/30"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200/80 shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-extrabold text-navy-950 truncate">
                        {item.title}
                      </p>
                      {!item.is_read && (
                        <span className="w-2 h-2 rounded-full bg-brand-red-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium line-clamp-2 mt-0.5">
                      {item.message}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100/60 text-[10px] text-slate-400 font-medium">
                      <span>
                        {new Date(item.created_at || Date.now()).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {item.action_url && (
                        <Link
                          href={item.action_url}
                          onClick={() => setIsOpen(false)}
                          className="text-navy-950 hover:text-brand-red-600 font-bold flex items-center gap-0.5"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
            <Link
              href={allNotificationsUrl}
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold text-navy-950 hover:text-brand-red-600 transition-colors inline-flex items-center gap-1"
            >
              <span>View Full Notification Center</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
