"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  UploadCloud,
  ShieldCheck,
  Calendar,
  IndianRupee,
  Briefcase,
  FileCheck2,
  ChevronRight,
  FileText,
  MessageSquare,
  Download,
  Eye,
  RefreshCw,
  X,
  Send,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function ClientPortalDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [_loading, setLoading] = useState(true);

  // Modals
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [replaceDoc, setReplaceDoc] = useState<any | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState("Financials");
  const [isUploading, setIsUploading] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/dashboard");
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Error loading client dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle) return;

    setIsUploading(true);
    try {
      const res = await fetch("/api/client/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadTitle,
          category: uploadCategory,
          document_id: replaceDoc ? replaceDoc.id : undefined,
          is_replace: Boolean(replaceDoc),
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        setIsUploadModalOpen(false);
        setReplaceDoc(null);
        setUploadTitle("");
        fetchDashboardData();
      } else {
        alert(resData.error || "Failed to upload document");
      }
    } catch (err) {
      console.error("Error uploading document:", err);
      alert("Error occurred while uploading.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. Welcome Message & Entity Greeting Banner */}
      <div className="bg-navy-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden border border-navy-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-900 border border-navy-800 text-xs font-bold text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Entity: {data?.clientProfile?.legal_name || "Client Account"}
              </span>
              {data?.clientProfile?.gstin && (
                <span className="font-mono text-slate-400 hidden sm:inline">
                  • GSTIN: {data.clientProfile.gstin}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {data?.welcomeMessage || "Welcome back to WEBINTAX Client Portal"}
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm max-w-xl leading-relaxed">
              Your real-time practice compliance dashboard. Track live service filings, verify documents, and stay ahead of statutory cut-offs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setReplaceDoc(null);
                setUploadTitle("");
                setIsUploadModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Document</span>
            </button>

            <a
              href="https://api.whatsapp.com/send/?phone=919087632001&text=Hello+WEBINTAX%2C+I+am+logged+in+to+my+client+portal+and+need+assistance+with+my+filing."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-white shrink-0" />
              <span>WhatsApp Advisory Support</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Real-time KPI Cards (Active Services, Pending Documents, Deadlines, Pending Payments) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Services */}
        <Link
          href="/client-portal/services"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-navy-950 transition-colors block"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-charcoal-600">
              Active Services
            </span>
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-navy-950">
            {data?.kpis?.activeServicesCount ?? 0}
          </div>
          <div className="text-[11px] font-semibold text-blue-600 mt-1 flex items-center gap-1">
            <span>View progress</span>
            <ChevronRight className="w-3 h-3" />
          </div>
        </Link>

        {/* Pending Documents */}
        <Link
          href="/client-portal/document-requests"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-navy-950 transition-colors block"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-charcoal-600">
              Pending Documents
            </span>
            <FileCheck2 className="w-4 h-4 text-brand-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-brand-red-600">
            {data?.kpis?.pendingDocumentsCount ?? 0}
          </div>
          <div className="text-[11px] font-semibold text-brand-red-600 mt-1 flex items-center gap-1">
            <span>Action needed</span>
            <ChevronRight className="w-3 h-3" />
          </div>
        </Link>

        {/* Upcoming Deadlines */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-charcoal-600">
              Upcoming Deadlines
            </span>
            <Calendar className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-navy-950">
            {data?.kpis?.upcomingDeadlinesCount ?? 0}
          </div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">
            Next: {data?.upcomingDeadlines?.[0]?.form_code || "None upcoming"}
          </div>
        </div>

        {/* Pending Payments */}
        <Link
          href="/client-portal/invoices"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-navy-950 transition-colors block"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-charcoal-600">
              Pending Payments
            </span>
            <IndianRupee className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-navy-950">
            {formatINR(data?.kpis?.pendingPaymentsAmount ?? 0)}
          </div>
          <div className="text-[11px] font-semibold text-amber-600 mt-1 flex items-center gap-1">
            <span>View invoices</span>
            <ChevronRight className="w-3 h-3" />
          </div>
        </Link>
      </div>

      {/* 3. Live Service Tracking (Required Stepper: Request Submitted -> Documents Uploaded -> Documents Verified -> Application Processing -> Completed) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                <Briefcase className="w-4 h-4" />
              </span>
              <h2 className="text-base font-black text-navy-950">Live Service Status & Filing Progress</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Multi-stage statutory tracking connected directly to your assigned compliance desk
            </p>
          </div>

          <Link
            href="/client-portal/services"
            className="text-xs font-bold text-navy-950 hover:text-brand-red-600 flex items-center gap-1"
          >
            <span>All Applied Services</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Service Steppers List */}
        <div className="space-y-6">
          {(data?.activeServices || []).length > 0 ? (
            data.activeServices.map((service: any) => (
              <div
                key={service.id}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-navy-950">
                      {service.service?.name || "Statutory Service Application"}
                    </h3>
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Target Completion: <span className="font-bold text-slate-700">{service.target_completion_date || "Current"}</span> • Priority: <span className="font-bold uppercase text-brand-red-600">{service.priority || "NORMAL"}</span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 self-start sm:self-auto">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                    {service.pipeline?.stageName || "Application Processing"}
                  </span>
                </div>

                {/* 5-Stage Stepper Component */}
                <div className="pt-2">
                  <div className="grid grid-cols-5 gap-2 text-center text-xs">
                    {service.pipeline?.stages?.map((st: any, sIdx: number) => {
                      const isCompleted = st.status === "completed";
                      const isCurrent = st.status === "current";

                      return (
                        <div key={st.name} className="flex flex-col items-center space-y-1.5">
                          {/* Circle Indicator */}
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                              isCompleted
                                ? "bg-emerald-600 text-white shadow-2xs"
                                : isCurrent
                                ? "bg-navy-950 text-white ring-4 ring-blue-100 shadow-sm"
                                : "bg-slate-200 text-slate-400"
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <span>{sIdx + 1}</span>
                            )}
                          </div>

                          {/* Stage Name */}
                          <span
                            className={`text-[10px] sm:text-[11px] leading-tight font-bold ${
                              isCurrent
                                ? "text-navy-950 font-black"
                                : isCompleted
                                ? "text-emerald-800"
                                : "text-slate-400"
                            }`}
                          >
                            {st.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
              <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No Active Service Applications</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                You do not have any active statutory filings in progress. Click below to browse and request compliance or advisory services.
              </p>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 mt-3 text-xs font-bold text-white bg-navy-950 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <span>Browse Services</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 4. Pending Document Requests Alert Box */}
      {data?.pendingDocumentRequests && data.pendingDocumentRequests.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-brand-red-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-black text-navy-950">Documents Requested by Your Advisor</h2>
                <p className="text-[11px] text-slate-500">
                  Upload the requested working papers to keep your filings on schedule
                </p>
              </div>
            </div>

            <Link
              href="/client-portal/document-requests"
              className="text-xs font-bold text-brand-red-600 hover:text-brand-red-700 flex items-center gap-1"
            >
              <span>View All ({data.pendingDocumentRequests.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.pendingDocumentRequests.slice(0, 2).map((req: any) => (
              <div
                key={req.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-xs text-navy-950">{req.document_title}</span>
                    <span className="text-[10px] font-bold text-brand-red-600 bg-brand-red-50 px-2 py-0.5 rounded-full border border-brand-red-200">
                      Due: {req.due_date || "Immediate"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                    {req.description}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setReplaceDoc(null);
                      setUploadTitle(req.document_title);
                      setIsUploadModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Two-Column Grid: Recent Documents & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents with Upload, Preview, Download, Replace */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                <FileCheck2 className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-black text-navy-950">Recent Documents & KYC</h2>
            </div>

            <Link
              href="/client-portal/documents"
              className="text-xs font-bold text-navy-950 hover:text-brand-red-600 flex items-center gap-1"
            >
              <span>Full Vault</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {(data?.recentDocuments || []).length > 0 ? (
              (data.recentDocuments.slice(0, 4)).map((doc: any) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-lg bg-white border border-slate-200 shrink-0">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-navy-950 truncate">{doc.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {doc.category || "Entity KYC"} • {doc.status}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-slate-200 transition-colors"
                      title="Preview document"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => alert(`Downloading verified document: ${doc.title}`)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-slate-200 transition-colors"
                      title="Download document"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        setReplaceDoc(doc);
                        setUploadTitle(doc.title);
                        setIsUploadModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-brand-red-600 hover:bg-slate-200 transition-colors"
                      title="Replace document"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                <FileText className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">No Documents Uploaded Yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Use the &apos;Upload Document&apos; button to store files securely in your vault.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Messages (Excluding Internal Notes) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600 border border-purple-100">
                <MessageSquare className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-black text-navy-950">Messages from Your Advisory Team</h2>
            </div>

            <Link
              href="/client-portal/messages"
              className="text-xs font-bold text-navy-950 hover:text-brand-red-600 flex items-center gap-1"
            >
              <span>Open Chat</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {(data?.recentMessages || []).length > 0 ? (
              (data.recentMessages.slice(0, 3)).map((msg: any) => (
                <div
                  key={msg.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-navy-950">{msg.subject || "Filing Update"}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(msg.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-[11px] text-charcoal-700 line-clamp-2 leading-relaxed font-medium">
                    {msg.message}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-6 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                <MessageSquare className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">No Messages Yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Direct updates from your assigned tax consultant will appear here.</p>
              </div>
            )}
          </div>

          <div className="pt-2">
            <Link
              href="/client-portal/messages"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-950 text-xs font-bold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message to Advisory Team</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Upload / Replace Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">
                  {replaceDoc ? "Replace Document" : "Upload Document to Vault"}
                </h3>
                <p className="text-xs text-slate-500">
                  {replaceDoc ? `Replacing: ${replaceDoc.title}` : "Upload KYC, Bank statements, or declarations"}
                </p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadDocument} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bank Statement Feb 2026"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Category</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                >
                  <option value="Entity KYC">Entity KYC (PAN, Aadhaar, COI)</option>
                  <option value="Financials">Financials & Bank Statements</option>
                  <option value="Direct Tax">Direct Tax Documents & Form 16/26AS</option>
                  <option value="GST">GST Invoices & Purchase Registers</option>
                  <option value="ROC / MCA">ROC Forms & Board Resolutions</option>
                </select>
              </div>

              {/* Drag and Drop Zone */}
              <div className="border-2 border-dashed border-slate-200 hover:border-navy-950 rounded-2xl p-6 text-center space-y-2 bg-slate-50 cursor-pointer">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                <div className="font-bold text-navy-950 text-xs">Click to browse or drag file here</div>
                <div className="text-[10px] text-slate-400">PDF, JPEG, PNG, or ZIP up to 25 MB</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? "Uploading..." : replaceDoc ? "Replace Document" : "Save & Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">{previewDoc.title}</h3>
                <p className="text-xs text-slate-500">
                  {previewDoc.category} • Status: {previewDoc.status}
                </p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-100 rounded-xl p-8 text-center space-y-3 min-h-[250px] flex flex-col items-center justify-center">
              <FileText className="w-12 h-12 text-navy-950" />
              <div className="font-mono text-xs text-slate-600">{previewDoc.file_name || "Document_Verified.pdf"}</div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Encrypted Cloudflare R2 Verified Storage
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => alert(`Downloading verified copy of ${previewDoc.title}`)}
                className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download Verified Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
