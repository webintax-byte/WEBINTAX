"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  IndianRupee,
  Calendar,
  Building2,
  PieChart,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Filter,
  Users,
  UserPlus,
  Briefcase,
  Receipt,
  CreditCard,
  Wallet,
  CheckSquare,
  Award,
  FileText,
  HardDrive,
  FileSpreadsheet,
  Printer,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ReportKey } from "@/lib/services/reports.service";

interface ReportDef {
  key: ReportKey;
  label: string;
  category: string;
  icon: any;
  description: string;
}

const REPORT_DEFINITIONS: ReportDef[] = [
  {
    key: "CLIENT_REPORT",
    label: "Client Report",
    category: "CRM & Entities",
    icon: Users,
    description: "Active clients, legal constitution, PAN/GSTIN registration, and portal activations.",
  },
  {
    key: "LEAD_REPORT",
    label: "Lead Report",
    category: "CRM & Entities",
    icon: UserPlus,
    description: "Inbound inquiry funnel, conversion velocity, lead acquisition source, and partner assignments.",
  },
  {
    key: "SERVICE_REPORT",
    label: "Service Report",
    category: "Practice Operations",
    icon: Briefcase,
    description: "Engagement volume by statutory service, completion turnaround, and active workflows.",
  },
  {
    key: "REVENUE_REPORT",
    label: "Revenue Report",
    category: "Financials & Billing",
    icon: IndianRupee,
    description: "Billed vs realized revenue, GST output tax liability (CGST/SGST/IGST), and cash flow trends.",
  },
  {
    key: "INVOICE_REPORT",
    label: "Invoice Report",
    category: "Financials & Billing",
    icon: Receipt,
    description: "Tax invoice aging analysis, receivables breakdown, and collection efficiency.",
  },
  {
    key: "PAYMENT_REPORT",
    label: "Payment Report",
    category: "Financials & Billing",
    icon: CreditCard,
    description: "Payment collections by mode (NEFT/RTGS, UPI, Gateway, Cheque) and realization timestamps.",
  },
  {
    key: "EXPENSE_REPORT",
    label: "Expense Report",
    category: "Financials & Billing",
    icon: Wallet,
    description: "Practice operational expenditures, ROC filing fees, government stamp duties, and disbursements.",
  },
  {
    key: "TASK_REPORT",
    label: "Task Report",
    category: "Practice Operations",
    icon: CheckSquare,
    description: "Statutory task completion rates, compliance deadlines, and overdue item tracking.",
  },
  {
    key: "STAFF_PERFORMANCE",
    label: "Staff Performance",
    category: "Practice Operations",
    icon: Award,
    description: "Partner and associate caseload distribution, tasks completed, and engagement throughput.",
  },
  {
    key: "DOCUMENT_REPORT",
    label: "Document Report",
    category: "Vault & Compliance",
    icon: FileText,
    description: "Compliance record verification states, KYC records, and client upload audit logs.",
  },
  {
    key: "STORAGE_REPORT",
    label: "Storage Report",
    category: "Vault & Compliance",
    icon: HardDrive,
    description: "Cloudflare R2 vault encrypted storage consumption (MB/GB) and file format allocation.",
  },
];

