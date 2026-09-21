"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Video,
  Plus,
  RefreshCw,
  ExternalLink,
  User,
  CheckCircle2,
  X,
  AlertTriangle,
  MessageSquare,
  FileText,
  Phone,
} from "lucide-react";
import {
  APPOINTMENT_TYPES,
  OFFICIAL_PARTNERS,
} from "@/lib/constants/appointments-config";

const STATUS_BADGE: Record<string, { bg: string; text: string; border: string }> = {
  SCHEDULED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  CONFIRMED: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  RESCHEDULED: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  COMPLETED: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200" },
};

function getStatusBadge(status: string) {
  return STATUS_BADGE[status] || STATUS_BADGE.SCHEDULED;
}

export default function ClientAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [consultationType, setConsultationType] = useState<string>("Consultation");
  const [selectedPartner, setSelectedPartner] = useState("");
  const [scheduledStart, setScheduledStart] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tab filter
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "all">("upcoming");

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/appointments");
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error("Error loading appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !scheduledStart) {
      alert("Title and Date/Time are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/client/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          consultation_type: consultationType,
          scheduled_start: scheduledStart,
          staff_id: selectedPartner || undefined,
          client_notes: clientNotes || undefined,
        }),
      });

      const data = await res.json();
      if (data.success || data.appointment) {
        setIsModalOpen(false);
        setTitle("");
        setScheduledStart("");
        setClientNotes("");
        setConsultationType("Consultation");
        setSelectedPartner("");
        fetchAppointments();
      } else {
        alert(data.error || "Failed to book appointment");
      }
    } catch (err) {
      console.error("Error booking consultation:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const now = new Date();
  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === "upcoming") return new Date(apt.scheduled_start) >= now;
    if (activeTab === "past") return new Date(apt.scheduled_start) < now;
    return true;
  });

  const upcomingCount = appointments.filter((a) => new Date(a.scheduled_start) >= now).length;
  const pastCount = appointments.filter((a) => new Date(a.scheduled_start) < now).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Calendar className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">CA Advisory & Consultations</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Direct one-on-one sessions with your assigned Chartered Accountant and Tax Partner
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh appointments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Book Consultation</span>
          </button>
        </div>
      </div>

      {/* Tab Filter */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200">
        {([
          { key: "upcoming", label: "Upcoming", count: upcomingCount },
          { key: "past", label: "Past", count: pastCount },
          { key: "all", label: "All", count: appointments.length },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab.key
                ? "bg-navy-950 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              activeTab === tab.key ? "bg-white/20" : "bg-slate-200 text-slate-500"
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Consultations List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs font-semibold">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading advisory sessions...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
            <Calendar className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-bold text-slate-500 mb-1">No {activeTab === "past" ? "past" : "upcoming"} consultations</p>
            <p className="text-xs text-slate-400">
              {activeTab === "upcoming"
                ? 'Click "Book Consultation" to schedule a meeting with your CA.'
                : "Your completed sessions will appear here."}
            </p>
          </div>
        ) : (
          filteredAppointments.map((apt) => {
            const isUpcoming = new Date(apt.scheduled_start) >= now;
            const isActive = apt.status === "SCHEDULED" || apt.status === "CONFIRMED";
            const sc = getStatusBadge(apt.status);

            // Countdown
            let countdown = "";
            if (isUpcoming && isActive) {
              const diff = new Date(apt.scheduled_start).getTime() - now.getTime();
              const hours = Math.floor(diff / (1000 * 60 * 60));
              const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
              if (hours > 24) {
                countdown = `${Math.floor(hours / 24)}d ${hours % 24}h`;
              } else if (hours > 0) {
                countdown = `${hours}h ${mins}m`;
              } else {
                countdown = `${mins}m`;
              }
            }

            return (
              <div
                key={apt.id}
                className={`bg-white rounded-2xl border shadow-xs p-6 transition-all ${
                  isActive ? "border-slate-200 hover:border-navy-200 hover:shadow-md" : "border-slate-100 opacity-80"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-3 max-w-3xl flex-1">
                    {/* Badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase ${sc.bg} ${sc.text} ${sc.border}`}>
                        {apt.status}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {apt.consultation_type || "Consultation"}
                      </span>
                      {countdown && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
                          ⏱ In {countdown}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-extrabold text-navy-950">{apt.title}</h3>

                    {/* Details */}
                    <div className="text-xs text-slate-600 flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1.5 font-bold text-navy-950">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {new Date(apt.scheduled_start).toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          at{" "}
                          {new Date(apt.scheduled_start).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </span>
                      </div>

                      {apt.scheduled_end && (
                        <div className="text-slate-500 font-medium">
                          Duration: {Math.round((new Date(apt.scheduled_end).getTime() - new Date(apt.scheduled_start).getTime()) / 60000)} mins
                        </div>
                      )}

                      {apt.staff && (
                        <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Partner: {apt.staff.full_name}</span>
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {apt.client_notes && (
                      <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100">
                        <p className="text-xs text-charcoal-700 leading-relaxed">
                          <strong className="text-navy-950">Discussion Agenda:</strong> {apt.client_notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action CTA */}
                  <div className="shrink-0 flex flex-col items-end gap-2">
                    {apt.meeting_link && isActive ? (
                      <a
                        href={apt.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors"
                      >
                        <Video className="w-4 h-4" />
                        <span>Join Video Call</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : apt.status === "COMPLETED" ? (
                      <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200">
                        <CheckCircle2 className="w-4 h-4" />
                        Session Concluded
                      </span>
                    ) : apt.status === "CANCELLED" ? (
                      <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-200">
                        <X className="w-4 h-4" />
                        Cancelled
                      </span>
                    ) : apt.status === "RESCHEDULED" ? (
                      <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                        <AlertTriangle className="w-4 h-4" />
                        Rescheduled — Check New Time
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 font-semibold">
                        Awaiting Confirmation
                      </span>
                    )}

                    {apt.staff?.email && (
                      <a
                        href={`mailto:${apt.staff.email}`}
                        className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-navy-950 font-medium transition-colors"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Contact Partner
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Book Consultation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">Book CA Consultation</h3>
                <p className="text-xs text-slate-500">Schedule one-on-one session with your partner team</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Consultation Agenda / Topic *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Advance Tax Planning & Deductions Review"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-950 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Consultation Type *</label>
                  <select
                    value={consultationType}
                    onChange={(e) => setConsultationType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-950 font-medium"
                  >
                    {APPOINTMENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Preferred Partner</label>
                  <select
                    value={selectedPartner}
                    onChange={(e) => setSelectedPartner(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-950 font-medium"
                  >
                    <option value="">Any Available Partner</option>
                    {OFFICIAL_PARTNERS.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Preferred Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledStart}
                  onChange={(e) => setScheduledStart(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-950"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Specific Questions or Areas of Concern</label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe what you'd like your Chartered Accountant to analyze..."
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-navy-950 font-medium"
                />
              </div>

              {/* Partner Info */}
              {selectedPartner && (
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {(() => {
                    const partner = OFFICIAL_PARTNERS.find((p) => p.id === selectedPartner);
                    if (!partner) return null;
                    return (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-navy-950">{partner.name}</p>
                        <p className="text-[11px] text-slate-500">{partner.role}</p>
                        <p className="text-[11px] text-slate-500">Specialty: {partner.specialty}</p>
                        <p className="text-[11px] text-slate-400">{partner.email} · {partner.phone}</p>
                      </div>
                    );
                  })()}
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
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Booking..." : "Confirm Slot"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
