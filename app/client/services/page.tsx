"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  User,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";


interface ServiceMandate {
  id: string;
  name: string;
  category: string;
  assignedCA: string;
  startDate: string;
  targetDate: string;
  currentStep: number;
  totalSteps: number;
  stepName: string;
  status: "IN_PROGRESS" | "COMPLETED" | "PENDING_INPUT";
  urn: string;
}

const MANDATES: ServiceMandate[] = [
  {
    id: "srv-1",
    name: "Income Tax Return (ITR-5) — Partnership/LLP Filing",
    category: "Direct Taxation",
    assignedCA: "Yusuf Ahmed A (Auditor | Co - Partner)",
    startDate: "01 Mar 2026",
    targetDate: "28 Mar 2026",
    currentStep: 3,
    totalSteps: 5,
    stepName: "Draft Computation in Review",
    status: "IN_PROGRESS",
    urn: "SRV-ITR-2026-904",
  },
  {
    id: "srv-2",
    name: "Monthly GST Retainer (GSTR-1 & GSTR-3B)",
    category: "Indirect Taxation",
    assignedCA: "Praveen Vijayan (Auditor | Co - Partner)",
    startDate: "05 Mar 2026",
    targetDate: "20 Mar 2026",
    currentStep: 2,
    totalSteps: 4,
    stepName: "2B Reconciliation & ITC Maximization",
    status: "PENDING_INPUT",
    urn: "SRV-GST-2026-312",
  },
  {
    id: "srv-3",
    name: "LLP Annual Compliance Package (Form 11 & Form 8)",
    category: "Corporate Secretarial (MCA)",
    assignedCA: "Aaqib Musthafa CMA., (Auditor | Co - Partner)",
    startDate: "10 Jan 2026",
    targetDate: "30 May 2026",
    currentStep: 4,
    totalSteps: 5,
    stepName: "Form 11 Finalised — Awaiting DSC Signature",
    status: "IN_PROGRESS",
    urn: "SRV-ROC-2026-118",
  },
  {
    id: "srv-4",
    name: "Statutory Tax Audit u/s 44AB — FY 2024-25",
    category: "Audit & Assurance",
    assignedCA: "Yusuf Ahmed A (Auditor | Co - Partner)",
    startDate: "15 Aug 2025",
    targetDate: "30 Sep 2025",
    currentStep: 5,
    totalSteps: 5,
    stepName: "Form 3CB-3CD Successfully Filed & Accepted",
    status: "COMPLETED",
    urn: "SRV-AUD-2025-044",
  },
];

export default function ClientServicesPage() {
  const [filter, setFilter] = useState<"ALL" | "IN_PROGRESS" | "COMPLETED">("ALL");

  const filteredMandates = MANDATES.filter((m) => {
    if (filter === "ALL") return true;
    return m.status === filter;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">
            <FileCheck2 className="w-4 h-4 text-brand-red-600" />
            <span>Service Mandate Tracking</span>
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight">
            Applied Services & Compliance Workflow
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time step progression for your tax returns, GST mandates, and corporate compliance orders.
          </p>
        </div>

        <Link href="/services">
          <Button variant="primary-red" size="md" className="gap-2 shadow-md cursor-pointer shrink-0">
            <PlusCircle className="w-4 h-4" />
            <span>Apply for New Service</span>
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            filter === "ALL"
              ? "bg-navy-900 text-white shadow-2xs"
              : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
          }`}
        >
          All Mandates ({MANDATES.length})
        </button>
        <button
          onClick={() => setFilter("IN_PROGRESS")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            filter === "IN_PROGRESS"
              ? "bg-navy-900 text-white shadow-2xs"
              : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
          }`}
        >
          Active / In Progress (3)
        </button>
        <button
          onClick={() => setFilter("COMPLETED")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            filter === "COMPLETED"
              ? "bg-navy-900 text-white shadow-2xs"
              : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
          }`}
        >
          Completed (1)
        </button>
      </div>

      {/* Mandates List */}
      <div className="space-y-4">
        {filteredMandates.map((mandate) => {
          const progressPercent = Math.round((mandate.currentStep / mandate.totalSteps) * 100);

          return (
            <div
              key={mandate.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                      {mandate.urn}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-800">
                      {mandate.category}
                    </span>
                    {mandate.status === "COMPLETED" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Completed & Filed
                      </span>
                    ) : mandate.status === "PENDING_INPUT" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        <AlertCircle className="w-3 h-3" />
                        Action Required from You
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        <Clock className="w-3 h-3" />
                        In Progress
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-navy-950">{mandate.name}</h3>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Lead Professional
                    </div>
                    <div className="font-semibold text-charcoal-800 flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-navy-900" />
                      <span>{mandate.assignedCA}</span>
                    </div>
                  </div>

                  <div className="pl-4 border-l border-slate-200">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Target Completion
                    </div>
                    <div className="font-semibold text-charcoal-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-red-600" />
                      <span>{mandate.targetDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step Progress Bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="font-bold text-navy-950">
                    Step {mandate.currentStep} of {mandate.totalSteps}:{" "}
                    <span className="text-brand-red-600 font-semibold">{mandate.stepName}</span>
                  </div>
                  <div className="font-bold font-mono text-navy-900">{progressPercent}%</div>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      mandate.status === "COMPLETED"
                        ? "bg-emerald-600"
                        : mandate.status === "PENDING_INPUT"
                        ? "bg-amber-500"
                        : "bg-navy-900"
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-4 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  Started on {mandate.startDate}
                </span>

                <div className="flex gap-2">
                  <Link href="/client/documents">
                    <button className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 font-bold text-xs transition-colors cursor-pointer">
                      View Documents
                    </button>
                  </Link>
                  <a
                    href="mailto:advisory@webintax.com"
                    className="px-3 py-1.5 rounded-lg bg-navy-50 hover:bg-navy-100 text-navy-900 font-bold text-xs transition-colors"
                  >
                    Query Consultant
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
