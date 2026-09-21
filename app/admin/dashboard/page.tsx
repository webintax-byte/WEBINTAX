"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CheckSquare,
  FileCheck,
  Clock,
  IndianRupee,
  Building2,
  Briefcase,
  Calendar,
  AlertTriangle,
  CreditCard,
  HardDrive,
  Zap,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  DashboardMetrics,
  AttentionItem,
  ChartDataSet,
} from "@/lib/services/admin-management";
import { formatINR } from "@/lib/utils";
import { AttentionCenter } from "@/components/admin/attention-center";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { QuickActionsModal } from "@/components/admin/quick-actions-modal";

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [attentionItems, setAttentionItems] = useState<AttentionItem[]>([]);
  const [charts, setCharts] = useState<ChartDataSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics || null);
        setAttentionItems(data.attentionItems || []);
        setCharts(data.charts || null);
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatStorage = (bytes: number) => {
    if (!bytes || bytes === 0) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* 1. Header Greeting & Attention Banner */}
      <div className="bg-navy-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-navy-800">
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-brand-red-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-900 border border-navy-700 text-xs font-bold text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-red-500" />
              <span>CA Practice Operations Console • Live Supabase Cloud</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              {getGreeting()}, Admin
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm font-medium">
              &ldquo;Here&apos;s what needs your attention today.&rdquo;
            </p>
          </div>

          {/* Quick Action Launchers */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsQuickActionsOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-lg transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Launch Quick Action</span>
            </button>

            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
              title="Refresh Live Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. ATTENTION CENTER */}
      <AttentionCenter items={attentionItems} />

      {/* 3. 11 REAL METRIC TILES */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Real-Time Practice KPIs (Supabase PostgreSQL)
          </h2>
          <span className="text-[11px] text-slate-400 font-semibold">Updated live</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
          {/* 1. Total Clients */}
          <Link
            href="/admin/clients"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Total Clients
              </span>
              <Building2 className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.totalClients : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Corporate portfolio</span>
          </Link>

          {/* 2. New Leads */}
          <Link
            href="/admin/leads?status=NEW"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                New Leads
              </span>
              <Users className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.newLeads : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Awaiting first contact</span>
          </Link>

          {/* 3. Pending Enquiries */}
          <Link
            href="/admin/crm/enquiries"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Enquiries
              </span>
              <Clock className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.pendingEnquiries : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Web intake forms</span>
          </Link>

          {/* 4. Active Services */}
          <Link
            href="/admin/services"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Active Services
              </span>
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.activeServices : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Across 6 practices</span>
          </Link>

          {/* 5. Pending Documents */}
          <Link
            href="/admin/documents"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Docs
              </span>
              <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.pendingDocuments : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Need CA review</span>
          </Link>

          {/* 6. Pending Tasks */}
          <Link
            href="/admin/tasks"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Tasks
              </span>
              <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.pendingTasks : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Active work board</span>
          </Link>

          {/* 7. Upcoming Appointments */}
          <Link
            href="/admin/appointments"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Appointments
              </span>
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.upcomingAppointments : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Upcoming consultations</span>
          </Link>

          {/* 8. Pending Invoices */}
          <Link
            href="/admin/billing/invoices?status=UNPAID"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Invoices
              </span>
              <CreditCard className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? metrics.pendingInvoices : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Awaiting payment</span>
          </Link>

          {/* 9. Overdue Invoices */}
          <Link
            href="/admin/billing/invoices?status=OVERDUE"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-brand-red-600 uppercase tracking-wider">
                Overdue Invoices
              </span>
              <AlertTriangle className="w-3.5 h-3.5 text-brand-red-600" />
            </div>
            <div className="text-2xl font-black text-brand-red-600">
              {metrics ? metrics.overdueInvoices : "—"}
            </div>
            <span className="text-[10px] text-brand-red-500 font-medium">Action required</span>
          </Link>

          {/* 10. Monthly Revenue */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                Monthly Revenue
              </span>
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-navy-950">
              {metrics ? formatINR(metrics.monthlyRevenue) : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Current calendar month</span>
          </div>

          {/* 11. Storage Used */}
          <Link
            href="/admin/documents?tab=storage"
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-navy-900 transition-all group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Storage Used
              </span>
              <HardDrive className="w-3.5 h-3.5 text-slate-600" />
            </div>
            <div className="text-2xl font-black text-navy-950 group-hover:text-brand-red-600 transition-colors">
              {metrics ? formatStorage(metrics.storageUsedBytes) : "—"}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Cloudflare R2 vault</span>
          </Link>
        </div>
      </div>

      {/* 4. 6 ANALYTICAL CHARTS (REAL SUPABASE DATA) */}
      {charts && <DashboardCharts charts={charts} />}

      {/* Quick Actions Modal */}
      <QuickActionsModal
        isOpen={isQuickActionsOpen}
        onClose={() => setIsQuickActionsOpen(false)}
        onRefresh={fetchDashboardData}
      />
    </div>
  );
}
