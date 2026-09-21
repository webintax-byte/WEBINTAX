"use client";

import React, { useState } from "react";
import {
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  UserCheck,
  Edit,
  Clock,
  MessageCircle,
  Building2,
  IndianRupee,
  Plus,
  CheckCircle2,
  AlertCircle,
  Send,
} from "lucide-react";
import {
  LeadRecord,
  StaffProfile,
  LeadStatus,
  ALL_LEAD_STATUSES,
  formatSource,
} from "@/lib/services/crm.service";
import { formatINR } from "@/lib/utils";

interface LeadDrawerProps {
  lead: LeadRecord | null;
  staffList: StaffProfile[];
  isOpen: boolean;
  onClose: () => void;
  onEdit: (lead: LeadRecord) => void;
  onScheduleFollowup: (lead: LeadRecord) => void;
  onConvert: (lead: LeadRecord) => void;
  onRefresh: () => void;
}

export function LeadDrawer({
  lead,
  staffList,
  isOpen,
  onClose,
  onEdit,
  onScheduleFollowup,
  onConvert,
  onRefresh,
}: LeadDrawerProps) {
  const [newNoteText, setNewNoteText] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!isOpen || !lead) return null;

  const currentStatusObj =
    ALL_LEAD_STATUSES.find((s) => s.id === lead.status) || ALL_LEAD_STATUSES[0];

  const handleStatusChange = async (newStatus: LeadStatus) => {
    setIsUpdatingStatus(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStaffChange = async (staffId: string) => {
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedToId: staffId || null }),
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error("Failed to assign staff:", err);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    setIsAddingNote(true);
    try {
      const timestamp = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const updatedNotes = lead.notes
        ? `${lead.notes}\n\n[Note • ${timestamp}]: ${newNoteText.trim()}`
        : `[Note • ${timestamp}]: ${newNoteText.trim()}`;

      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: updatedNotes }),
      });

      if (res.ok) {
        setNewNoteText("");
        onRefresh();
      }
    } catch (err) {
      console.error("Failed to add note:", err);
    } finally {
      setIsAddingNote(false);
    }
  };

  const followups = lead.followups || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200/90 bg-slate-50/70 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${currentStatusObj.color}`}
              >
                {currentStatusObj.label}
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 uppercase">
                Source: {formatSource(lead.source)}
              </span>
            </div>
            <h2 className="text-xl font-black text-navy-950 tracking-tight">
              {lead.full_name}
            </h2>
            {lead.company_name && (
              <p className="text-xs font-semibold text-charcoal-600 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>{lead.company_name}</span>
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-navy-950 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="p-3 bg-white border-b border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => onScheduleFollowup(lead)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Follow-up</span>
          </button>

          {lead.status !== "CONVERTED" ? (
            <button
              onClick={() => onConvert(lead)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Convert to Client</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Converted Client</span>
            </span>
          )}

          <button
            onClick={() => onEdit(lead)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-charcoal-700 hover:bg-slate-50 font-bold transition-colors cursor-pointer ml-auto"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
        </div>

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Quick Contact Box */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Phone Number
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${lead.phone}`}
                  className="font-bold text-navy-950 hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3 h-3 text-blue-600" />
                  <span>{lead.phone}</span>
                </a>
                <a
                  href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors"
                  title="WhatsApp"
                >
                  <MessageCircle className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Email Address
              </span>
              <a
                href={`mailto:${lead.email}`}
                className="font-bold text-navy-950 hover:underline flex items-center gap-1 truncate block"
              >
                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">{lead.email}</span>
              </a>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Location
              </span>
              <span className="font-semibold text-navy-950 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-brand-red-600" />
                {lead.city || "Not Specified"} {lead.state ? `, ${lead.state}` : ""}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Estimated Value
              </span>
              <span className="font-bold text-navy-950 flex items-center gap-1">
                <IndianRupee className="w-3 h-3 text-emerald-600" />
                {lead.estimated_value ? formatINR(lead.estimated_value) : "TBD / Custom"}
              </span>
            </div>
          </div>

          {/* Practice Requirement */}
          {lead.service_text && (
            <div className="p-3.5 rounded-xl bg-navy-50/60 border border-navy-100 space-y-1">
              <span className="text-[10px] font-bold text-navy-700 uppercase tracking-wider block">
                Practice Service Interested
              </span>
              <p className="text-xs font-bold text-navy-950">{lead.service_text}</p>
            </div>
          )}

          {/* Pipeline Stage Transition */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-navy-950">
              Pipeline Stage & Status
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {ALL_LEAD_STATUSES.map((st) => {
                const isSelected = lead.status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleStatusChange(st.id)}
                    disabled={isUpdatingStatus}
                    className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer text-center ${
                      isSelected
                        ? "bg-navy-950 text-white border-navy-950 shadow-xs"
                        : "bg-white border-slate-200 text-charcoal-700 hover:bg-slate-50"
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assigned Staff Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-navy-950">
              Assigned Staff / CA Manager
            </label>
            <select
              value={lead.assigned_to_id || ""}
              onChange={(e) => handleStaffChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            >
              <option value="">-- Unassigned (General Pool) --</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.designation || s.email})
                </option>
              ))}
            </select>
          </div>

          {/* Scheduled Follow-ups Timeline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-navy-900" />
                <span>Follow-ups ({followups.length})</span>
              </h3>
              <button
                onClick={() => onScheduleFollowup(lead)}
                className="text-xs font-bold text-navy-900 hover:underline cursor-pointer"
              >
                + Schedule New
              </button>
            </div>

            {followups.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No follow-ups recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {followups.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-950 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-brand-red-500" />
                        {f.followup_type}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                          f.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-semibold">
                      Scheduled: {new Date(f.scheduled_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    {f.notes && <p className="text-charcoal-600">{f.notes}</p>}
                    {f.outcome && (
                      <p className="text-emerald-700 font-medium">Outcome: {f.outcome}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes Log */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                CRM Notes & History
              </h3>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-charcoal-700 font-mono whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
              {lead.notes || "No notes logged for this lead yet."}
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={2}
                placeholder="Append a new client note, meeting record, or requirement..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
              />
              <div className="text-right">
                <button
                  type="submit"
                  disabled={isAddingNote || !newNoteText.trim()}
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>{isAddingNote ? "Saving..." : "Add Note"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
