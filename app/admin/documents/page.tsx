"use client";

import React, { useState, useEffect } from "react";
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
  Eye,
  Trash2,
  RotateCcw,
  AlertTriangle,
  History,
  X,
} from "lucide-react";
import { DOCUMENT_CATEGORIES, DocumentCategory, DocumentStatus } from "@/types/documents";

interface AdminDoc {
  id: string;
  clientId: string;
  client?: { legal_name?: string };
  title: string;
  category: DocumentCategory;
  fileName?: string;
  fileSizeBytes?: number;
  mimeType?: string;
  status: DocumentStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  createdAt: string;
  deletedAt?: string;
  trashExpiresAt?: string;
  daysRemaining?: number;
}

interface AuditLogEntry {
  id: string;
  action: string;
  created_at: string;
  ip_address?: string;
  user?: { full_name?: string; email?: string };
  details?: Record<string, any>;
}

export default function AdminDocumentsPage() {
  const [activeTab, setActiveTab] = useState<"active" | "trash">("active");
  const [documents, setDocuments] = useState<AdminDoc[]>([]);
  const [trashDocuments, setTrashDocuments] = useState<AdminDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  // Modals
  const [previewData, setPreviewData] = useState<{ url: string; title: string; mimeType: string; fileName: string } | null>(null);
  const [auditLogs, setAuditLogs] = useState<{ docTitle: string; logs: AuditLogEntry[] } | null>(null);
  const [rejectingDoc, setRejectingDoc] = useState<{ id: string; title: string; action: "REJECT" | "CORRECTION" } | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const [activeRes, trashRes] = await Promise.all([
        fetch("/api/documents"),
        fetch("/api/documents/trash"),
      ]);

      const activeData = await activeRes.json();
      const trashData = await trashRes.json();

      setDocuments(activeData.documents || []);
      setTrashDocuments(trashData.trash || []);
    } catch (err) {
      console.error("Error loading admin documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpdateStatus = async (id: string, status: DocumentStatus, reason?: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/documents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          rejectionReason: reason,
          requesterRole: "ADMIN",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setRejectingDoc(null);
        setRejectionReason("");
        fetchDocuments();
      } else {
        alert(data.error || "Failed to update document status.");
      }
    } catch (_err) {
      alert("Error updating status.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePreview = async (docId: string, title: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}/preview?role=ADMIN`);
      const data = await res.json();
      if (data.success && data.previewUrl) {
        setPreviewData({
          url: data.previewUrl,
          title,
          mimeType: data.mimeType || "application/pdf",
          fileName: data.fileName || "document.pdf",
        });
      } else {
        alert(data.error || "Could not generate preview.");
      }
    } catch (_err) {
      alert("Error loading document preview.");
    }
  };

  const handleDownload = async (docId: string, title: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}/download?role=ADMIN`);
      const data = await res.json();
      if (data.success && data.downloadUrl) {
        const link = document.createElement("a");
        link.href = data.downloadUrl;
        link.download = data.fileName || `${title}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert(data.error || "Could not generate download link.");
      }
    } catch (_err) {
      alert("Error downloading document.");
    }
  };

  const handleViewAuditHistory = async (docId: string, title: string) => {
    try {
      const res = await fetch(`/api/documents/audit-logs?documentId=${docId}`);
      const data = await res.json();
      if (data.success) {
        setAuditLogs({ docTitle: title, logs: data.logs || [] });
      } else {
        alert(data.error || "Could not load audit history.");
      }
    } catch (_err) {
      alert("Error fetching audit logs.");
    }
  };

  const handleMoveToTrash = async (docId: string, title: string) => {
    if (!confirm(`Move "${title}" to Trash? It will be held for 30 days under retention policy.`)) return;

    try {
      const res = await fetch(`/api/documents?id=${docId}&role=ADMIN`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      } else {
        alert(data.error || "Failed to delete document.");
      }
    } catch (_err) {
      alert("Error moving document to Trash.");
    }
  };

  const handleRestore = async (docId: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}/restore`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      } else {
        alert(data.error || "Failed to restore document.");
      }
    } catch (_err) {
      alert("Error restoring document.");
    }
  };

  const displayedList = activeTab === "active" ? documents : trashDocuments;

  const filteredDocs = displayedList.filter((d) => {
    const matchesFilter = filter === "ALL" || d.status === filter;
    const matchesCategory = categoryFilter === "ALL" || d.category === categoryFilter;
    const clientName = d.client?.legal_name || "";
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      clientName.toLowerCase().includes(search.toLowerCase()) ||
      (d.fileName || "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesCategory && matchesSearch;
  });

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </span>
        );
      case "UNDER_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            Under Review
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      case "NEEDS_CORRECTION":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200">
            <AlertTriangle className="w-3 h-3" />
            Needs Correction
          </span>
        );
      case "UPLOADED":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3 h-3" />
            Uploaded
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">
            <FileCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted Cloudflare R2 Document Vault</span>
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight">
            Document Verification & Vault Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review client vouchers, KYC identifiers, and statutory statements. All binaries encrypted in private R2 vault.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              onClick={() => setActiveTab("active")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "active" ? "bg-white text-navy-950 shadow-xs" : "hover:text-navy-950"
              }`}
            >
              Active Vault ({documents.length})
            </button>
            <button
              onClick={() => setActiveTab("trash")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "trash" ? "bg-white text-navy-950 shadow-xs" : "hover:text-navy-950"
              }`}
            >
              Trash ({trashDocuments.length})
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Audit Trail Active</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "UPLOADED", "UNDER_REVIEW", "APPROVED", "REJECTED", "NEEDS_CORRECTION"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                filter === st
                  ? "bg-navy-900 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {st === "ALL" ? "All Statuses" : st.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
          >
            <option value="ALL">All Categories</option>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </option>
            ))}
          </select>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search title or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950"
            />
          </div>
        </div>
      </div>

      {/* Document Queue */}
      {loading ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 text-xs">
          Loading vault dockets...
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
          <FileCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-navy-950">
            {activeTab === "trash" ? "No trashed files" : "Queue is Clear"}
          </div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === "trash"
              ? "All active documents are safely stored in Cloudflare R2."
              : "No documents matching the selected filters are awaiting verification."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider bg-slate-100 text-slate-700 uppercase">
                    {doc.category.replace(/_/g, " ")}
                  </span>
                  {getStatusBadge(doc.status)}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-navy-950 line-clamp-1">{doc.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium">{doc.client?.legal_name || "Direct Vault Docket"}</span>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-1 text-[11px] font-mono text-slate-500">
                  <div className="truncate flex items-center justify-between">
                    <span className="text-slate-400">File:</span>
                    <span className="font-bold text-slate-700 truncate max-w-[170px]">{doc.fileName || "File.pdf"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Size:</span>
                    <span>{doc.fileSizeBytes ? `${(doc.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB` : "N/A"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">
                      {activeTab === "trash" ? "Retention:" : "Uploaded:"}
                    </span>
                    <span className={activeTab === "trash" ? "text-amber-700 font-bold" : ""}>
                      {activeTab === "trash"
                        ? `${doc.daysRemaining !== undefined ? doc.daysRemaining : 30} days left`
                        : new Date(doc.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                    </span>
                  </div>
                </div>

                {doc.rejectionReason && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    <span className="font-bold">Reason: </span>
                    {doc.rejectionReason}
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePreview(doc.id, doc.title)}
                    title="Preview in browser (5-min signed URL)"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDownload(doc.id, doc.title)}
                    title="Download verified binary"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleViewAuditHistory(doc.id, doc.title)}
                    title="Audit History"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
                  >
                    <History className="w-4 h-4" />
                  </button>
                  {activeTab === "active" && (
                    <button
                      onClick={() => handleMoveToTrash(doc.id, doc.title)}
                      title="Move to Trash"
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {activeTab === "trash" ? (
                    <button
                      onClick={() => handleRestore(doc.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <>
                      {doc.status !== "APPROVED" && (
                        <button
                          onClick={() => handleUpdateStatus(doc.id, "APPROVED")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}
                      {doc.status !== "REJECTED" && (
                        <button
                          onClick={() => setRejectingDoc({ id: doc.id, title: doc.title, action: "REJECT" })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-bold text-xs cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                      {doc.status !== "NEEDS_CORRECTION" && (
                        <button
                          onClick={() => setRejectingDoc({ id: doc.id, title: doc.title, action: "CORRECTION" })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-700 font-bold text-xs cursor-pointer"
                        >
                          Fix
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewData && (
        <div className="fixed inset-0 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-4xl w-full h-[85vh] p-6 shadow-2xl border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-base font-black text-navy-950">{previewData.title}</h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {previewData.fileName} • 5-Minute Time-Limited Signed URL
                </p>
              </div>
              <button
                onClick={() => setPreviewData(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 bg-slate-100 rounded-xl mt-4 overflow-hidden relative border border-slate-200">
              {previewData.mimeType.includes("pdf") ? (
                <iframe
                  src={previewData.url}
                  title={previewData.title}
                  className="w-full h-full border-0"
                />
              ) : previewData.mimeType.includes("image") ? (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <img
                    src={previewData.url}
                    alt={previewData.title}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-xs"
                  />
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                  <FileText className="w-16 h-16 text-navy-950" />
                  <div className="text-sm font-bold text-navy-950">{previewData.fileName}</div>
                  <p className="text-xs text-slate-500 max-w-sm">
                    This file format ({previewData.mimeType}) cannot be directly previewed in the browser.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-4 shrink-0 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Encrypted Cloudflare R2 Vault</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewData(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Close
                </button>
                <a
                  href={previewData.url}
                  download={previewData.fileName}
                  className="px-5 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject / Request Correction Modal */}
      {rejectingDoc && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-black text-navy-950 mb-2">
              {rejectingDoc.action === "REJECT" ? "Reject Document" : "Request Client Correction"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter specific guidance for {rejectingDoc.title} so the client can rectify their submission.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateStatus(
                  rejectingDoc.id,
                  rejectingDoc.action === "REJECT" ? "REJECTED" : "NEEDS_CORRECTION",
                  rejectionReason
                );
              }}
              className="space-y-4 text-xs font-semibold"
            >
              <div>
                <label className="block text-slate-600 mb-1">Reason / Instructions *</label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Signature missing on page 3, or scan is illegible."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingDoc(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 disabled:opacity-50"
                >
                  {isProcessing ? "Processing..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      {auditLogs && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-navy-950" />
                <h3 className="text-base font-black text-navy-950">Audit Trail: {auditLogs.docTitle}</h3>
              </div>
              <button onClick={() => setAuditLogs(null)} className="p-1 rounded-lg text-slate-400 hover:text-navy-950">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto mt-4 space-y-3 pr-1 text-xs">
              {auditLogs.logs.length === 0 ? (
                <div className="text-center py-8 text-slate-400">No audit events recorded for this document yet.</div>
              ) : (
                auditLogs.logs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-navy-950 uppercase tracking-wider">{log.action}</span>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {new Date(log.created_at).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="text-slate-500">
                      Actor: <span className="font-medium text-slate-700">{log.user?.email || "System / Portal"}</span>
                      {log.ip_address && ` • IP: ${log.ip_address}`}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0 mt-3">
              <button
                onClick={() => setAuditLogs(null)}
                className="px-4 py-2 rounded-xl bg-navy-950 text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
