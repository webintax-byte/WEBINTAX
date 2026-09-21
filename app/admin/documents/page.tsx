"use client";

import React, { useState } from "react";
import {
  FileCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Download,
  Building,
  ShieldCheck,
  Search,
} from "lucide-react";


interface VerificationDoc {
  id: string;
  title: string;
  clientName: string;
  category: string;
  fileName: string;
  size: string;
  uploadedAt: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
}

const INITIAL_QUEUE: VerificationDoc[] = [
  {
    id: "vdoc-1",
    title: "HDFC Current Account Statement Q4 FY25-26",
    clientName: "TechCorp Solutions LLP",
    category: "Financials / Bank Statement",
    fileName: "HDFC_Current_00492819_Q4.pdf",
    size: "3.10 MB",
    uploadedAt: "14 Mar 2026",
    status: "PENDING",
  },
  {
    id: "vdoc-2",
    title: "Aadhaar & PAN Identity Verification",
    clientName: "GreenLeaf Ventures",
    category: "Entity KYC",
    fileName: "KYC_Partners_GreenLeaf.pdf",
    size: "1.40 MB",
    uploadedAt: "14 Mar 2026",
    status: "PENDING",
  },
  {
    id: "vdoc-3",
    title: "Form 26AS Tax Credit Statement AY 2026-27",
    clientName: "Apex Retail Mart Pvt Ltd",
    category: "Direct Tax",
    fileName: "Form26AS_AY2026_Apex.pdf",
    size: "950 KB",
    uploadedAt: "13 Mar 2026",
    status: "VERIFIED",
  },
  {
    id: "vdoc-4",
    title: "GST Inward Tax Invoice Batch (Feb 2026)",
    clientName: "Zenith Infotech OPC",
    category: "GST Invoices",
    fileName: "Purchase_Invoices_Feb26.zip",
    size: "14.2 MB",
    uploadedAt: "12 Mar 2026",
    status: "VERIFIED",
  },
];

export default function AdminDocumentsPage() {
  const [queue, setQueue] = useState<VerificationDoc[]>(INITIAL_QUEUE);
  const [filter, setFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const handleVerify = (id: string) => {
    setQueue((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "VERIFIED" } : d))
    );
  };

  const handleReject = (id: string) => {
    const _reason = prompt("Enter rejection reason for client notification:") || "Document illegible or missing pages";
    void _reason;
    setQueue((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "REJECTED" } : d))
    );
  };

  const filtered = queue.filter((d) => {
    const matchesFilter = filter === "ALL" || d.status === filter;
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.clientName.toLowerCase().includes(search.toLowerCase()) ||
      d.fileName.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">
            <FileCheck className="w-4 h-4 text-brand-red-600" />
            <span>Audit & Verification Queue</span>
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight">
            Document Verification & CA Review
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Verify client-uploaded vouchers, identity credentials, and statutory financial statements before e-filing.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-brand-green-600" />
          <span>Audit Trail Auto-Recorded</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {["ALL", "PENDING", "VERIFIED", "REJECTED"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                filter === st
                  ? "bg-navy-900 text-white shadow-2xs"
                  : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
              }`}
            >
              {st === "ALL" ? "All Files" : st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents or clients..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-navy-900 text-charcoal-900"
          />
        </div>
      </div>

      {/* Queue List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden divide-y divide-slate-100">
        {filtered.map((doc) => (
          <div
            key={doc.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-navy-50 text-navy-900 shrink-0 mt-0.5">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-navy-950">{doc.title}</h3>
                  {doc.status === "VERIFIED" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      CA Verified
                    </span>
                  ) : doc.status === "PENDING" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3" />
                      Pending Audit Review
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                      <AlertCircle className="w-3 h-3" />
                      Rejected
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal-800 mt-1">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{doc.clientName}</span>
                  <span className="text-slate-400 font-normal">• {doc.category}</span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-mono">
                  <span>{doc.fileName}</span>
                  <span>•</span>
                  <span>{doc.size}</span>
                  <span>•</span>
                  <span>Uploaded {doc.uploadedAt}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              {doc.status === "PENDING" && (
                <>
                  <button
                    onClick={() => handleVerify(doc.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Approve & Verify
                  </button>
                  <button
                    onClick={() => handleReject(doc.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Reject
                  </button>
                </>
              )}

              <button
                onClick={() => alert(`Opening ${doc.fileName} for inspection...`)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-navy-900 transition-colors cursor-pointer"
                title="Inspect File"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
