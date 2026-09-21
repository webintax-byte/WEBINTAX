"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Calendar,
  Clock,
  Plus,
  RefreshCw,
  Video,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  List,
  LayoutGrid,
  Filter,
  User,
  Briefcase,
  AlertTriangle,
  Phone,
  MessageSquare,
  ArrowRight,
  CalendarDays,
  CalendarRange,
  CalendarCheck,
  Check,
  XCircle,
  RotateCcw,
  FileText,
  MapPin,
  Mail,
  ExternalLink,
} from "lucide-react";
import {
  APPOINTMENT_TYPES,
  APPOINTMENT_STATUSES,
  DURATION_OPTIONS,
  OFFICIAL_PARTNERS,
} from "@/lib/constants/appointments-config";
import type { UnifiedCalendarEvent, CalendarItemType } from "@/lib/constants/appointments-config";

/* ─── Helpers ─── */
const STATUS_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  SCHEDULED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", dot: "bg-blue-500" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
  RESCHEDULED: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
  COMPLETED: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200", dot: "bg-slate-400" },
  IN_PROGRESS: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", dot: "bg-purple-500" },
  TODO: { bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200", dot: "bg-sky-500" },
  PENDING: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-500" },
  PROCESSING: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", dot: "bg-indigo-500" },
};

const EVENT_TYPE_STYLES: Record<CalendarItemType, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
  APPOINTMENT: { color: "text-blue-700", bg: "bg-blue-100/80", icon: <Video className="w-3 h-3" />, label: "Appointment" },
  TASK_DEADLINE: { color: "text-rose-700", bg: "bg-rose-100/80", icon: <FileText className="w-3 h-3" />, label: "Task Deadline" },
  SERVICE_DEADLINE: { color: "text-emerald-700", bg: "bg-emerald-100/80", icon: <Briefcase className="w-3 h-3" />, label: "Service Deadline" },
  FOLLOW_UP: { color: "text-amber-700", bg: "bg-amber-100/80", icon: <Phone className="w-3 h-3" />, label: "Follow-up" },
};

function getStatusColor(status: string) {
  return STATUS_COLORS[status] || STATUS_COLORS.SCHEDULED;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
}

function isSameDay(d1: Date, d2: Date) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

function getWeekDays(date: Date): Date[] {
  const startOfWeek = new Date(date);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function getMonthDays(date: Date): Date[] {
  const y = date.getFullYear();
  const m = date.getMonth();
  const firstDay = new Date(y, m, 1);
  const lastDay = new Date(y, m + 1, 0);
  const startPad = firstDay.getDay();
  const days: Date[] = [];
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(y, m, -i);
    days.push(d);
  }
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(y, m, i));
  }
  while (days.length % 7 !== 0) {
    const last = days[days.length - 1];
    const d = new Date(last);
    d.setDate(d.getDate() + 1);
    days.push(d);
  }
  return days;
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM – 8 PM

type ViewMode = "month" | "week" | "day" | "list";

