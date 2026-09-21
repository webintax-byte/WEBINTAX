"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Plus,
  ArrowRight,
  ShieldAlert,
  FileCheck,
  FileX,
  CreditCard,
  UserPlus,
  UserCheck,
  CalendarClock,
  ClockAlert,
  Mail,
  MessageSquare,
  AlertTriangle,
  Receipt,
  ShieldCheck,
  UploadCloud,
  FileQuestion,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Send,
  Eye,
  Settings2,
  CheckSquare,
} from "lucide-react";
import {
  NOTIFICATION_CATALOG,
  EMAIL_TEMPLATES_CONFIG,
} from "@/lib/constants/notifications-config";
import {
  NotificationItem,
  NotificationType,
  EmailTemplateType,
  NotificationChannel,
} from "@/types/notifications";

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("ALL");
  const [activeViewTab, setActiveViewTab] = useState<"stream" | "templates" | "whatsapp">("stream");

  // Providers Status
  const [providers, setProviders] = useState<{
    email?: { isConfigured: boolean; provider: string; fromEmail: string };
    whatsapp?: { isApiConfigured: boolean; provider: string; notice: string };
  }>({});

  // Dispatch Notification Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<NotificationType>("NEW_LEAD");
  const [channels, setChannels] = useState<NotificationChannel[]>(["IN_APP"]);
  const [actionUrl, setActionUrl] = useState("/admin/dashboard");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [emailTemplate, setEmailTemplate] = useState<EmailTemplateType>("WELCOME");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<any>(null);

  // Email Template Preview Sandbox State
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplateType>("WELCOME");
  const [previewNotifType, setPreviewNotifType] = useState<NotificationType>("NEW_CLIENT");
  const [previewData, setPreviewData] = useState<{
    emailPreview?: { subject: string; html: string; text: string };
    whatsappPreview?: { phoneNumber: string; message: string; clickToChatUrl: string };
  }>({});
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const url =
        selectedTypeFilter === "ALL"
          ? "/api/admin/notifications"
          : `/api/admin/notifications?type=${selectedTypeFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || (data.notifications || []).filter((n: any) => !n.is_read).length);
        if (data.providers) setProviders(data.providers);
      }
    } catch (err) {
      console.error("Error loading notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplatePreview = async (tpl: EmailTemplateType, notif: NotificationType) => {
    setPreviewLoading(true);
    try {
      const res = await fetch(
        `/api/admin/notifications/templates?template=${tpl}&notif_type=${notif}&client_name=TechCorp+Solutions+LLP&phone=919087632001`
      );
      const data = await res.json();
      if (data.success) {
        setPreviewData({
          emailPreview: data.emailPreview,
          whatsappPreview: data.whatsappPreview,
        });
      }
    } catch (err) {
      console.error("Error fetching preview:", err);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [selectedTypeFilter]);

  useEffect(() => {
    if (activeViewTab === "templates" || activeViewTab === "whatsapp") {
      fetchTemplatePreview(previewTemplate, previewNotifType);
    }
  }, [activeViewTab, previewTemplate, previewNotifType]);

  const handleMarkAllRead = async () => {
    try {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error("Error marking single read:", err);
    }
  };

  const toggleChannel = (ch: NotificationChannel) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  };

  const handleDispatchNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) {
      alert("Title and Message are required.");
      return;
    }

    setIsSubmitting(true);
    setDispatchResult(null);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          message,
          type,
          channel: channels,
          action_url: actionUrl,
          recipient_name: recipientName || "Valued Client",
          recipient_email: recipientEmail,
          recipient_phone: recipientPhone,
          template_type: emailTemplate,
          template_data: {
            clientName: recipientName || "Valued Client",
            title,
            message,
            actionUrl,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setDispatchResult(data.result);
        setTimeout(() => {
          setIsModalOpen(false);
          setTitle("");
          setMessage("");
          setDispatchResult(null);
          fetchNotifications();
        }, 1200);
      } else {
        alert(data.error || "Failed to dispatch notification");
      }
    } catch (err) {
      console.error("Error dispatching notification:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getIcon = (itemType: NotificationType | string) => {
    const t = String(itemType).toUpperCase();
    if (t === "NEW_LEAD") return <UserPlus className="w-5 h-5 text-purple-600" />;
    if (t === "NEW_CLIENT") return <UserCheck className="w-5 h-5 text-emerald-600" />;
    if (t === "DOCUMENT_UPLOADED") return <UploadCloud className="w-5 h-5 text-blue-600" />;
    if (t === "DOCUMENT_APPROVED") return <FileCheck className="w-5 h-5 text-emerald-600" />;
    if (t === "DOCUMENT_REJECTED") return <FileX className="w-5 h-5 text-rose-600" />;
    if (t === "CORRECTION_REQUIRED") return <AlertTriangle className="w-5 h-5 text-amber-600" />;
    if (t === "TASK_ASSIGNED") return <CheckSquare className="w-5 h-5 text-blue-600" />;
    if (t === "TASK_OVERDUE" || t === "COMPLIANCE") return <ClockAlert className="w-5 h-5 text-brand-red-600" />;
    if (t === "APPOINTMENT_REMINDER") return <CalendarClock className="w-5 h-5 text-indigo-600" />;
    if (t === "INVOICE_CREATED" || t === "BILLING") return <Receipt className="w-5 h-5 text-blue-600" />;
    if (t === "PAYMENT_RECEIVED") return <CreditCard className="w-5 h-5 text-emerald-600" />;
    if (t === "DOCUMENT_REQUESTED") return <FileQuestion className="w-5 h-5 text-amber-600" />;
    if (t === "SERVICE_COMPLETED") return <ShieldCheck className="w-5 h-5 text-teal-600" />;
    return <Bell className="w-5 h-5 text-slate-600" />;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
              <Bell className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Practice Notification & Messaging Hub
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-red-600 text-white text-[10px] font-black animate-pulse">
                    {unreadCount} Unread
                  </span>
                )}
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Centralized multi-channel alerts (In-App, Transactional Email, WhatsApp Click-to-Chat)
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh notifications"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Dispatch Multi-Channel Alert</span>
          </button>
        </div>
      </div>

      {/* Integration & Provider Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* In-App Hub */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">In-App Vault</p>
              <p className="text-sm font-black text-navy-950">{notifications.length} Total Notices</p>
              <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live Supabase Feed Active
              </p>
            </div>
          </div>
          <span className="text-xl font-black text-navy-950">{unreadCount}</span>
        </div>

        {/* Email Provider Status */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transactional Email</p>
              <p className="text-sm font-black text-navy-950">
                {providers.email?.isConfigured ? "Resend Live API" : "Simulated / Mock Mode"}
              </p>
              <p className="text-[10px] text-slate-500 truncate max-w-[180px] font-medium mt-0.5">
                {providers.email?.fromEmail || "advisory@webintax.com"}
              </p>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
              providers.email?.isConfigured
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {providers.email?.isConfigured ? "Live" : "Dev Ready"}
          </span>
        </div>

        {/* WhatsApp Provider Status */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">WhatsApp Delivery</p>
              <p className="text-sm font-black text-navy-950">
                {providers.whatsapp?.isApiConfigured ? "WhatsApp Cloud API" : "Click-to-Chat (V1)"}
              </p>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                {providers.whatsapp?.isApiConfigured ? "Live Cloud API" : "Deep Link Architecture"}
              </p>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
              providers.whatsapp?.isApiConfigured
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}
          >
            {providers.whatsapp?.isApiConfigured ? "Cloud API" : "Click-to-Chat"}
          </span>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveViewTab("stream")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeViewTab === "stream"
              ? "bg-navy-950 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Notifications Feed ({notifications.length})
        </button>
        <button
          onClick={() => setActiveViewTab("templates")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeViewTab === "templates"
              ? "bg-navy-950 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Email Templates Sandbox (8)</span>
        </button>
        <button
          onClick={() => setActiveViewTab("whatsapp")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeViewTab === "whatsapp"
              ? "bg-navy-950 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>WhatsApp Formatter & Deep Links</span>
        </button>
      </div>

      {/* TAB 1: NOTIFICATIONS FEED */}
      {activeViewTab === "stream" && (
        <div className="space-y-4">
          {/* Filter Pills for all 13 types */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
            <button
              onClick={() => setSelectedTypeFilter("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedTypeFilter === "ALL"
                  ? "bg-brand-red-600 text-white shadow-2xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              All Types
            </button>
            {Object.entries(NOTIFICATION_CATALOG).map(([key, meta]) => (
              <button
                key={key}
                onClick={() => setSelectedTypeFilter(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedTypeFilter === key
                    ? "bg-navy-950 text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {meta.label}
              </button>
            ))}
          </div>

          {/* Stream List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                Loading practice notification stream...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-bold text-slate-700">All Clear!</p>
                <p className="text-xs text-slate-400 mt-1">
                  No notifications found for the selected filter.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                    !n.is_read ? "bg-slate-50/70" : "hover:bg-slate-50/40"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0 mt-0.5">
                      {getIcon(n.type)}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-black text-navy-950">{n.title}</h3>
                        {!n.is_read && (
                          <span className="w-2 h-2 rounded-full bg-brand-red-600 shrink-0" />
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                          {NOTIFICATION_CATALOG[n.type]?.label || n.type}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal-700 font-medium leading-relaxed">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 font-semibold">
                        <span>{new Date(n.created_at).toLocaleString("en-IN")}</span>
                        <span>•</span>
                        <span className="text-slate-500">Channel: {n.channel || "IN_APP"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!n.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(n.id)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Mark as read"
                      >
                        Mark Read
                      </button>
                    )}
                    {n.action_url && (
                      <Link
                        href={n.action_url}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold transition-colors shadow-2xs"
                      >
                        <span>Open Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EMAIL TEMPLATES SANDBOX */}
      {activeViewTab === "templates" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Templates Selector */}
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              Select Transactional Template (8 Total)
            </h3>
            <div className="space-y-1.5">
              {(Object.keys(EMAIL_TEMPLATES_CONFIG) as EmailTemplateType[]).map((tplKey) => {
                const config = EMAIL_TEMPLATES_CONFIG[tplKey];
                const isSelected = previewTemplate === tplKey;
                return (
                  <button
                    key={tplKey}
                    onClick={() => setPreviewTemplate(tplKey)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-navy-950 text-white border-navy-950 shadow-sm"
                        : "bg-white text-slate-700 hover:bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-black">{config.name}</p>
                      <Mail className={`w-3.5 h-3.5 ${isSelected ? "text-brand-red-400" : "text-slate-400"}`} />
                    </div>
                    <p
                      className={`text-[11px] mt-1 line-clamp-2 ${
                        isSelected ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {config.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template Live Preview Screen */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Email Preview: {EMAIL_TEMPLATES_CONFIG[previewTemplate]?.name}
                </p>
                <h4 className="text-sm font-extrabold text-white mt-0.5">
                  Subject: {previewData.emailPreview?.subject || "Loading..."}
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                HTML + PlainText
              </span>
            </div>

            {previewLoading ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                Rendering transactional template...
              </div>
            ) : (
              <div className="p-4 flex-1 bg-slate-100 overflow-y-auto">
                <div
                  className="bg-white rounded-xl shadow-xs p-2 overflow-auto"
                  dangerouslySetInnerHTML={{
                    __html: previewData.emailPreview?.html || "<p>No preview</p>",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: WHATSAPP DEEP LINKS & FORMATTER */}
      {activeViewTab === "whatsapp" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-navy-950">WhatsApp Click-to-Chat Formatter</h3>
              <p className="text-xs text-slate-500">
                Select any of the 13 statutory notification types to generate compliant, URL-encoded WhatsApp messages.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Notification Type
                </label>
                <select
                  value={previewNotifType}
                  onChange={(e) => setPreviewNotifType(e.target.value as NotificationType)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-hidden focus:border-navy-950"
                >
                  {Object.entries(NOTIFICATION_CATALOG).map(([key, meta]) => (
                    <option key={key} value={key}>
                      {meta.label} ({meta.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  Version 1: Deep Link Enabled
                </p>
                <p className="text-[11px] text-emerald-700 font-medium">
                  {providers.whatsapp?.notice || "WhatsApp click-to-chat active."}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-black text-navy-950 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              Generated WhatsApp Preview & Click-to-Chat Action
            </h3>

            {previewLoading ? (
              <div className="p-8 text-center text-slate-400">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-300" />
                Generating WhatsApp message payload...
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-slate-900 rounded-2xl text-emerald-400 font-mono text-xs whitespace-pre-wrap leading-relaxed shadow-inner border border-slate-800">
                  {previewData.whatsappPreview?.message || "Generating WhatsApp message..."}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {previewData.whatsappPreview?.clickToChatUrl && (
                    <a
                      href={previewData.whatsappPreview.clickToChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Open in WhatsApp Web / App</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    onClick={() => {
                      if (previewData.whatsappPreview?.message) {
                        navigator.clipboard.writeText(previewData.whatsappPreview.message);
                        alert("WhatsApp message copied to clipboard!");
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                  >
                    Copy Formatted Message
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DISPATCH MULTI-CHANNEL MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 my-8">
            <h2 className="text-lg font-black text-navy-950 mb-1">
              Dispatch Practice Notification
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Send simultaneous in-app notifications, transactional emails, and WhatsApp alerts.
            </p>

            <form onSubmit={handleDispatchNotification} className="space-y-4 text-xs font-semibold">
              {/* Channel Selection */}
              <div>
                <label className="block text-slate-600 mb-1.5 font-bold">Delivery Channels</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleChannel("IN_APP")}
                    className={`p-2.5 rounded-xl border text-center font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      channels.includes("IN_APP")
                        ? "bg-navy-950 text-white border-navy-950"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>In-App Vault</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleChannel("EMAIL")}
                    className={`p-2.5 rounded-xl border text-center font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      channels.includes("EMAIL")
                        ? "bg-navy-950 text-white border-navy-950"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleChannel("WHATSAPP")}
                    className={`p-2.5 rounded-xl border text-center font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      channels.includes("WHATSAPP")
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>

              {/* Notification Type & Template Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Notification Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as NotificationType)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    {Object.entries(NOTIFICATION_CATALOG).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </div>

                {channels.includes("EMAIL") && (
                  <div>
                    <label className="block text-slate-600 mb-1">Email Template</label>
                    <select
                      value={emailTemplate}
                      onChange={(e) => setEmailTemplate(e.target.value as EmailTemplateType)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                    >
                      {Object.entries(EMAIL_TEMPLATES_CONFIG).map(([key, config]) => (
                        <option key={key} value={key}>
                          {config.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Recipient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                {channels.includes("EMAIL") && (
                  <div>
                    <label className="block text-slate-600 mb-1">Recipient Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="client@company.in"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                    />
                  </div>
                )}
                {channels.includes("WHATSAPP") && (
                  <div>
                    <label className="block text-slate-600 mb-1">WhatsApp Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="9876543210"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                    />
                  </div>
                )}
              </div>

              {/* Title & Message */}
              <div>
                <label className="block text-slate-600 mb-1">Alert Headline / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Action Required: Form 26AS Verification Pending"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Message Content *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Details of the statutory compliance requirement or consultation update..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Action URL (Optional)</label>
                <input
                  type="text"
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  placeholder="/client-portal/documents"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              {dispatchResult && (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200">
                  ✅ Notification dispatched successfully across selected channels!
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Dispatching..." : "Dispatch Alert"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
