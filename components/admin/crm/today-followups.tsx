"use client";

import React, { useState } from "react";
import {
  Calendar,
  Phone,
  MessageCircle,
  Mail,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import { LeadFollowupRecord } from "@/lib/services/crm.service";

interface TodayFollowupsProps {
  today: LeadFollowupRecord[];
  overdue: LeadFollowupRecord[];
  onRefresh: () => void;
  onSelectLead: (leadId: string) => void;
}

export function TodayFollowups({
  today,
  overdue,
  onRefresh,
  onSelectLead,
}: TodayFollowupsProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [outcomeText, setOutcomeText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalCount = today.length + overdue.length;

  const handleComplete = async (id: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/followups", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: "COMPLETED",
          outcome: outcomeText.trim() || "Follow-up completed successfully.",
        }),
      });
      if (res.ok) {
        setCompletingId(null);
        setOutcomeText("");
        onRefresh();
      }
    } catch (err) {
      console.error("Failed to complete follow-up:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (totalCount === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy-950">Today&apos;s Follow-ups Clean</h3>
            <p className="text-xs text-charcoal-600">
              No pending client calls or reminders scheduled for today.
            </p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          className="p-2 text-slate-400 hover:text-navy-950 transition-colors cursor-pointer"
          title="Refresh Reminders"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const renderFollowupCard = (f: any, isOverdue = false) => {
    const lead = f.lead || {};
    const timeFormatted = new Date(f.scheduled_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dateFormatted = new Date(f.scheduled_at).toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });

    const isCompletingThis = completingId === f.id;

    return (
      <div
        key={f.id}
        className={`p-3.5 rounded-xl border transition-all ${
          isOverdue
            ? "bg-amber-50/50 border-amber-200"
            : "bg-slate-50/80 border-slate-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  f.followup_type === "CALL"
                    ? "bg-blue-100 text-blue-800"
                    : f.followup_type === "WHATSAPP"
                    ? "bg-emerald-100 text-emerald-800"
                    : f.followup_type === "EMAIL"
                    ? "bg-indigo-100 text-indigo-800"
                    : "bg-purple-100 text-purple-800"
                }`}
              >
                {f.followup_type}
              </span>

              {isOverdue && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-red-100 text-brand-red-700 uppercase flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Overdue
                </span>
              )}

              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {isOverdue ? `${dateFormatted}, ` : ""}
                {timeFormatted}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <button
                onClick={() => onSelectLead(lead.id || f.lead_id)}
                className="text-sm font-bold text-navy-950 hover:text-brand-red-600 transition-colors text-left cursor-pointer"
              >
                {lead.full_name || "Lead Client"}
              </button>
              {lead.company_name && (
                <span className="text-xs text-slate-400 font-medium">
                  ({lead.company_name})
                </span>
              )}
            </div>

            {f.notes && (
              <p className="text-xs text-charcoal-600 italic line-clamp-1">
                &ldquo;{f.notes}&rdquo;
              </p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {lead.phone && (
              <a
                href={`tel:${lead.phone}`}
                className="p-2 rounded-lg bg-white border border-slate-200 text-navy-900 hover:bg-navy-50 transition-colors cursor-pointer"
                title={`Call ${lead.phone}`}
              >
                <Phone className="w-3.5 h-3.5 text-blue-600" />
              </a>
            )}

            {lead.phone && (
              <a
                href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white border border-slate-200 text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                title="Message on WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              onClick={() => {
                if (isCompletingThis) {
                  setCompletingId(null);
                } else {
                  setCompletingId(f.id);
                  setOutcomeText("");
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isCompletingThis
                  ? "bg-slate-200 text-slate-700"
                  : "bg-navy-950 hover:bg-navy-900 text-white"
              }`}
            >
              {isCompletingThis ? "Cancel" : "Mark Done"}
            </button>
          </div>
        </div>

        {/* Inline Completion Outcome Form */}
        {isCompletingThis && (
          <div className="mt-3 pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2 items-center">
            <input
              type="text"
              placeholder="Enter call notes or outcome (e.g. Discussed fee, requested quotation)..."
              value={outcomeText}
              onChange={(e) => setOutcomeText(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
            <button
              onClick={() => handleComplete(f.id)}
              disabled={isSubmitting}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Outcome"}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header Strip */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/60 transition-colors select-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-navy-950">
                Today&apos;s Follow-ups & Reminders
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-red-600 text-white">
                {totalCount} Pending
              </span>
            </div>
            <p className="text-xs text-charcoal-600 mt-0.5">
              Scheduled consultations, client calls, and proposal follow-ups.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRefresh();
            }}
            className="p-2 text-slate-400 hover:text-navy-950 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </div>

      {/* Expandable Content Area */}
      {isOpen && (
        <div className="p-4 sm:p-5 pt-0 border-t border-slate-100 space-y-4">
          {/* Overdue Section */}
          {overdue.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-brand-red-700 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Overdue Follow-ups ({overdue.length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {overdue.map((f) => renderFollowupCard(f, true))}
              </div>
            </div>
          )}

          {/* Today's Section */}
          {today.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-navy-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Scheduled For Today ({today.length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {today.map((f) => renderFollowupCard(f, false))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
