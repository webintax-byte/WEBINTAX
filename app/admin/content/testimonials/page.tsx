"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquareQuote,
  Search,
  Plus,
  RefreshCw,
  Star,
  Building2,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Briefcase,
} from "lucide-react";

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // New Testimonial Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientDesignation, setClientDesignation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [serviceAvailed, setServiceAvailed] = useState("Corporate Tax & GST Audit");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isVerified, setIsVerified] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content/testimonials");
      const data = await res.json();
      setTestimonials(data.testimonials || []);
    } catch (err) {
      console.error("Error loading testimonials:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await fetch("/api/admin/content/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: !currentStatus }),
      });
      setTestimonials((prev) =>
        prev.map((t) => (t.id === id ? { ...t, is_active: !currentStatus } : t))
      );
    } catch (e) {
      console.error("Failed to toggle testimonial status:", e);
    }
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !quote) {
      alert("Client Name and Testimonial Quote are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/content/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName,
          client_designation: clientDesignation,
          company_name: companyName,
          service_availed: serviceAvailed,
          quote,
          rating,
          is_featured: isFeatured,
          is_verified: isVerified,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setClientName("");
        setClientDesignation("");
        setCompanyName("");
        setServiceAvailed("Corporate Tax & GST Audit");
        setQuote("");
        fetchTestimonials();
      } else {
        alert(data.error || "Failed to add testimonial");
      }
    } catch (err) {
      console.error("Error creating testimonial:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTestimonials = testimonials.filter((t) => {
    const s = searchTerm.toLowerCase();
    return (
      (t.client_name || "").toLowerCase().includes(s) ||
      (t.company_name || "").toLowerCase().includes(s) ||
      (t.quote || "").toLowerCase().includes(s) ||
      (t.service_availed || "").toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <MessageSquareQuote className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Verified Client Reviews & Testimonials
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                  Verified Engagements
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Authentic client endorsements across GST filings, tax audits, CMA reports, and MCA incorporations.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchTestimonials}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh testimonials"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Verified Testimonial</span>
          </button>
        </div>
      </div>

      {/* Compliance Rule Banner */}
      <div className="p-3.5 bg-blue-50/80 rounded-2xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2.5">
        <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" />
        <p className="font-medium">
          <strong>Practice Regulatory Policy:</strong> In accordance with statutory norms, all published reviews represent verified client retainers. Fake or unverified endorsements are strictly prohibited.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search testimonials by client, company, quote..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>
      </div>

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading verified client testimonials...
          </div>
        ) : filteredTestimonials.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            No testimonials found.
          </div>
        ) : (
          filteredTestimonials.map((t) => (
            <div
              key={t.id}
              className={`p-5 rounded-2xl border transition-all bg-white shadow-2xs flex flex-col justify-between space-y-4 ${
                !t.is_active ? "opacity-60 bg-slate-50 border-dashed" : "border-slate-200 hover:border-navy-950/40"
              }`}
            >
              <div className="space-y-3">
                {/* Rating & Verified Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified Client
                  </span>
                </div>

                {/* Quote */}
                <p className="text-xs text-charcoal-800 font-medium italic leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              {/* Client Info & Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-navy-950">{t.client_name}</p>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    {t.client_designation ? `${t.client_designation}, ` : ""}
                    <span className="text-navy-900">{t.company_name}</span>
                  </p>
                  {t.service_availed && (
                    <p className="text-[10px] text-purple-700 font-bold mt-0.5">
                      Service: {t.service_availed}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleToggleActive(t.id, t.is_active)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    t.is_active
                      ? "border-slate-200 text-slate-600 hover:bg-slate-100"
                      : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                  }`}
                >
                  {t.is_active ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE TESTIMONIAL MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-8">
            <h2 className="text-lg font-black text-navy-950 mb-1">Add Verified Testimonial</h2>
            <p className="text-xs text-slate-500 mb-4">
              Enter feedback received from verified corporate clients or retainers.
            </p>

            <form onSubmit={handleCreateTestimonial} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karthik Subramanian"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Managing Director"
                    value={clientDesignation}
                    onChange={(e) => setClientDesignation(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Company / Entity Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vertex Logistics Pvt Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Service Availed</label>
                  <select
                    value={serviceAvailed}
                    onChange={(e) => setServiceAvailed(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="Corporate Tax & GST Audit">Corporate Tax & GST Audit</option>
                    <option value="Company Incorporation & ROC">Company Incorporation & ROC</option>
                    <option value="CMA Bank Project Loan Report">CMA Bank Project Loan Report</option>
                    <option value="Accounts Payable & Virtual CFO">Accounts Payable & Virtual CFO</option>
                    <option value="Income Tax Scrutiny & Notice Defense">Income Tax Scrutiny & Notice Defense</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Client Feedback Quote *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter the authentic client review statement..."
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-slate-600 mb-1">Client Star Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value, 10) || 5)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden font-bold"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="featuredToggle"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-navy-950"
                  />
                  <label htmlFor="featuredToggle" className="text-slate-700 cursor-pointer font-bold">
                    Feature on Homepage Showcase
                  </label>
                </div>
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
                  {isSubmitting ? "Saving..." : "Save Testimonial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
