"use client";

import React, { useState } from "react";
import {
  X,
  Calendar,
  Clock,
  Phone,
  MessageCircle,
  Mail,
  Users,
  Save,
} from "lucide-react";
import { LeadRecord, StaffProfile } from "@/lib/services/crm.service";

interface FollowupModalProps {
  lead: LeadRecord | null;
  staffList: StaffProfile[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function FollowupModal({
  lead,
  staffList,
  isOpen,
  onClose,
  onSuccess,
}: FollowupModalProps) {
  // Default to tomorrow 10:00 AM or today + 2 hours
  const getDefaultDateTime = () => {
    const d = new Date();
    d.setHours(d.getHours() + 2);
    d.setMinutes(0);
    return d.toISOString().slice(0, 16);
  };

  const [scheduledAt, setScheduledAt] = useState(getDefaultDateTime());
  const [followupType, setFollowupType] = useState<"CALL" | "WHATSAPP" | "EMAIL" | "MEETING">("CALL");
  const [notes, setNotes] = useState("");
  const [assignedToId, setAssignedToId] = useState(lead?.assigned_to_id || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/leads/${lead.id}/followups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduled_at: scheduledAt,
          followup_type: followupType,
          notes: notes.trim() || undefined,
          created_by_id: assignedToId || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to schedule follow-up.");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-red-50 text-brand-red-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-navy-950">Schedule Follow-up</h3>
              <p className="text-xs text-charcoal-600">
                For <strong>{lead.full_name}</strong> ({lead.phone})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-brand-red-50 border border-brand-red-200 text-brand-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Follow-up Type Selector */}
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1.5">
              Follow-up Channel / Activity *
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "CALL", label: "Phone Call", icon: Phone },
                { id: "WHATSAPP", label: "WhatsApp", icon: MessageCircle },
                { id: "EMAIL", label: "Email", icon: Mail },
                { id: "MEETING", label: "Meeting", icon: Users },
              ].map((item) => {
                const isSelected = followupType === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFollowupType(item.id as any)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-navy-950 text-white border-navy-950 shadow-xs"
                        : "bg-slate-50 border-slate-200 text-charcoal-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Date & Scheduled Time *
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          {/* Assigned Staff */}
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Assigned Staff / Relationship Manager
            </label>
            <select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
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

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Follow-up Agenda / Discussion Notes
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Call to discuss Private Limited pricing structure and document checklist..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Scheduling..." : "Schedule Follow-up"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
