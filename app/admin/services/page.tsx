"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit,
  Clock,
  FileText,
  Filter,
  RefreshCw,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import { CatalogueService, ServiceCategory } from "@/lib/services/service-catalogue";

export default function AdminServicesPage() {
  const [services, setServices] = useState<CatalogueService[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/services");
      const json = await res.json();
      if (json.success) {
        setServices(json.services || []);
        setCategories(json.categories || []);
      }
    } catch (err) {
      console.error("Failed to load services:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleStatus = async (service: CatalogueService) => {
    setTogglingId(service.id);
    const newStatus = !service.is_active;
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setServices((prev) =>
          prev.map((s) => (s.id === service.id ? { ...s, is_active: newStatus } : s))
        );
      }
    } catch (err) {
      console.error("Failed to toggle status:", err);
    } finally {
      setTogglingId(null);
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesCat =
      selectedCategory === "ALL" ||
      s.category?.slug === selectedCategory ||
      s.category_id === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.category?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalCount = services.length;
  const activeCount = services.filter((s) => s.is_active).length;
  const docChecklistCount = services.reduce(
    (acc, s) => acc + (s.requirements?.required_documents?.length || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <Layers className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Service Catalogue Suite
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Manage all 48+ statutory practice offerings, document checklists, turnaround SLAs, and pricing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/admin/services/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Service</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Offerings
          </span>
          <div className="text-2xl font-black text-navy-950">{totalCount}</div>
          <p className="text-[11px] text-slate-400">Across 6 major categories</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
            Active Online
          </span>
          <div className="text-2xl font-black text-emerald-700">{activeCount}</div>
          <p className="text-[11px] text-slate-400">Available to clients</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-navy-700 uppercase tracking-wider">
            Practice Categories
          </span>
          <div className="text-2xl font-black text-navy-950">{categories.length}</div>
          <p className="text-[11px] text-slate-400">Tax, GST, MCA, ROC, etc.</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-brand-red-600 uppercase tracking-wider">
            Tracked Documents
          </span>
          <div className="text-2xl font-black text-brand-red-600">{docChecklistCount}</div>
          <p className="text-[11px] text-slate-400">Checklist compliance items</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-navy-950 text-white"
                  : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
              }`}
            >
              All Categories ({totalCount})
            </button>
            {categories.map((cat) => {
              const countInCat = services.filter((s) => s.category_id === cat.id).length;
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-navy-950 text-white"
                      : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.name} ({countInCat})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search service name or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Services Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-navy-950 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">Service & Category</th>
                <th className="py-3 px-3">Base Fee</th>
                <th className="py-3 px-3">Govt Fee</th>
                <th className="py-3 px-3">Timeline</th>
                <th className="py-3 px-3">Documents</th>
                <th className="py-3 px-3">Process Steps</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-charcoal-700">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-navy-900" />
                    Loading dynamic service catalogue from Supabase...
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No services found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredServices.map((service) => {
                  const docCount = service.requirements?.required_documents?.length || 0;
                  const stepCount = service.requirements?.process_steps?.length || 0;
                  const isToggling = togglingId === service.id;

                  return (
                    <tr
                      key={service.id}
                      className="hover:bg-slate-50/60 transition-colors group"
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-navy-950 text-sm flex items-center gap-1.5">
                          <span>{service.name}</span>
                          {service.requirements?.badge && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-red-50 text-brand-red-600 border border-brand-red-200 uppercase">
                              {service.requirements.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-semibold text-slate-500 text-[11px]">
                            {service.category?.name || "General"}
                          </span>
                          <span className="text-slate-300">•</span>
                          <code className="text-[10px] text-slate-400 font-mono">
                            /{service.slug}
                          </code>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-bold text-navy-950">
                        {formatINR(service.base_price)}
                      </td>

                      <td className="py-3 px-3 text-slate-500">
                        {service.govt_fee > 0 ? formatINR(service.govt_fee) : "At Actuals"}
                      </td>

                      <td className="py-3 px-3 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {service.turnaround_days} Days
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          <FileText className="w-3 h-3 text-slate-500" />
                          {docCount} Docs
                        </span>
                      </td>

                      <td className="py-3 px-3 text-slate-600 font-semibold">
                        {stepCount} Steps
                      </td>

                      <td className="py-3 px-3">
                        <button
                          onClick={() => handleToggleStatus(service)}
                          disabled={isToggling}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            service.is_active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200"
                          }`}
                        >
                          {service.is_active ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-slate-400" />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/services/${service.id}/edit`}
                            className="p-1.5 rounded-lg border border-slate-200 hover:border-navy-900 hover:bg-navy-50 text-slate-600 hover:text-navy-950 transition-colors"
                            title="Edit Service Details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            href={`/services/${service.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg border border-slate-200 hover:border-brand-red-600 hover:bg-brand-red-50 text-slate-600 hover:text-brand-red-600 transition-colors"
                            title="View Public Service Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
