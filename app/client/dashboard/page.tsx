"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  UploadCloud,
  ShieldCheck,
  Calendar,
  IndianRupee,
  FileCheck2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";


export default function ClientDashboardPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Greeting */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-brand-red-600/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-800/80 border border-navy-700 text-[11px] font-bold text-slate-300 mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-green-400" />
              <span>Entity Verified: TechCorp Solutions LLP</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Tax & Compliance Dashboard
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
              All filings, statutory deadlines, and audit-ready documents verified by your assigned Chartered Accountant team.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/client/documents">
              <Button variant="primary-red" size="md" className="gap-2 shadow-md">
                <UploadCloud className="w-4 h-4" />
                <span>Upload Document</span>
              </Button>
            </Link>
            <Link href="/services">
              <Button variant="outline-white" size="md" className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20">
                <span>Explore Services</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Filings */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Filings</span>
            <div className="p-2 rounded-lg bg-navy-50 text-navy-900">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-navy-950">3</span>
            <span className="text-xs font-semibold text-brand-green-600">On Track</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">ITR-5, GSTR-3B & ROC Annual</p>
        </div>

        {/* Action Required */}
        <div className="bg-white p-5 rounded-xl border border-amber-200/80 bg-amber-50/20 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Action Required</span>
            <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-900">1</span>
            <span className="text-xs font-semibold text-amber-700">Pending Upload</span>
          </div>
          <p className="text-[11px] text-amber-800/80 mt-1">Provide HDFC Bank Statement Q4</p>
        </div>

        {/* Verified Documents */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vault Documents</span>
            <div className="p-2 rounded-lg bg-brand-green-50 text-brand-green-700">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-navy-950">12</span>
            <span className="text-xs font-semibold text-brand-green-600">100% Encrypted</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Tax returns, KYC & GST certificates</p>
        </div>

        {/* Verified Tax Saved */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tax Savings FY25-26</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-navy-950">₹1,45,200</span>
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">Via optimized CA deduction filing</p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active Service Work Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-navy-950">Active Filings & Work Orders</h2>
                <p className="text-xs text-slate-500">Live progress of mandates assigned to CA team</p>
              </div>
              <Link
                href="/client/services"
                className="text-xs font-bold text-navy-900 hover:text-brand-red-600 flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {/* Order 1: ITR */}
              <div className="p-4 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-950">
                        Income Tax Return (ITR-5) — AY 2026-27
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        Computation in Review
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Assigned to: <strong>Yusuf Ahmed A (Auditor & Co-Partner)</strong> • Target Filing: Mar 28, 2026
                    </div>
                  </div>
                  <span className="text-xs font-bold text-navy-900 font-mono">60%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                  <div className="bg-navy-900 h-full rounded-full w-3/5 transition-all duration-500" />
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 font-medium">
                  <span>Docs Collected</span>
                  <span className="text-navy-900 font-bold">CA Review & Computation</span>
                  <span>E-Filing</span>
                  <span>Ack (ITR-V)</span>
                </div>
              </div>

              {/* Order 2: GST GSTR-3B */}
              <div className="p-4 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-950">
                        GST Monthly Compliance (GSTR-1 & 3B) — Feb 2026
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        Pending Bank Stmt
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Assigned to: <strong>Pooja Nair (GST Specialist)</strong> • Due: Mar 20, 2026
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-600 font-mono">40%</span>
                </div>

                <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full w-2/5 transition-all duration-500" />
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 font-medium">
                  <span>Invoices Matched</span>
                  <span className="text-amber-700 font-bold">2B Reconciliation</span>
                  <span>Challan Gen</span>
                  <span>Portal Filed</span>
                </div>
              </div>

              {/* Order 3: ROC Compliance */}
              <div className="p-4 rounded-xl border border-slate-200/90 hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-navy-950">
                        LLP Annual Return Form 11 (MCA-21)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Ready for Signature
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Assigned to: <strong>CS Anand Kulkarni</strong> • Due: May 30, 2026
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 font-mono">85%</span>
                </div>

                <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full w-[85%] transition-all duration-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Invoices & Payments Preview */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-navy-950">Recent Billing & Retainers</h2>
                <p className="text-xs text-slate-500">GST-compliant tax invoices & payment receipts</p>
              </div>
              <Link
                href="/client/invoices"
                className="text-xs font-bold text-navy-900 hover:text-brand-red-600 flex items-center gap-1"
              >
                <span>All Invoices</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-navy-950 font-mono">INV-2026-0841</div>
                  <div className="text-[11px] text-slate-500">Monthly Accounting Retainer — Feb 2026</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-navy-950">₹8,850</div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Paid (Razorpay)
                  </span>
                </div>
              </div>

              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-navy-950 font-mono">INV-2026-0722</div>
                  <div className="text-[11px] text-slate-500">ITR-5 Advance Advisory & Filing</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-black text-navy-950">₹14,160</div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Paid (Bank Transfer)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Deadlines & Quick Vault Upload */}
        <div className="space-y-6">
          {/* Statutory Deadlines Calendar */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-brand-red-600" />
              <h2 className="text-sm font-bold text-navy-950 uppercase tracking-wider">
                Upcoming Tax Deadlines
              </h2>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-red-50/50 border border-red-200/80">
                <div className="flex items-center justify-between text-xs font-bold text-red-900">
                  <span>Advance Tax (4th Installment)</span>
                  <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                    Due Today
                  </span>
                </div>
                <div className="text-[11px] text-red-700/90 mt-1">100% Tax liability clearance deadline</div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">March 15, 2026</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold text-navy-950">
                  <span>GSTR-3B Monthly Return</span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                    5 Days
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">For regular taxpayers turnover &gt; ₹5 Cr</div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">March 20, 2026</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold text-navy-950">
                  <span>GSTR-1 Monthly Statement</span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                    Monthly
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Outward supplies declaration</div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">April 11, 2026</div>
              </div>
            </div>
          </div>

          {/* Quick Document Upload Widget */}
          <div className="bg-gradient-to-br from-slate-900 to-navy-950 rounded-xl p-6 text-white shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <UploadCloud className="w-5 h-5 text-brand-red-500" />
              <h3 className="text-sm font-bold">Fast Vault Upload</h3>
            </div>
            <p className="text-xs text-slate-300 mb-4">
              Need your CA to review bank statements, TDS challans, or invoices? Upload directly into the encrypted vault.
            </p>

            <Link href="/client/documents" className="block">
              <Button
                variant="primary-red"
                size="md"
                className="w-full justify-center gap-2 text-xs font-bold"
              >
                <span>Open Document Vault</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>

            <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-brand-green-400" />
                Direct S3/R2 Storage
              </span>
              <span>Max 50MB per file</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
