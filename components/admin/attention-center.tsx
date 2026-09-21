"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  FileCheck,
  Calendar,
  IndianRupee,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  BellRing,
} from "lucide-react";
import { AttentionItem } from "@/lib/services/admin-management";

interface AttentionCenterProps {
  items: AttentionItem[];
}

export function AttentionCenter({ items }: AttentionCenterProps) {
  const [filterType, setFilterType] = useState<string>("ALL");

  const filteredItems = items.filter((item) => {
    if (filterType === "ALL") return true;
    if (filterType === "TASKS") return item.type.includes("TASK");
    if (filterType === "DOCUMENTS") return item.type.includes("DOC");
    if (filterType === "CRM") return item.type.includes("FOLLOWUP") || item.type.includes("APPT");
    if (filterType === "BILLING") return item.type.includes("INVOICE");
    if (filterType === "DEADLINES") return item.type.includes("DEADLINE");
    return true;
  });

  const urgentCount = items.filter((i) => i.type === "URGENT_TASK" || i.type === "OVERDUE_TASK" || i.type === "OVERDUE_INVOICE").length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-slate-50/80 to-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
            <BellRing className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-navy-950 tracking-tight">
                Practice Attention Center
              </h2>
              {urgentCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-red-600 text-white uppercase tracking-wider">
                  {urgentCount} Critical
                </span>
              )}
            </div>
            <p className="text-xs text-charcoal-600 mt-0.5">
              Urgent tasks, statutory cut-offs, client follow-ups, and pending CA verifications.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold scrollbar-none">
          {[
            { id: "ALL", label: `All (${items.length})` },
            { id: "TASKS", label: "Tasks" },
            { id: "DOCUMENTS", label: "Documents" },
            { id: "CRM", label: "Follow-ups" },
            { id: "BILLING", label: "Invoices" },
            { id: "DEADLINES", label: "Deadlines" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterType === tab.id
                  ? "bg-navy-950 text-white shadow-xs"
                  : "bg-slate-100 text-charcoal-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Attention Items Grid / List */}
      <div className="p-5">
        {filteredItems.length === 0 ? (
          <div className="py-8 text-center text-slate-400 space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
            <p className="text-sm font-bold text-navy-950">No urgent items in this queue</p>
            <p className="text-xs text-slate-400">All pending client work is on track within SLAs.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="p-4 rounded-xl border border-slate-200/90 hover:border-navy-900 bg-slate-50/60 hover:bg-white transition-all group flex flex-col justify-between space-y-3 shadow-2xs hover:shadow-xs cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                    {item.dueText && (
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {item.dueText}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-charcoal-600 line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-navy-950 group-hover:text-brand-red-600">
                  <span>Take Action</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
