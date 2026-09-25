"use client";

import React from "react";
import Link from "next/link";
import {
  MessageSquare,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

export default function AdminEnquiriesPage() {

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <MessageSquare className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Website Enquiries & Inbound Messages
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Real-time contact messages submitted through WEBINTAX public portal and consultation forms.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm"
          >
            <span>View Leads Pipeline</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Content Box */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200/90 shadow-xs text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
        <h3 className="text-base font-bold text-navy-950">Inbound Web Intake Active</h3>
        <p className="text-xs text-charcoal-600 max-w-md mx-auto">
          Every consultation and contact message automatically syncs into the CRM pipeline and links with internal staff follow-up workflows.
        </p>
        <div className="pt-2">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md"
          >
            <span>Open CRM Lead Pipeline</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
