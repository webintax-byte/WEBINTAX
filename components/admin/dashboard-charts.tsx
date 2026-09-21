"use client";

import React from "react";
import {
  TrendingUp,
  Filter,
  BarChart3,
  PieChart,
  CheckCircle2,
  FileCheck2,
} from "lucide-react";
import { ChartDataSet } from "@/lib/services/admin-management";
import { formatINR } from "@/lib/utils";

interface DashboardChartsProps {
  charts: ChartDataSet;
}

export function DashboardCharts({ charts }: DashboardChartsProps) {
  const { clientGrowth, leadConversion, monthlyRevenue, popularServices, pendingWork, documentActivity } = charts;

  return (
    <div className="space-y-6">
      {/* 2 Top Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Lead Conversion Funnel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                <Filter className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-950">Lead Conversion Funnel</h3>
                <p className="text-xs text-charcoal-600">Statutory client conversion journey</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
              Real-time
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {leadConversion.map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-navy-950">{step.stage}</span>
                  <span className="text-slate-500 font-mono">
                    <strong>{step.count}</strong> ({step.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-navy-900 to-brand-red-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(step.percentage, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Client Growth */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-950">Client Portfolio Growth</h3>
                <p className="text-xs text-charcoal-600">Monthly new registered client trajectory</p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
              FY 2025-26
            </span>
          </div>

          <div className="pt-4 h-44 flex items-end justify-between gap-3 px-2">
            {clientGrowth.map((g, idx) => {
              const maxCount = Math.max(...clientGrowth.map((c) => c.count), 5);
              const heightPercent = Math.max(12, Math.round((g.count / maxCount) * 100));

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] font-bold text-navy-950 opacity-0 group-hover:opacity-100 transition-opacity">
                    {g.count}
                  </span>
                  <div className="w-full bg-slate-100 rounded-t-lg h-32 flex items-end">
                    <div
                      className="w-full bg-navy-950 group-hover:bg-brand-red-600 rounded-t-lg transition-all duration-300"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500">{g.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Secondary Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 3. Monthly Revenue Trend */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Revenue Trend
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <BarChart3 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-navy-950">₹0</span>
            <span className="text-[11px] text-slate-400 font-semibold">collected</span>
          </div>

          <div className="pt-2 flex items-end gap-1.5 h-16">
            {monthlyRevenue.map((r, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-slate-100 h-10 rounded-t flex items-end">
                  <div
                    className="w-full bg-emerald-500 rounded-t"
                    style={{ height: `${r.revenue > 0 ? 80 : 15}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 font-bold">{r.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Popular Services */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Popular Services
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
              <PieChart className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            {popularServices.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No engagements active</p>
            ) : (
              popularServices.slice(0, 3).map((s, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="font-semibold text-navy-950 truncate max-w-[130px]">
                    {s.name}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                    Active
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 5. Workload Matrix */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Workload Status
            </span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {pendingWork.map((w, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${w.color}`} />
                  <span className="font-semibold text-charcoal-700">{w.status}</span>
                </div>
                <span className="font-bold text-navy-950">{w.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Document Vault Activity */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Vault Activity
            </span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
              <FileCheck2 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xl font-black text-navy-950">256-Bit</span>
            <p className="text-[11px] text-slate-400">Encrypted Cloudflare R2</p>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
            <span className="text-slate-500">Security NDA:</span>
            <span className="font-bold text-emerald-600">Active (ICAI)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
