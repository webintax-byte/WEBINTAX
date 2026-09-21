"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  CheckSquare,
  Clock,
  ExternalLink,
} from "lucide-react";

export default function AdminWorkCalendarPage() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dates = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <CalendarIcon className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Operational Practice Calendar
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Visual roadmap of task deliveries, client appointments, and statutory portal cut-offs.
          </p>
        </div>

        <Link
          href="/admin/tasks"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Go to Task Board</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-950">Current Filing Month</h2>
          <span className="text-xs font-bold text-slate-500">FY 2025-26</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => (
            <div key={d} className="p-2 text-center text-xs font-bold text-slate-400 uppercase">
              {d}
            </div>
          ))}
          {dates.map((d) => (
            <div
              key={d}
              className={`p-3 rounded-xl border min-h-[70px] text-xs font-semibold flex flex-col justify-between transition-colors ${
                d === 20
                  ? "bg-amber-50/80 border-amber-300"
                  : d === 31
                  ? "bg-red-50/80 border-red-300"
                  : "bg-slate-50/60 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="font-bold text-navy-950">{d}</span>
              {d === 20 && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                  GSTR-3B Cut-off
                </span>
              )}
              {d === 31 && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-red-200 text-brand-red-900">
                  ITR Due
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
