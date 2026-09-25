"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Trash2,
  RotateCcw,
  Edit2,
  Tag,
  X,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  FileArchive,
  Image as ImageIcon,
} from "lucide-react";
import { DOCUMENT_CATEGORIES, DocumentCategory, DocumentStatus } from "@/types/documents";

interface VaultDocument {
  id: string;
  clientId: string;
  serviceRequestId?: string;
  title: string;
  category: DocumentCategory;
  status: DocumentStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  fileName?: string;
  fileSizeBytes?: number;
  mimeType?: string;
  createdAt: string;
  deletedAt?: string;
  trashExpiresAt?: string;
  daysRemaining?: number;
}

export default function ClientDocumentsPage() {
  const [activeTab, setActiveTab] = useState<"active" | "trash">("active");
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [trashDocuments, setTrashDocuments] = useState<VaultDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // Modals & Actions
  const [previewData, setPreviewData] = useState<{ url: string; title: string; mimeType: string; fileName: string } | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [renameDoc, setRenameDoc] = useState<VaultDocument | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [categoryDoc, setCategoryDoc] = useState<VaultDocument | null>(null);
  const [newCategory, setNewCategory] = useState<DocumentCategory>("PAN");

  // Upload Form State
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>("PAN");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const [activeRes, trashRes] = await Promise.all([
        fetch("/api/client/documents"),
        fetch("/api/documents/trash"),
      ]);

      const activeData = await activeRes.json();
      const trashData = await trashRes.json();

      setDocuments(activeData.documents || []);
      setTrashDocuments(trashData.trash || []);
    } catch (err) {
      console.error("Error loading documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!uploadTitle) {
        // Default title to base file name without extension
        const base = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
        setUploadTitle(base.replace(/[_-]/g, " "));
      }
      setUploadError("");
    }
  };

  const handleDirectR2Upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) {
      setUploadError("Document title is required.");
      return;
    }
    if (!selectedFile) {
      setUploadError("Please select a file to upload.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setUploadError("File size exceeds statutory maximum of 50 MB.");
      return;
    }

    setIsUploading(true);
    setUploadError("");

    try {
      // 1. Get pre-signed PUT URL from server
      const ticketRes = await fetch("/api/documents/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: selectedFile.name,
          fileSizeBytes: selectedFile.size,
          mimeType: selectedFile.type || "application/octet-stream",
          category: uploadCategory,
        }),
      });

      const ticketData = await ticketRes.json();
      if (!ticketData.success) {
        throw new Error(ticketData.error || "Failed to generate secure upload ticket.");
      }

      // 2. Upload file directly to Cloudflare R2 bucket
      const uploadRes = await fetch(ticketData.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": selectedFile.type || "application/octet-stream",
        },
        body: selectedFile,
      });

      if (!uploadRes.ok) {
        throw new Error(`Cloudflare R2 rejected upload: ${uploadRes.statusText}`);
      }

      // 3. Register document in Supabase metadata
      const regRes = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadTitle.trim(),
          category: uploadCategory,
          fileName: ticketData.fileName || selectedFile.name,
          fileSizeBytes: selectedFile.size,
          mimeType: selectedFile.type || "application/pdf",
          storageKey: ticketData.storageKey,
        }),
      });

      const regData = await regRes.json();
      if (!regData.success) {
        throw new Error(regData.error || "Failed to register document in vault.");
      }

      // Reset form
      setIsUploadModalOpen(false);
      setSelectedFile(null);
      setUploadTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchDocuments();
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "An unexpected error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handlePreview = async (docId: string, title: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}/preview`);
      const data = await res.json();
      if (data.success && data.previewUrl) {
        setPreviewData({
          url: data.previewUrl,
          title,
          mimeType: data.mimeType || "application/pdf",
          fileName: data.fileName || "document",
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
      const res = await fetch(`/api/documents/${docId}/download`);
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

  const handleMoveToTrash = async (docId: string, title: string) => {
    if (!confirm(`Are you sure you want to move "${title}" to Trash? It will be retained for 30 days before permanent deletion.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/documents?id=${docId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      } else {
        alert(data.error || "Failed to move document to Trash.");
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

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameDoc || !newTitle.trim()) return;

    try {
      const res = await fetch(`/api/documents/${renameDoc.id}/rename`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newTitle: newTitle.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setRenameDoc(null);
        fetchDocuments();
      } else {
        alert(data.error || "Failed to rename document.");
      }
    } catch (_err) {
      alert("Error renaming document.");
    }
  };

  const handleChangeCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryDoc || !newCategory) return;

    try {
      const res = await fetch(`/api/documents/${categoryDoc.id}/category`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: newCategory }),
      });
      const data = await res.json();
      if (data.success) {
        setCategoryDoc(null);
        fetchDocuments();
      } else {
        alert(data.error || "Failed to update category.");
      }
    } catch (_err) {
      alert("Error updating category.");
    }
  };

  const displayedList = activeTab === "active" ? documents : trashDocuments;

  const filteredDocs = displayedList.filter((doc) => {
    const matchesSearch =
      (doc.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.category || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.fileName || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "ALL" || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getFileIcon = (mime?: string) => {
    if (!mime) return <FileText className="w-5 h-5 text-slate-500" />;
    if (mime.includes("pdf")) return <FileText className="w-5 h-5 text-red-500" />;
    if (mime.includes("sheet") || mime.includes("excel") || mime.includes("csv"))
      return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
    if (mime.includes("image")) return <ImageIcon className="w-5 h-5 text-blue-500" />;
    if (mime.includes("zip")) return <FileArchive className="w-5 h-5 text-amber-500" />;
    return <FileText className="w-5 h-5 text-slate-500" />;
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <FolderLock className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-black text-navy-950">Encrypted Document Vault</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Private Cloudflare R2 Vault with 256-bit encryption. Binaries never touch database servers.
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

          <button
            onClick={() => {
              setUploadError("");
              setSelectedFile(null);
              setUploadTitle("");
              setIsUploadModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, filename or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-slate-500 font-medium whitespace-nowrap">Category:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-56 p-2 rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
          >
            <option value="ALL">All Categories ({DOCUMENT_CATEGORIES.length})</option>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Trash Notice if on Trash Tab */}
      {activeTab === "trash" && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center gap-3 text-xs text-amber-800">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <span className="font-bold">30-Day Trash Retention Policy:</span> Trashed files are safely preserved for 30
            days. You can restore them anytime back to the active vault.
          </div>
        </div>
      )}

      {/* Document Grid / Table */}
      {loading ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 text-xs">
          Loading documents...
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
          <FolderLock className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-navy-950">
            {activeTab === "trash" ? "Trash is Empty" : "No documents found"}
          </div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === "trash"
              ? "Deleted files will appear here for 30 days before permanent deletion."
              : "Upload client identification, tax returns, incorporation certificates, or audit dockets."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Document Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">{activeTab === "trash" ? "Retention" : "Uploaded"}</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-slate-100 border border-slate-200/60 shrink-0">
                          {getFileIcon(doc.mimeType)}
                        </div>
                        <div>
                          <div className="font-bold text-navy-950">{doc.title}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {doc.fileName || "File uploaded"}
                            {doc.fileSizeBytes ? ` • ${(doc.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {doc.category.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(doc.status)}</td>
                    <td className="py-3 px-4 text-slate-500">
                      {activeTab === "trash" ? (
                        <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {doc.daysRemaining !== undefined ? `${doc.daysRemaining} days left` : "30 days left"}
                        </span>
                      ) : (
                        new Date(doc.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {activeTab === "active" ? (
                          <>
                            {/* Preview */}
                            <button
                              onClick={() => handlePreview(doc.id, doc.title)}
                              title="Preview (5-min signed URL)"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Download */}
                            <button
                              onClick={() => handleDownload(doc.id, doc.title)}
                              title="Download"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </button>

                            {/* Rename */}
                            <button
                              onClick={() => {
                                setRenameDoc(doc);
                                setNewTitle(doc.title);
                              }}
                              title="Rename"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            {/* Change Category */}
                            <button
                              onClick={() => {
                                setCategoryDoc(doc);
                                setNewCategory(doc.category);
                              }}
                              title="Change Category"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                              <Tag className="w-4 h-4" />
                            </button>

                            {/* Move to Trash */}
                            <button
                              onClick={() => handleMoveToTrash(doc.id, doc.title)}
                              title="Move to Trash"
                              className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            {/* Restore */}
                            <button
                              onClick={() => handleRestore(doc.id)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold border border-emerald-200 cursor-pointer transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-navy-950" />
                <h3 className="text-base font-black text-navy-950">Upload to Private R2 Vault</h3>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDirectR2Upload} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FY 2025-26 Form 16 Part A"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Statutory Category *</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* File input */}
              <div>
                <label className="block text-slate-600 mb-1">Select File (Max 50 MB) *</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-navy-950 rounded-2xl p-6 text-center space-y-2 bg-slate-50 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                  <div className="font-bold text-navy-950">
                    {selectedFile ? selectedFile.name : "Click to select file or drag here"}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Supported: PDF, JPG, PNG, WEBP, DOCX, XLSX, CSV, ZIP (Up to 50 MB)
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv,.zip"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {uploadError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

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
                  disabled={isUploading || !selectedFile}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Encrypting & Uploading...</span>
                    </>
                  ) : (
                    <span>Upload to Vault</span>
                  )}
                </button>
              </div>
            </form>
          </div>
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
                    This file format ({previewData.mimeType}) cannot be directly previewed in the browser. Please
                    download the file to view.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-4 shrink-0 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Private Cloudflare R2 Vault</span>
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

      {/* Rename Modal */}
      {renameDoc && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-black text-navy-950 mb-3">Rename Document</h3>
            <form onSubmit={handleRename} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">New Document Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRenameDoc(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-navy-950 text-white font-bold hover:bg-navy-900"
                >
                  Save Rename
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Change Modal */}
      {categoryDoc && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-black text-navy-950 mb-3">Change Document Category</h3>
            <form onSubmit={handleChangeCategory} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Select New Statutory Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as DocumentCategory)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCategoryDoc(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-navy-950 text-white font-bold hover:bg-navy-900"
                >
                  Move Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