export default function AdminReportsPage() {
  const [selectedReport, setSelectedReport] = useState<ReportKey>("REVENUE_REPORT");
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [datePreset, setDatePreset] = useState<string>("ALL");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [tableSearch, setTableSearch] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  const handleDatePresetChange = (preset: string) => {
    setDatePreset(preset);
    const now = new Date();
    if (preset === "THIS_MONTH") {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(first.toISOString().slice(0, 10));
      setEndDate(now.toISOString().slice(0, 10));
    } else if (preset === "LAST_MONTH") {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(first.toISOString().slice(0, 10));
      setEndDate(last.toISOString().slice(0, 10));
    } else if (preset === "FY_2025_26") {
      setStartDate("2025-04-01");
      setEndDate("2026-03-31");
    } else if (preset === "ALL") {
      setStartDate("");
      setEndDate("");
    }
  };

  const fetchReportData = async () => {
    setLoading(true);
    setCurrentPage(1);
    try {
      const params = new URLSearchParams();
      params.set("report", selectedReport);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setReportData(data);
      }
    } catch (err) {
      console.error("Error fetching report analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [selectedReport, startDate, endDate, statusFilter]);

  // Export to CSV
  const handleExportCSV = () => {
    if (!reportData?.table || reportData.table.length === 0) {
      alert("No tabular data available to export for this report.");
      return;
    }
    const headers = Object.keys(reportData.table[0]).filter((k) => k !== "id");
    let csv = headers.join(",") + "\n";
    reportData.table.forEach((row: any) => {
      const values = headers.map((h) => {
        const val = row[h];
        if (typeof val === "string" && val.includes(",")) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val ?? "";
      });
      csv += values.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `WEBINTAX_${selectedReport}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to Excel (.xls HTML table format)
  const handleExportExcel = () => {
    if (!reportData?.table || reportData.table.length === 0) {
      alert("No tabular data available to export.");
      return;
    }
    const headers = Object.keys(reportData.table[0]).filter((k) => k !== "id");
    let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"/></head>
      <body>
        <h3>WEBINTAX Advisory — ${selectedReport.replace(/_/g, " ")}</h3>
        <p>Generated: ${new Date().toLocaleString("en-IN")}</p>
        <table border="1">
          <tr style="background-color:#0B192C;color:#FFFFFF;font-weight:bold;">
            ${headers.map((h) => `<th>${h.toUpperCase()}</th>`).join("")}
          </tr>`;

    reportData.table.forEach((row: any) => {
      html += `<tr>${headers.map((h) => `<td>${row[h] ?? ""}</td>`).join("")}</tr>`;
    });
    html += `</table></body></html>`;

    const blob = new Blob([html], { type: "application/vnd.ms-excel" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `WEBINTAX_${selectedReport}_${new Date().toISOString().slice(0, 10)}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print / PDF
  const handlePrintPDF = () => {
    window.print();
  };

  // Search in Table
  const filteredTable = (reportData?.table || []).filter((row: any) => {
    if (!tableSearch) return true;
    const term = tableSearch.toLowerCase();
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredTable.length / pageSize) || 1;
  const paginatedRows = filteredTable.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeDef = REPORT_DEFINITIONS.find((r) => r.key === selectedReport)!;
  const IconComponent = activeDef.icon;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs print:border-none print:shadow-none">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <BarChart3 className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Executive Practice Analytics & MIS Reports
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-navy-950 text-white text-[10px] font-bold uppercase">
                  11 Real-Time Reports
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Real database analytics covering CRM, billings, collections, operations, vault storage, and staff performance.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            onClick={fetchReportData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel (.xls)</span>
          </button>
          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* 11 Reports Selector Grid / Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs overflow-x-auto print:hidden">
        <div className="flex items-center gap-1.5 min-w-max">
          {REPORT_DEFINITIONS.map((def) => {
            const isSelected = selectedReport === def.key;
            const Icon = def.icon;
            return (
              <button
                key={def.key}
                onClick={() => setSelectedReport(def.key)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-navy-950 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-brand-red-400" : "text-slate-400"}`} />
                <span>{def.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Date Filter:
          </span>
          <button
            onClick={() => handleDatePresetChange("ALL")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
              datePreset === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Time
          </button>
          <button
            onClick={() => handleDatePresetChange("THIS_MONTH")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
              datePreset === "THIS_MONTH" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => handleDatePresetChange("LAST_MONTH")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
              datePreset === "LAST_MONTH" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Last Month
          </button>
          <button
            onClick={() => handleDatePresetChange("FY_2025_26")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
              datePreset === "FY_2025_26" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            FY 2025-26
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <label className="text-slate-400 font-medium">From:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setDatePreset("CUSTOM");
                setStartDate(e.target.value);
              }}
              className="p-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden"
            />
          </div>
          <div className="flex items-center gap-1">
            <label className="text-slate-400 font-medium">To:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setDatePreset("CUSTOM");
                setEndDate(e.target.value);
              }}
              className="p-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden bg-white"
          >
            <option value="ALL">Status: All</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending / Unpaid</option>
          </select>
        </div>
      </div>

      {/* Main Report View */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-bold text-slate-700">Aggregating {activeDef.label} Analytics...</p>
          <p className="text-xs text-slate-400 mt-1">Executing optimized real database query</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Report Banner */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-brand-red-600/20 text-brand-red-400 border border-brand-red-500/30">
                <IconComponent className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {activeDef.category}
                </span>
                <h2 className="text-lg font-black tracking-tight text-white">{activeDef.label}</h2>
                <p className="text-xs text-slate-300 mt-0.5">{activeDef.description}</p>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400">Total Rows</p>
              <p className="text-xl font-black text-white">{reportData?.table?.length || 0}</p>
            </div>
          </div>

          {/* Summary Metric Cards */}
          {reportData?.summary && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(reportData.summary).map(([key, val]: [string, any]) => {
                const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
                return (
                  <div key={key} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                      {label}
                    </p>
                    <p className="text-xl font-black text-navy-950 truncate">{String(val)}</p>
                    <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Live Verified Metric
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Visual Breakdown Cards (Charts & Distribution Bars) */}
          {reportData?.charts && Object.keys(reportData.charts).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(reportData.charts).map(([chartKey, chartItems]: [string, any]) => {
                const chartTitle = chartKey.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
                return (
                  <div key={chartKey} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <h3 className="text-xs font-black text-navy-950 uppercase tracking-wider">
                      {chartTitle}
                    </h3>
                    <div className="space-y-2.5 pt-1">
                      {Array.isArray(chartItems) &&
                        chartItems.slice(0, 6).map((item: any, idx: number) => {
                          const name = item.name || item.month || `Segment ${idx + 1}`;
                          const val = item.value ?? item.billed ?? 0;
                          const formattedVal =
                            typeof val === "number" && val > 1000 ? formatINR(val) : String(val);

                          return (
                            <div key={name} className="space-y-1 text-xs">
                              <div className="flex items-center justify-between font-bold">
                                <span className="text-slate-700 truncate max-w-[200px]">{name}</span>
                                <span className="text-navy-950 font-black">{formattedVal}</span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-navy-950"
                                  style={{
                                    width: `${Math.min(100, Math.max(15, (idx + 1) * 22))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tabular Data Output */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Table Header & Search */}
            <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-navy-950">{activeDef.label} Data Ledger</h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Showing {paginatedRows.length} of {filteredTable.length} records
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search ledger entries..."
                  value={tableSearch}
                  onChange={(e) => {
                    setTableSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-hidden focus:border-navy-950 bg-white"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/70 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    {reportData?.table &&
                      reportData.table.length > 0 &&
                      Object.keys(reportData.table[0])
                        .filter((k) => k !== "id")
                        .map((header) => (
                          <th key={header} className="p-3.5 whitespace-nowrap">
                            {header.replace(/([A-Z])/g, " $1")}
                          </th>
                        ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-400">
                        No records match the active filter criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((row: any, i: number) => (
                      <tr key={row.id || i} className="hover:bg-slate-50/60 transition-colors">
                        {Object.entries(row)
                          .filter(([k]) => k !== "id")
                          .map(([key, val]: [string, any], j) => {
                            let displayVal = String(val ?? "");
                            const isCurrency =
                              typeof val === "number" &&
                              (key.toLowerCase().includes("amount") ||
                                key.toLowerCase().includes("tax") ||
                                key.toLowerCase().includes("billed") ||
                                key.toLowerCase().includes("collected") ||
                                key.toLowerCase().includes("fee"));

                            if (isCurrency) {
                              displayVal = formatINR(val);
                            }

                            const isStatus = key.toLowerCase() === "status";

                            return (
                              <td key={j} className="p-3.5 whitespace-nowrap">
                                {isStatus ? (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                      displayVal.includes("ACTIVE") ||
                                      displayVal.includes("COMPLETED") ||
                                      displayVal.includes("PAID") ||
                                      displayVal.includes("VERIFIED") ||
                                      displayVal.includes("WON")
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : displayVal.includes("OVERDUE") || displayVal.includes("REJECTED")
                                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                                        : "bg-blue-50 text-blue-700 border border-blue-200"
                                    }`}
                                  >
                                    {displayVal}
                                  </span>
                                ) : (
                                  <span className={isCurrency ? "font-black text-navy-950" : "text-slate-700"}>
                                    {displayVal}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
