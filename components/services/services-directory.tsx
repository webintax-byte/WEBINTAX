"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  FileCheck2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Receipt,
  TrendingUp,
  Briefcase,
  Award,
  Sparkles,
  Layers,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import { CatalogueService, ServiceCategory } from "@/lib/services/service-catalogue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ServicesDirectoryProps {
  categories: ServiceCategory[];
  services: CatalogueService[];
}

const CATEGORY_ICONS: Record<string, any> = {
  taxation: Receipt,
  gst: Receipt,
  business_registration: Building2,
  accounting: TrendingUp,
  compliance: Briefcase,
  certifications: Award,
};

export function ServicesDirectory({
  categories,
  services,
}: ServicesDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredServices = useMemo(() => {
    return services.filter((srv) => {
      const matchesCategory =
        selectedCategory === "ALL" ||
        srv.category?.slug === selectedCategory ||
        srv.category_id === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        srv.name.toLowerCase().includes(q) ||
        srv.slug.toLowerCase().includes(q) ||
        (srv.short_description || "").toLowerCase().includes(q) ||
        (srv.requirements?.tagline || "").toLowerCase().includes(q) ||
        (srv.category?.name || "").toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [services, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Category Tabs & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-navy-950 text-white shadow-xs"
                  : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
              }`}
            >
              All Services ({services.length})
            </button>
            {categories.map((cat) => {
              const count = services.filter(
                (s) => s.category?.slug === cat.slug || s.category_id === cat.id
              ).length;
              const isSelected = selectedCategory === cat.slug;
              const IconComp = CATEGORY_ICONS[cat.slug] || Layers;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-navy-950 text-white shadow-xs"
                      : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? "bg-navy-800 text-slate-200" : "bg-white text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, GST, ROC, ITR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900 focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-3">
          <p className="text-sm font-bold text-navy-950">No matching services found</p>
          <p className="text-xs text-charcoal-600">
            We couldn't find any practice services matching &ldquo;{searchQuery}&rdquo;. Try another search term or reset category filters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("ALL");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl bg-navy-950 text-white text-xs font-bold hover:bg-navy-900 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((srv) => {
            const reqDocs = srv.requirements?.required_documents || [];
            const benefits = srv.requirements?.benefits || [];
            const badgeText = srv.requirements?.badge;

            return (
              <div
                key={srv.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-6 space-y-4">
                  {/* Category & Badge Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-900 border border-navy-100 uppercase tracking-wider">
                      {srv.category?.name || "General"}
                    </span>
                    {badgeText && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200 uppercase tracking-wider">
                        {badgeText}
                      </span>
                    )}
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h3 className="text-lg font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors">
                      <Link href={`/services/${srv.slug}`}>{srv.name}</Link>
                    </h3>
                    {srv.requirements?.tagline && (
                      <p className="text-xs font-semibold text-brand-red-600/90 mt-0.5 line-clamp-1">
                        {srv.requirements.tagline}
                      </p>
                    )}
                  </div>

                  {/* Short description */}
                  <p className="text-xs text-charcoal-600 leading-relaxed line-clamp-2">
                    {srv.short_description || srv.full_description}
                  </p>

                  {/* Key Highlights (Benefits snippet) */}
                  {benefits.length > 0 && (
                    <ul className="space-y-1.5 pt-1 border-t border-slate-100 text-[11px] text-charcoal-700">
                      {benefits.slice(0, 2).map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5 line-clamp-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-brand-green-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Badges Strip: Timeline & Document Checklist */}
                  <div className="flex items-center gap-3 pt-2 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-navy-800" />
                      <strong>{srv.turnaround_days} Days SLA</strong>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-1">
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                      <strong>{reqDocs.length} Docs Required</strong>
                    </span>
                  </div>
                </div>

                {/* Footer Pricing & CTA */}
                <div className="bg-slate-50/90 p-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Starting At
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-black text-navy-950">
                        {formatINR(srv.base_price)}
                      </span>
                      {srv.govt_fee > 0 && (
                        <span className="text-[10px] text-slate-400 font-semibold">
                          + {formatINR(srv.govt_fee)} Govt
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/services/${srv.slug}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
