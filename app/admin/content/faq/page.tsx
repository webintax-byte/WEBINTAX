"use client";

import React, { useState, useEffect } from "react";
import {
  HelpCircle,
  Search,
  Plus,
  RefreshCw,
  Tag,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  XCircle,
  Sliders,
  Edit2,
} from "lucide-react";

export default function AdminFAQPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // New FAQ Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState("Direct Tax & ITR");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content/faq");
      const data = await res.json();
      setFaqs(data.faqs || []);
    } catch (err) {
      console.error("Error loading faqs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await fetch("/api/admin/content/faq", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: !currentStatus }),
      });
      setFaqs((prev) =>
        prev.map((f) => (f.id === id ? { ...f, is_active: !currentStatus } : f))
      );
    } catch (e) {
      console.error("Failed to toggle FAQ status:", e);
    }
  };

  const handleCreateFAQ = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || !answer) {
      alert("Question and Answer are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/content/faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          question,
          answer,
          display_order: Number(displayOrder),
          is_active: isActive,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setQuestion("");
        setAnswer("");
        setDisplayOrder(faqs.length + 1);
        fetchFaqs();
      } else {
        alert(data.error || "Failed to create FAQ");
      }
    } catch (err) {
      console.error("Error creating FAQ:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoriesList = Array.from(new Set(faqs.map((f) => f.category || "General")));

  const filteredFaqs = faqs.filter((f) => {
    const matchesSearch =
      (f.question || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (f.answer || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === "ALL" || f.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <HelpCircle className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Statutory FAQ & Client Knowledge Base
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                  {faqs.length} Entries
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Manage statutory compliance FAQs, display order ranking, and active public visibility.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchFaqs}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh FAQs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => {
              setDisplayOrder(faqs.length + 1);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search FAQs by question or answer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto text-xs font-bold text-slate-500">
          <span>Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 bg-white text-navy-950 font-bold focus:outline-hidden"
          >
            <option value="ALL">All Categories ({faqs.length})</option>
            {categoriesList.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* FAQ List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading FAQs...
          </div>
        ) : filteredFaqs.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            No FAQs match your search criteria.
          </div>
        ) : (
          filteredFaqs.map((f) => (
            <div
              key={f.id}
              className={`p-5 rounded-2xl border transition-all bg-white shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                !f.is_active ? "opacity-60 bg-slate-50 border-dashed" : "border-slate-200 hover:border-navy-950/40"
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-navy-950 text-white font-black text-[11px] flex items-center justify-center shrink-0">
                    #{f.display_order || 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold uppercase border border-amber-200">
                    {f.category || "General"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      f.is_active
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}
                  >
                    {f.is_active ? "Active" : "Hidden"}
                  </span>
                </div>

                <h3 className="text-sm font-black text-navy-950">{f.question}</h3>
                <p className="text-xs text-charcoal-700 font-medium leading-relaxed">{f.answer}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  onClick={() => handleToggleActive(f.id, f.is_active)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    f.is_active
                      ? "border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100"
                      : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                  }`}
                >
                  {f.is_active ? "Hide FAQ" : "Show FAQ"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE FAQ MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">Add Statutory FAQ</h2>
            <p className="text-xs text-slate-500 mb-4">
              Add clear question and answer guidance for client inquiries.
            </p>

            <form onSubmit={handleCreateFAQ} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="Direct Tax & ITR">Direct Tax & ITR</option>
                    <option value="GST Compliance">GST Compliance</option>
                    <option value="Corporate & ROC">Corporate & ROC</option>
                    <option value="Auditing & Assurance">Auditing & Assurance</option>
                    <option value="CMA & Bank Loan Financing">CMA & Bank Loan Financing</option>
                    <option value="General Advisory">General Advisory</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Display Order Ranking</label>
                  <input
                    type="number"
                    min="1"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Question Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. When is tax audit mandatory under Section 44AB?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Comprehensive Answer *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide precise regulatory guidance, section citations, and requirements..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-navy-950"
                />
                <label htmlFor="isActiveToggle" className="text-slate-700 cursor-pointer font-bold">
                  Make FAQ visible on public showcase page
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
