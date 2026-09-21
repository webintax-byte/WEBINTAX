"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Calendar,
  Sparkles,
  ArrowUpRight,
  RefreshCw,
  FileText,
  ShieldCheck,
} from "lucide-react";

export default function ClientServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/services");
      const data = await res.json();
      setServices(data.services || []);
    } catch (err) {
      console.error("Error loading client services:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Briefcase className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">My Applied Services & Filings</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Real-time milestone tracking for your company&apos;s tax, GST, and MCA corporate services
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchServices}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh services"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/services"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <span>Explore New Services</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Services List */}
      <div className="space-y-5">
        {loading ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs font-semibold">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
            Loading your service mandates...
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            No active services found. Explore our catalogue to apply for statutory registrations and filings.
          </div>
        ) : (
          services.map((srv) => (
            <div
              key={srv.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
            >
              {/* Service Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                      Active Mandate
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      Ref: #{srv.id.slice(0, 8)}
                    </span>
                  </div>

                  <h2 className="text-base font-black text-navy-950">
                    {srv.service?.name || "Statutory Service"}
                  </h2>

                  <div className="text-xs text-slate-500 flex items-center gap-3 flex-wrap pt-0.5">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Target Date: <strong className="text-slate-700">{srv.target_completion_date || "30 Sep 2026"}</strong></span>
                    </div>
                    <span>•</span>
                    <div>
                      Priority: <strong className="text-brand-red-600 uppercase">{srv.priority || "HIGH"}</strong>
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 self-start sm:self-auto">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  {srv.pipeline?.stageName}
                </span>
              </div>

              {/* 5-Stage Visual Stepper Pipeline */}
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="grid grid-cols-5 gap-2 text-center">
                  {srv.pipeline?.stages?.map((st: any, sIdx: number) => {
                    const isCompleted = st.status === "completed";
                    const isCurrent = st.status === "current";

                    return (
                      <div key={st.name} className="flex flex-col items-center space-y-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                            isCompleted
                              ? "bg-emerald-600 text-white shadow-xs"
                              : isCurrent
                              ? "bg-navy-950 text-white ring-4 ring-blue-100 shadow-sm"
                              : "bg-slate-200 text-slate-400"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <span>{sIdx + 1}</span>
                          )}
                        </div>

                        <span
                          className={`text-[10px] sm:text-xs font-bold leading-tight ${
                            isCurrent
                              ? "text-navy-950 font-black"
                              : isCompleted
                              ? "text-emerald-800"
                              : "text-slate-400"
                          }`}
                        >
                          {st.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Service Deliverables */}
              {srv.service?.deliverables && srv.service.deliverables.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Guaranteed Mandate Deliverables
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {srv.service.deliverables.map((del: string, dIdx: number) => (
                      <div
                        key={dIdx}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 text-xs font-semibold text-charcoal-700"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{del}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
