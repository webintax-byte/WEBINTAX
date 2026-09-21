"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

const STATUTORY_DEADLINES = [
  { act: "Income Tax Act", filing: "ITR Filing for Individuals / Non-Audit", due: "31st July 2025", penalty: "₹5,000 u/s 234F" },
  { act: "Income Tax Act", filing: "Tax Audit Report (Form 3CD/3CA)", due: "30th September 2025", penalty: "0.5% of turnover (max ₹1.5L)" },
  { act: "GST (CGST Act)", filing: "Monthly GSTR-3B & GSTR-1", due: "20th of every month", penalty: "₹50/day late fee + 18% p.a. interest" },
  { act: "Companies Act 2013", filing: "AOC-4 (Financial Statements Filing)", due: "30 days from AGM (approx 29 Oct)", penalty: "₹100/day ongoing default" },
  { act: "Companies Act 2013", filing: "MGT-7 (Annual Return Filing)", due: "60 days from AGM (approx 29 Nov)", penalty: "₹100/day ongoing default" },
  { act: "LLP Act 2008", filing: "Form 11 (Annual Return) & Form 8 (Solvency)", due: "30th May & 30th October", penalty: "₹100/day default" },
];

export default function AdminDeadlinesPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Statutory Compliance Cut-Offs & Deadlines
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Government portal statutory filing deadlines, penalty structures, and compliance calendar for FY 2025-26.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {STATUTORY_DEADLINES.map((dl, idx) => (
          <div
            key={idx}
            className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-navy-50 text-navy-900 border border-navy-100 uppercase">
                {dl.act}
              </span>
              <span className="text-xs font-bold text-brand-red-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {dl.due}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy-950">{dl.filing}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Statutory Default Penalty: <strong className="text-amber-700">{dl.penalty}</strong>
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">WEBINTAX Tracker</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Zero Penalty Target
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
