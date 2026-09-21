"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  HelpCircle,
  MessageSquareQuote,
  BellRing,
  Users,
  FolderPlus,
  ArrowRight,
  RefreshCw,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Tag,
} from "lucide-react";

export default function AdminContentOverviewPage() {
  const [stats, setStats] = useState<any>({
    total_blogs: 3,
    total_faqs: 4,
    total_testimonials: 3,
    total_announcements: 2,
  });
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content");
      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Error loading content stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const cmsCards = [
    {
      title: "Blog & Knowledge Articles",
      description: "Author statutory analysis, advance tax guides, GST audit checklists, and MCA circular reviews.",
      count: stats.total_blogs,
      href: "/admin/content/blog",
      icon: FileText,
      color: "purple",
      badge: "SEO Optimized",
    },
    {
      title: "Statutory FAQs",
      description: "Client service guidance, section citations, tax audit thresholds, and compliance workflows.",
      count: stats.total_faqs,
      href: "/admin/content/faq",
      icon: HelpCircle,
      color: "amber",
      badge: "Knowledge Base",
    },
    {
      title: "Verified Testimonials",
      description: "Authentic corporate client reviews with verified engagement badges and ratings.",
      count: stats.total_testimonials,
      href: "/admin/content/testimonials",
      icon: MessageSquareQuote,
      color: "emerald",
      badge: "Verified Clients",
    },
    {
      title: "Compliance Announcements",
      description: "Public broadcast banners for statutory deadlines, tax cut-offs, and MCA alerts.",
      count: stats.total_announcements,
      href: "/admin/content/announcements",
      icon: BellRing,
      color: "brand-red",
      badge: "Live Banners",
    },
    {
      title: "Practice Team Roster",
      description: "Official profiles for Yusuf Ahmed A, Praveen Vijayan, Aaqib Musthafa CMA., and staff.",
      count: 3,
      href: "/admin/team",
      icon: Users,
      color: "blue",
      badge: "Partners & Staff",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-navy-950 text-white shadow-xs">
              <FileText className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Content Management & Publishing System (CMS)
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[10px] font-bold uppercase">
                  CMS Control Hub
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Manage practice articles, categories, FAQs, verified testimonials, team profiles, and compliance alerts.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchOverview}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh overview"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/admin/content/blog"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <span>Open Blog Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* CMS Management Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cmsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:border-navy-950/40 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-slate-100 text-navy-950 group-hover:bg-navy-950 group-hover:text-white transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase border border-slate-200">
                    {card.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xl font-black text-navy-950">{card.count}</span>
                  <span className="text-xs text-slate-400 font-medium ml-1">Items</span>
                </div>
                <Link
                  href={card.href}
                  className="flex items-center gap-1.5 text-xs font-bold text-navy-950 hover:text-brand-red-600 transition-colors"
                >
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
