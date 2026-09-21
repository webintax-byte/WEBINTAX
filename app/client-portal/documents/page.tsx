"use client";

import React, { useState, useEffect } from "react";
import {
  FolderLock,
  UploadCloud,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Search,
  Eye,
  RefreshCw,
  X,
  ShieldCheck,
} from "lucide-react";

export default function ClientDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Modals
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [replaceDoc, setReplaceDoc] = useState<any | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState("Entity KYC");
  const [isUploading, setIsUploading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/documents");
      const data = await res.json();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Error loading documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUploadOrReplace = async (e: React.FormEvent) => {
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

      const data = await res.json();
      if (data.success) {
        setIsUploadModalOpen(false);
        setReplaceDoc(null);
        setUploadTitle("");
        fetchDocuments();
      } else {
        alert(data.error || "Upload failed");
      }
    } catch (err) {
      console.error("Error uploading:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      (doc.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.category || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.file_name || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "ALL" || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <FolderLock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Statutory Document Vault</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Encrypted repository for verified entity records, incorporation dockets, returns, and challans
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDocuments}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh vault"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => {
              setReplaceDoc(null);
              setUploadTitle("");
              setIsUploadModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Cloudflare R2 Vault Banner */}
      <div className="p-4 rounded-xl bg-navy-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <span className="font-extrabold text-white">Client Data Privacy & Zero-Egress Encryption</span>
            <p className="text-slate-400 text-[11px]">
              Files are stored securely in Cloudflare R2. Access is restricted strictly to your authorized directors and assigned CA team.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-navy-900 px-2.5 py-1 rounded-full border border-navy-800 self-start sm:self-auto">
          TLS 1.3 • AES-256
        </span>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents by title or file name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-navy-950 font-semibold focus:outline-hidden"
          >
            <option value="ALL">All Vault Documents</option>
            <option value="Entity KYC">Entity KYC</option>
            <option value="Tax Identifier">Tax Identifiers</option>
            <option value="Financials">Financials & Statements</option>
            <option value="Address Proof">Address Proof</option>
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-16 text-center text-slate-400 text-xs font-semibold">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading encrypted documents...
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-400 text-xs">
            No documents found matching your filter.
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const isVerified = doc.status === "VERIFIED";
            const isRejected = doc.status === "REJECTED";

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-navy-950 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {doc.category || "General"}
                    </span>

                    {isVerified ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        VERIFIED
                      </span>
                    ) : isRejected ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200">
                        <AlertCircle className="w-3 h-3" />
                        REJECTED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        UNDER REVIEW
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-extrabold text-navy-950 leading-snug">
                    {doc.title}
                  </h3>

                  <div className="text-[11px] font-mono text-slate-500 mt-1 truncate">
                    {doc.file_name || "Document_Verified.pdf"}
                  </div>

                  {doc.rejection_reason && (
                    <div className="mt-2 p-2.5 rounded-xl bg-brand-red-50 border border-brand-red-200 text-[11px] text-brand-red-800 leading-relaxed font-medium">
                      <strong>CA Remark:</strong> {doc.rejection_reason}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400">
                    {doc.file_size || "1.5 MB"}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-slate-100 transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => alert(`Downloading document: ${doc.title}`)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-slate-100 transition-colors"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        setReplaceDoc(doc);
                        setUploadTitle(doc.title);
                        setIsUploadModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-brand-red-600 hover:bg-slate-100 transition-colors"
                      title="Replace file"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload / Replace Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">
                  {replaceDoc ? "Replace Document" : "Upload Document"}
                </h3>
                <p className="text-xs text-slate-500">
                  {replaceDoc ? `Replacing: ${replaceDoc.title}` : "Secure upload to your client vault"}
                </p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadOrReplace} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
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
                  <option value="Entity KYC">Entity KYC</option>
                  <option value="Tax Identifier">Tax Identifier (PAN/GSTIN)</option>
                  <option value="Financials">Financials & Statements</option>
                  <option value="Address Proof">Address Proof</option>
                  <option value="Statutory Forms">Statutory Forms & Declarations</option>
                </select>
              </div>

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
                  {isUploading ? "Uploading..." : replaceDoc ? "Confirm & Replace" : "Save Document"}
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
