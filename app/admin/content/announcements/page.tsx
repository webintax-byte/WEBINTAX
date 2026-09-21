"use client";

import React, { useState, useEffect } from "react";
import {
  BellRing,
  Search,
  Plus,
  RefreshCw,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Users,
  Clock,
  Sparkles,
  Megaphone,
} from "lucide-react";

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // New Announcement Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [badgeText, setBadgeText] = useState("URGENT COMPLIANCE");
  const [targetAudience, setTargetAudience] = useState("ALL_CLIENTS");
  const [content, setContent] = useState("");
  const [linkUrl, setLinkUrl] = useState("/services");
  const [expiresAt, setExpiresAt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content/announcements");
      const data = await res.json();
      setAnnouncements(data.announcements || []);
    } catch (err) {
      console.error("Error loading announcements:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await fetch("/api/admin/content/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: !currentStatus }),
      });
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, is_active: !currentStatus } : a))
      );
    } catch (e) {
      console.error("Failed to toggle announcement:", e);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      alert("Title and Content are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/content/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          badge_text: badgeText,
          target_audience: targetAudience,
          content,
          link_url: linkUrl,
          expires_at: expiresAt || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setTitle("");
        setContent("");
        setLinkUrl("/services");
        setExpiresAt("");
        fetchAnnouncements();
      } else {
        alert(data.error || "Failed to create announcement");
      }
    } catch (err) {
      console.error("Error creating announcement:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAnnouncements = announcements.filter((a) => {
    const s = searchTerm.toLowerCase();
    return (
      (a.title || "").toLowerCase().includes(s) ||
      (a.content || "").toLowerCase().includes(s) ||
      (a.badge_text || "").toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
              <BellRing className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Public Compliance Announcements & Alerts
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-brand-red-100 text-brand-red-800 text-[10px] font-bold uppercase">
                  {announcements.length} Broadcasts
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Broadcast practice notices, advance tax cut-offs, MCA deadlines, and GST regulatory bulletins.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchAnnouncements}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh announcements"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Announcement</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search announcements by headline or text..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading announcements...
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            No active announcements found.
          </div>
        ) : (
          filteredAnnouncements.map((a) => (
            <div
              key={a.id}
              className={`p-5 rounded-2xl border transition-all bg-white shadow-2xs flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                !a.is_active ? "opacity-60 bg-slate-50 border-dashed" : "border-slate-200 hover:border-navy-950/40"
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                      a.badge_text?.includes("URGENT")
                        ? "bg-brand-red-50 text-brand-red-700 border-brand-red-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {a.badge_text || "NOTICE"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      a.is_active
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}
                  >
                    {a.is_active ? "Live" : "Inactive"}
                  </span>
                  {a.expires_at && (
                    <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Expires: {new Date(a.expires_at).toLocaleDateString("en-IN")}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-black text-navy-950">{a.title}</h3>
                <p className="text-xs text-charcoal-700 font-medium leading-relaxed">{a.content}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {a.link_url && (
                  <a
                    href={a.link_url}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <span>View Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  onClick={() => handleToggleActive(a.id, a.is_active)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    a.is_active
                      ? "border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100"
                      : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                  }`}
                >
                  {a.is_active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE ANNOUNCEMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-8">
            <h2 className="text-lg font-black text-navy-950 mb-1">Publish Compliance Announcement</h2>
            <p className="text-xs text-slate-500 mb-4">
              Display a top banner and portal alert for statutory due dates or advisory notices.
            </p>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Badge Type</label>
                  <select
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                  >
                    <option value="URGENT COMPLIANCE">URGENT COMPLIANCE</option>
                    <option value="REGULATORY UPDATE">REGULATORY UPDATE</option>
                    <option value="STATUTORY NOTICE">STATUTORY NOTICE</option>
                    <option value="PRACTICE ANNOUNCEMENT">PRACTICE ANNOUNCEMENT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="ALL_CLIENTS">All Clients & Visitors</option>
                    <option value="CORPORATE_ENTITIES">Corporate (Pvt Ltd / LLP)</option>
                    <option value="INDIVIDUAL_ASSESSEES">Individual Taxpayers</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Announcement Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advance Tax Q4 Cut-off Reminder"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Broadcast Content *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detail the statutory advisory message, cut-off date, penalty clause, and action instructions..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Action Link URL</label>
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="/services/taxation"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Expiration Cut-off Date</label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden"
                  />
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
                  {isSubmitting ? "Broadcasting..." : "Broadcast Announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