export default function AdminAppointmentsPage() {
  const [calendarEvents, setCalendarEvents] = useState<UnifiedCalendarEvent[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const today = useMemo(() => new Date(), []);

  // Filter toggles
  const [showAppointments, setShowAppointments] = useState(true);
  const [showTaskDeadlines, setShowTaskDeadlines] = useState(true);
  const [showServiceDeadlines, setShowServiceDeadlines] = useState(true);
  const [showFollowUps, setShowFollowUps] = useState(true);

  // Schedule Modal
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<string>("Consultation");
  const [newClient, setNewClient] = useState("");
  const [newStaff, setNewStaff] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newDuration, setNewDuration] = useState("30");
  const [newClientNotes, setNewClientNotes] = useState("");
  const [newInternalNotes, setNewInternalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Action Modal (Confirm/Reschedule/Cancel/Complete)
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    appointment: any;
    action: string;
  }>({ open: false, appointment: null, action: "" });
  const [actionNotes, setActionNotes] = useState("");
  const [actionDate, setActionDate] = useState("");
  const [actionMeetingLink, setActionMeetingLink] = useState("");
  const [isActioning, setIsActioning] = useState(false);

  // Detail Popup
  const [selectedEvent, setSelectedEvent] = useState<UnifiedCalendarEvent | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [calRes, apptRes, clientRes] = await Promise.all([
        fetch("/api/admin/calendar"),
        fetch("/api/admin/appointments"),
        fetch("/api/admin/clients"),
      ]);
      const calData = await calRes.json();
      const apptData = await apptRes.json();
      const clientData = await clientRes.json();

      setCalendarEvents(calData.events || []);
      setAppointments(apptData.appointments || []);
      setClients(clientData.clients || []);
    } catch (err) {
      console.error("Error loading appointment data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ─── Navigation ─── */
  const navPrev = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() - 1);
    else if (viewMode === "week") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };
  const navNext = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() + 1);
    else if (viewMode === "week") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };
  const goToday = () => setCurrentDate(new Date());

  const headerLabel = useMemo(() => {
    if (viewMode === "month") return currentDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    if (viewMode === "week") {
      const days = getWeekDays(currentDate);
      return `${days[0].toLocaleDateString("en-IN", { month: "short", day: "numeric" })} — ${days[6].toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return currentDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }, [currentDate, viewMode]);

  /* ─── Filtered events ─── */
  const filteredEvents = useMemo(() => {
    return calendarEvents.filter((e) => {
      if (e.type === "APPOINTMENT" && !showAppointments) return false;
      if (e.type === "TASK_DEADLINE" && !showTaskDeadlines) return false;
      if (e.type === "SERVICE_DEADLINE" && !showServiceDeadlines) return false;
      if (e.type === "FOLLOW_UP" && !showFollowUps) return false;
      return true;
    });
  }, [calendarEvents, showAppointments, showTaskDeadlines, showServiceDeadlines, showFollowUps]);

  const eventsForDay = useCallback(
    (date: Date) => {
      return filteredEvents.filter((e) => isSameDay(new Date(e.start), date));
    },
    [filteredEvents]
  );

  /* ─── Schedule New Appointment ─── */
  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          consultation_type: newType,
          client_id: newClient || undefined,
          staff_id: newStaff || undefined,
          scheduled_start: newDate,
          duration_minutes: Number(newDuration),
          client_notes: newClientNotes || undefined,
          internal_notes: newInternalNotes || undefined,
        }),
      });
      if (res.ok) {
        setIsScheduleOpen(false);
        setNewTitle("");
        setNewDate("");
        setNewClientNotes("");
        setNewInternalNotes("");
        fetchData();
      }
    } catch (err) {
      console.error("Error scheduling:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ─── Action (Confirm / Reschedule / Cancel / Complete) ─── */
  const handleAction = async () => {
    if (!actionModal.appointment || !actionModal.action) return;
    setIsActioning(true);
    try {
      const res = await fetch(`/api/admin/appointments/${actionModal.appointment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionModal.action,
          notes: actionNotes || undefined,
          scheduled_start: actionDate || undefined,
          meeting_link: actionMeetingLink || undefined,
        }),
      });
      if (res.ok) {
        setActionModal({ open: false, appointment: null, action: "" });
        setActionNotes("");
        setActionDate("");
        setActionMeetingLink("");
        fetchData();
      }
    } catch (err) {
      console.error("Error performing action:", err);
    } finally {
      setIsActioning(false);
    }
  };

  const openActionModal = (appointment: any, action: string) => {
    setActionModal({ open: true, appointment, action });
    setActionNotes("");
    setActionDate("");
    setActionMeetingLink(appointment.meeting_link || "");
  };

  /* ─── Render ─── */
  return (
    <div className="space-y-5 max-w-[1600px] mx-auto">
      {/* ── Header ── */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-navy-950 text-white">
              <Calendar className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Appointments & Calendar</h1>
              <p className="text-xs text-charcoal-600 mt-0.5">
                Unified view: client appointments, task deadlines, service filings & CRM follow-ups
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Switcher */}
            <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200">
              {(
                [
                  { key: "month", label: "Month", icon: <CalendarRange className="w-3.5 h-3.5" /> },
                  { key: "week", label: "Week", icon: <CalendarDays className="w-3.5 h-3.5" /> },
                  { key: "day", label: "Day", icon: <CalendarCheck className="w-3.5 h-3.5" /> },
                  { key: "list", label: "List", icon: <List className="w-3.5 h-3.5" /> },
                ] as const
              ).map((v) => (
                <button
                  key={v.key}
                  onClick={() => setViewMode(v.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    viewMode === v.key
                      ? "bg-navy-950 text-white shadow-sm"
                      : "text-slate-600 hover:text-navy-950"
                  }`}
                >
                  {v.icon}
                  {v.label}
                </button>
              ))}
            </div>

            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => setIsScheduleOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors"
            >
              <Plus className="w-4 h-4" />
              Schedule Appointment
            </button>
          </div>
        </div>

        {/* Calendar Nav + Filter Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
          {/* Date Navigation */}
          <div className="flex items-center gap-2">
            <button onClick={navPrev} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={goToday} className="px-3 py-1 rounded-lg text-[11px] font-bold text-navy-950 border border-slate-200 hover:bg-slate-50">
              Today
            </button>
            <button onClick={navNext} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
            <h2 className="text-sm font-extrabold text-navy-950 ml-2">{headerLabel}</h2>
          </div>

          {/* Filter Toggles */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {([
              { key: "APPOINTMENT", label: "Appointments", active: showAppointments, toggle: () => setShowAppointments(!showAppointments) },
              { key: "TASK_DEADLINE", label: "Task Deadlines", active: showTaskDeadlines, toggle: () => setShowTaskDeadlines(!showTaskDeadlines) },
              { key: "SERVICE_DEADLINE", label: "Service Filings", active: showServiceDeadlines, toggle: () => setShowServiceDeadlines(!showServiceDeadlines) },
              { key: "FOLLOW_UP", label: "Follow-ups", active: showFollowUps, toggle: () => setShowFollowUps(!showFollowUps) },
            ] as const).map((f) => {
              const style = EVENT_TYPE_STYLES[f.key];
              return (
                <button
                  key={f.key}
                  onClick={f.toggle}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                    f.active
                      ? `${style.bg} ${style.color} border-current/20`
                      : "bg-slate-50 text-slate-400 border-slate-200 line-through opacity-60"
                  }`}
                >
                  {style.icon}
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200/90 text-center">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-navy-950" />
          <p className="text-xs text-slate-400 font-semibold">Loading calendar events...</p>
        </div>
      ) : (
        <>
          {/* ── Month View ── */}
          {viewMode === "month" && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              {/* Day Headers */}
              <div className="grid grid-cols-7 bg-slate-50/80 border-b border-slate-200">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="py-2 text-center text-[10px] font-black text-navy-950 uppercase tracking-wider">
                    {d}
                  </div>
                ))}
              </div>

              {/* Month Grid */}
              <div className="grid grid-cols-7">
                {getMonthDays(currentDate).map((day, idx) => {
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                  const isToday = isSameDay(day, today);
                  const dayEvents = eventsForDay(day);

                  return (
                    <div
                      key={idx}
                      className={`min-h-[100px] p-1.5 border-b border-r border-slate-100 transition-colors cursor-pointer hover:bg-slate-50/80 ${
                        !isCurrentMonth ? "bg-slate-50/50" : ""
                      }`}
                      onClick={() => {
                        setCurrentDate(day);
                        setViewMode("day");
                      }}
                    >
                      <div
                        className={`text-[11px] font-bold mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                          isToday
                            ? "bg-brand-red-600 text-white"
                            : isCurrentMonth
                            ? "text-navy-950"
                            : "text-slate-300"
                        }`}
                      >
                        {day.getDate()}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((ev) => {
                          const style = EVENT_TYPE_STYLES[ev.type];
                          return (
                            <div
                              key={ev.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(ev);
                              }}
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md truncate cursor-pointer transition-all hover:scale-[1.02] ${style.bg} ${style.color}`}
                              title={ev.title}
                            >
                              {ev.type === "APPOINTMENT" && formatTime(ev.start) + " "}{ev.title.replace(/^\[.*?\]\s*/, "")}
                            </div>
                          );
                        })}
                        {dayEvents.length > 3 && (
                          <div className="text-[9px] font-bold text-slate-400 px-1">+{dayEvents.length - 3} more</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Week View ── */}
          {viewMode === "week" && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="grid grid-cols-8">
                {/* Time Column Header */}
                <div className="border-r border-b border-slate-100 p-2 bg-slate-50/80" />
                {/* Day Headers */}
                {getWeekDays(currentDate).map((day, i) => {
                  const isToday = isSameDay(day, today);
                  return (
                    <div
                      key={i}
                      className={`p-2 border-b border-r border-slate-100 text-center ${isToday ? "bg-blue-50/60" : "bg-slate-50/80"}`}
                    >
                      <div className="text-[10px] font-bold text-slate-500 uppercase">
                        {day.toLocaleDateString("en-IN", { weekday: "short" })}
                      </div>
                      <div
                        className={`text-sm font-black mt-0.5 w-8 h-8 flex items-center justify-center mx-auto rounded-full ${
                          isToday ? "bg-brand-red-600 text-white" : "text-navy-950"
                        }`}
                      >
                        {day.getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Time Grid */}
              <div className="max-h-[600px] overflow-y-auto">
                {HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-8">
                    <div className="border-r border-b border-slate-100 p-1.5 text-right">
                      <span className="text-[10px] font-bold text-slate-400">
                        {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                      </span>
                    </div>
                    {getWeekDays(currentDate).map((day, di) => {
                      const dayEventsHour = eventsForDay(day).filter((ev) => {
                        const evHour = new Date(ev.start).getHours();
                        return ev.allDay ? hour === 7 : evHour === hour;
                      });

                      return (
                        <div
                          key={di}
                          className={`border-r border-b border-slate-100 p-0.5 min-h-[48px] ${
                            isSameDay(day, today) ? "bg-blue-50/30" : ""
                          }`}
                        >
                          {dayEventsHour.map((ev) => {
                            const style = EVENT_TYPE_STYLES[ev.type];
                            return (
                              <div
                                key={ev.id}
                                onClick={() => setSelectedEvent(ev)}
                                className={`text-[9px] font-bold px-1 py-0.5 rounded-md cursor-pointer truncate mb-0.5 transition-all hover:scale-[1.02] ${style.bg} ${style.color}`}
                                title={ev.title}
                              >
                                {!ev.allDay && formatTime(ev.start) + " "}
                                {ev.title.replace(/^\[.*?\]\s*/, "").substring(0, 24)}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Day View ── */}
          {viewMode === "day" && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="max-h-[700px] overflow-y-auto">
                {HOURS.map((hour) => {
                  const hourEvents = eventsForDay(currentDate).filter((ev) => {
                    const evHour = new Date(ev.start).getHours();
                    return ev.allDay ? hour === 7 : evHour === hour;
                  });

                  return (
                    <div key={hour} className="flex border-b border-slate-100">
                      <div className="w-20 shrink-0 p-3 border-r border-slate-100 text-right">
                        <span className="text-xs font-bold text-slate-400">
                          {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                        </span>
                      </div>
                      <div className="flex-1 p-2 min-h-[60px] space-y-1">
                        {hourEvents.map((ev) => {
                          const style = EVENT_TYPE_STYLES[ev.type];
                          return (
                            <div
                              key={ev.id}
                              onClick={() => setSelectedEvent(ev)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all hover:scale-[1.01] border ${style.bg} ${style.color} border-current/10`}
                            >
                              <div className="shrink-0">{style.icon}</div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-extrabold truncate">{ev.title.replace(/^\[.*?\]\s*/, "")}</div>
                                <div className="text-[10px] opacity-80">
                                  {!ev.allDay && formatTime(ev.start)}
                                  {ev.clientName && ` · ${ev.clientName}`}
                                  {ev.staffName && ` · ${ev.staffName}`}
                                </div>
                              </div>
                              {ev.status && (
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getStatusColor(ev.status).bg} ${getStatusColor(ev.status).text} border ${getStatusColor(ev.status).border}`}>
                                  {ev.status}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── List View ── */}
          {viewMode === "list" && (
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-navy-950 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-3">Title</th>
                      <th className="py-3 px-3">Client</th>
                      <th className="py-3 px-3">Assigned Partner</th>
                      <th className="py-3 px-3">Scheduled</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-charcoal-700">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          No appointments found. Click &ldquo;Schedule Appointment&rdquo; to book.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((a: any) => {
                        const sc = getStatusColor(a.status);
                        return (
                          <tr key={a.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 px-4">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                                <Video className="w-3 h-3" />
                                {a.consultation_type || "Consultation"}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold text-navy-950 max-w-[200px] truncate">{a.title}</td>
                            <td className="py-3 px-3 text-slate-600">{a.client?.legal_name || "—"}</td>
                            <td className="py-3 px-3 text-slate-600">{a.staff?.full_name || "Unassigned"}</td>
                            <td className="py-3 px-3 font-semibold text-navy-950">
                              {formatDateTime(a.scheduled_start)}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${sc.bg} ${sc.text} border ${sc.border} font-bold text-[10px]`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                {a.status}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1">
                                {a.status === "SCHEDULED" && (
                                  <button
                                    onClick={() => openActionModal(a, "CONFIRM")}
                                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                    title="Confirm"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {(a.status === "SCHEDULED" || a.status === "CONFIRMED") && (
                                  <>
                                    <button
                                      onClick={() => openActionModal(a, "RESCHEDULE")}
                                      className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                                      title="Reschedule"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => openActionModal(a, "CANCEL")}
                                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                      title="Cancel"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {(a.status === "CONFIRMED" || a.status === "SCHEDULED") && (
                                  <button
                                    onClick={() => openActionModal(a, "COMPLETE")}
                                    className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                                    title="Complete"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {a.meeting_link && (
                                  <a
                                    href={a.meeting_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                                    title="Join Meeting"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Event Detail Popup ── */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={() => setSelectedEvent(null)}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className={`p-1.5 rounded-lg ${EVENT_TYPE_STYLES[selectedEvent.type].bg}`}>
                  {EVENT_TYPE_STYLES[selectedEvent.type].icon}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${EVENT_TYPE_STYLES[selectedEvent.type].bg} ${EVENT_TYPE_STYLES[selectedEvent.type].color}`}>
                  {EVENT_TYPE_STYLES[selectedEvent.type].label}
                </span>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-navy-950">
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-base font-extrabold text-navy-950">{selectedEvent.title.replace(/^\[.*?\]\s*/, "")}</h3>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-bold text-navy-950">{formatDateTime(selectedEvent.start)}</span>
                {selectedEvent.end && !selectedEvent.allDay && (
                  <span>→ {formatTime(selectedEvent.end)}</span>
                )}
              </div>
              {selectedEvent.clientName && (
                <div className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedEvent.clientName}</span>
                </div>
              )}
              {selectedEvent.staffName && (
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedEvent.staffName}</span>
                </div>
              )}
              {selectedEvent.status && (
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(selectedEvent.status).bg} ${getStatusColor(selectedEvent.status).text} border ${getStatusColor(selectedEvent.status).border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(selectedEvent.status).dot}`} />
                    {selectedEvent.status}
                  </span>
                  {selectedEvent.priority && (
                    <span className="text-[10px] font-bold text-slate-500">Priority: {selectedEvent.priority}</span>
                  )}
                </div>
              )}
              {selectedEvent.notes && (
                <div className="bg-slate-50 rounded-xl p-3 text-xs text-charcoal-700 leading-relaxed border border-slate-100">
                  <strong>Notes:</strong> {selectedEvent.notes}
                </div>
              )}
              {selectedEvent.meetingLink && (
                <a
                  href={selectedEvent.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  Join Meeting
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Action Buttons for Appointments */}
            {selectedEvent.type === "APPOINTMENT" && selectedEvent.meta && (
              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                {(selectedEvent.status === "SCHEDULED") && (
                  <button
                    onClick={() => {
                      const appt = appointments.find((a) => `appt-${a.id}` === selectedEvent.id || a.id === selectedEvent.id.replace("appt-", ""));
                      if (appt) {
                        setSelectedEvent(null);
                        openActionModal(appt, "CONFIRM");
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 border border-emerald-200 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" /> Confirm
                  </button>
                )}
                {(selectedEvent.status === "SCHEDULED" || selectedEvent.status === "CONFIRMED") && (
                  <>
                    <button
                      onClick={() => {
                        const appt = appointments.find((a) => `appt-${a.id}` === selectedEvent.id || a.id === selectedEvent.id.replace("appt-", ""));
                        if (appt) {
                          setSelectedEvent(null);
                          openActionModal(appt, "RESCHEDULE");
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-bold hover:bg-amber-100 border border-amber-200 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reschedule
                    </button>
                    <button
                      onClick={() => {
                        const appt = appointments.find((a) => `appt-${a.id}` === selectedEvent.id || a.id === selectedEvent.id.replace("appt-", ""));
                        if (appt) {
                          setSelectedEvent(null);
                          openActionModal(appt, "CANCEL");
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-[11px] font-bold hover:bg-red-100 border border-red-200 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                    <button
                      onClick={() => {
                        const appt = appointments.find((a) => `appt-${a.id}` === selectedEvent.id || a.id === selectedEvent.id.replace("appt-", ""));
                        if (appt) {
                          setSelectedEvent(null);
                          openActionModal(appt, "COMPLETE");
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold hover:bg-slate-200 border border-slate-200 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Schedule Appointment Modal ── */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-navy-950">Schedule New Appointment</h3>
                <p className="text-[11px] text-slate-500">Book a consultation with client or internal meeting</p>
              </div>
              <button onClick={() => setIsScheduleOpen(false)} className="text-slate-400 hover:text-navy-950">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSchedule} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">Session Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. FY 2025-26 Corporate Tax Advisory"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy-950 mb-1">Appointment Type *</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                  >
                    {APPOINTMENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy-950 mb-1">Assign Partner</label>
                  <select
                    value={newStaff}
                    onChange={(e) => setNewStaff(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                  >
                    <option value="">— Auto Assign —</option>
                    {OFFICIAL_PARTNERS.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">Client</label>
                <select
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                >
                  <option value="">— General Inbound Consultation —</option>
                  {clients.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.legal_name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy-950 mb-1">Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy-950 mb-1">Duration</label>
                  <select
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                  >
                    {DURATION_OPTIONS.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">Client Notes</label>
                <textarea
                  rows={2}
                  value={newClientNotes}
                  onChange={(e) => setNewClientNotes(e.target.value)}
                  placeholder="Discussion agenda or client concerns..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={newInternalNotes}
                  onChange={(e) => setNewInternalNotes(e.target.value)}
                  placeholder="Preparation notes, documents to review..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-brand-red-600 text-white text-xs font-bold shadow-md hover:bg-brand-red-700 disabled:opacity-50"
                >
                  {isSubmitting ? "Scheduling..." : "Schedule Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Action Modal (Confirm / Reschedule / Cancel / Complete) ── */}
      {actionModal.open && actionModal.appointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-navy-950">
                {actionModal.action === "CONFIRM" && "✓ Confirm Appointment"}
                {actionModal.action === "RESCHEDULE" && "↻ Reschedule Appointment"}
                {actionModal.action === "CANCEL" && "✕ Cancel Appointment"}
                {actionModal.action === "COMPLETE" && "✓ Mark as Completed"}
              </h3>
              <button
                onClick={() => setActionModal({ open: false, appointment: null, action: "" })}
                className="text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-1">
              <p className="text-xs font-bold text-navy-950">{actionModal.appointment.title}</p>
              <p className="text-[11px] text-slate-500">
                {actionModal.appointment.client?.legal_name || "Client"} · {formatDateTime(actionModal.appointment.scheduled_start)}
              </p>
            </div>

            {actionModal.action === "CONFIRM" && (
              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">Meeting Link</label>
                <input
                  type="url"
                  value={actionMeetingLink}
                  onChange={(e) => setActionMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                />
              </div>
            )}

            {actionModal.action === "RESCHEDULE" && (
              <div>
                <label className="block text-xs font-bold text-navy-950 mb-1">New Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={actionDate}
                  onChange={(e) => setActionDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-navy-950 mb-1">
                {actionModal.action === "CANCEL" ? "Cancellation Reason" : "Notes"}
              </label>
              <textarea
                rows={3}
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder={
                  actionModal.action === "CONFIRM"
                    ? "Confirmation notes..."
                    : actionModal.action === "RESCHEDULE"
                    ? "Reason for rescheduling..."
                    : actionModal.action === "CANCEL"
                    ? "Reason for cancellation..."
                    : "Meeting outcome summary..."
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-navy-950"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setActionModal({ open: false, appointment: null, action: "" })}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAction}
                disabled={isActioning || (actionModal.action === "RESCHEDULE" && !actionDate)}
                className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md disabled:opacity-50 ${
                  actionModal.action === "CANCEL"
                    ? "bg-red-600 hover:bg-red-700"
                    : actionModal.action === "CONFIRM"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-navy-950 hover:bg-navy-900"
                }`}
              >
                {isActioning
                  ? "Processing..."
                  : actionModal.action === "CONFIRM"
                  ? "Confirm Appointment"
                  : actionModal.action === "RESCHEDULE"
                  ? "Reschedule"
                  : actionModal.action === "CANCEL"
                  ? "Cancel Appointment"
                  : "Mark Completed"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
