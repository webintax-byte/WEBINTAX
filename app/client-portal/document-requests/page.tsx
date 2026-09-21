"use client";

import React, { useState, useEffect } from "react";
import {
  FileCheck2,
  AlertTriangle,
  UploadCloud,
  CheckCircle2,
  Clock,
  Calendar,
  RefreshCw,
  X,
  FileText,
} from "lucide-react";

export default function ClientDocumentRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload fulfillment modal
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/document-requests");
      const data = await res.json();
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Error loading document requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleFulfillRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/client/document-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: selectedRequest.id,
          document_title: selectedRequest.document_title,
          file_name: fileName || "Requested_Filing_Doc.pdf",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSelectedRequest(null);
        setFileName("");
        fetchRequests();
      } else {
        alert(data.error || "Failed to submit document");
      }
    } catch (err) {
      console.error("Error submitting document:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
              <FileCheck2 className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">CA Document Requests</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Working papers, identity credentials, and statements requested by your Chartered Accountant team
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRequests}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh requests"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Pending Banner */}
      {pendingCount > 0 ? (
        <div className="p-4 rounded-2xl bg-brand-red-50 border border-brand-red-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-red-600 text-white flex items-center justify-center font-bold shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-brand-red-950 block">
                {pendingCount} Document Requirement(s) Pending Action
              </span>
              <span className="text-brand-red-800 text-[11px]">
                Please upload the requested files before statutory filing deadlines.
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-bold text-emerald-950">
            All document requests are fulfilled and verified! Your filings are fully on schedule.
          </span>
        </div>
      )}

      {/* Document Requests List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs font-semibold">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Checking pending document requirements...
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            No active document requests from your CA team.
          </div>
        ) : (
          requests.map((req) => {
            const isPending = req.status === "PENDING";

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 max-w-3xl">
                  {/* Status Badge & Due Date */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {isPending ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200 uppercase">
                        <Clock className="w-3 h-3" />
                        Action Required
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        Uploaded & Under Review
                      </span>
                    )}

                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Due Date: <strong className="text-navy-950">{req.due_date || "Immediate"}</strong></span>
                    </div>
                  </div>

                  {/* Document Name */}
                  <h3 className="text-base font-extrabold text-navy-950">
                    {req.document_title}
                  </h3>

                  {/* Reason / Description */}
                  <p className="text-xs text-charcoal-600 leading-relaxed font-medium">
                    <strong className="text-slate-700">Reason / Usage:</strong> {req.description}
                  </p>
                </div>

                {/* Upload Button Action */}
                <div className="shrink-0 flex items-center gap-3">
                  {isPending ? (
                    <button
                      onClick={() => setSelectedRequest(req)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload Document</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4" />
                      Received by CA
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">Fulfill Document Request</h3>
                <p className="text-xs text-slate-500 line-clamp-1">{selectedRequest.document_title}</p>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFulfillRequest} className="space-y-4 text-xs font-semibold">
              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-600 space-y-1">
                <div><strong>Document:</strong> {selectedRequest.document_title}</div>
                <div><strong>Due Date:</strong> {selectedRequest.due_date || "Immediate"}</div>
              </div>

              {/* Drag and Drop Zone */}
              <div className="border-2 border-dashed border-slate-200 hover:border-navy-950 rounded-2xl p-6 text-center space-y-2 bg-slate-50 cursor-pointer">
                <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                <div className="font-bold text-navy-950 text-xs">Click to browse or drop file here</div>
                <div className="text-[10px] text-slate-400">PDF, JPG, PNG up to 25 MB</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit to CA Team"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
