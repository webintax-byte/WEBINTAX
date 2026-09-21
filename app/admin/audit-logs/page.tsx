"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Search,
  RefreshCw,
  Clock,
  User,
  Activity,
  Globe,
  Download,
  CheckCircle2,
  FileCode,
  ShieldAlert,
  Lock,
  Calendar,
  Filter,
  Layers,
  ArrowUpDown,
  ExternalLink,
  Laptop,
} from "lucide-react";
import { AuditLogEntry, AuditAction } from "@/lib/services/audit.service";

const AUDIT_ACTIONS: { code: string; label: string; group: string }[] = [
  { code: "ALL", label: "All Audit Actions", group: "General" },
  { code: "LOGIN", label: "LOGIN (User Session Start)", group: "Authentication" },
  { code: "LOGOUT", label: "LOGOUT (User Session Termination)", group: "Authentication" },
  { code: "CLIENT_CREATED", label: "CLIENT_CREATED (New Client Onboarded)", group: "Clients" },
  { code: "CLIENT_UPDATED", label: "CLIENT_UPDATED (Master Modified)", group: "Clients" },
  { code: "CLIENT_DELETED", label: "CLIENT_DELETED (Client Archived/Purged)", group: "Clients" },
  { code: "SERVICE_CREATED", label: "SERVICE_CREATED (Service Request Initiated)", group: "Services" },
  { code: "DOCUMENT_UPLOADED", label: "DOCUMENT_UPLOADED (Filing / Vault Upload)", group: "Documents" },
  { code: "DOCUMENT_DOWNLOADED", label: "DOCUMENT_DOWNLOADED (Vault File Accessed)", group: "Documents" },
  { code: "DOCUMENT_DELETED", label: "DOCUMENT_DELETED (File Purged from Vault)", group: "Documents" },
  { code: "INVOICE_CREATED", label: "INVOICE_CREATED (GST Tax Invoice Issued)", group: "Billing" },
  { code: "PAYMENT_RECORDED", label: "PAYMENT_RECORDED (Remittance Logged)", group: "Billing" },
  { code: "USER_ROLE_CHANGED", label: "USER_ROLE_CHANGED (Permissions Mutated)", group: "Security" },
  { code: "SETTINGS_CHANGED", label: "SETTINGS_CHANGED (Firm Configs Updated)", group: "Security" },
];

const ENTITIES = [
  { id: "ALL", label: "All Entities" },
  { id: "clients", label: "Clients" },
  { id: "services", label: "Services" },
  { id: "documents", label: "Documents" },
  { id: "invoices", label: "Invoices" },
  { id: "payments", label: "Payments" },
  { id: "profiles", label: "Staff Profiles / Roles" },
  { id: "site_settings", label: "Practice Settings" },
  { id: "auth_sessions", label: "Auth Sessions" },
];

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (actionFilter !== "ALL") params.append("action", actionFilter);
      if (entityFilter !== "ALL") params.append("entity", entityFilter);
      if (searchTerm) params.append("search", searchTerm);
      params.append("role", "SUPER_ADMIN");

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
        setTotalCount(data.totalCount || (data.logs ? data.logs.length : 0));
      }
    } catch (err) {
      console.error("Error loading audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter, entityFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  const getActionBadge = (action: string) => {
    if (action.includes("DELETE")) {
      return "bg-rose-50 text-rose-700 border-rose-200";
    }
    if (action.includes("CREATE") || action.includes("UPLOADED")) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (action.includes("LOGIN") || action.includes("LOGOUT") || action.includes("ROLE") || action.includes("SETTINGS")) {
      return "bg-purple-50 text-purple-700 border-purple-200";
    }
    if (action.includes("PAYMENT") || action.includes("INVOICE")) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  const handleExportCSV = () => {
    const rows = logs.map((l) => [
      `"${l.created_at}"`,
      `"${l.action}"`,
      `"${l.entity_name}"`,
      `"${l.entity_id || ""}"`,
      `"${l.user_email || "system@webintax.com"}"`,
      `"${l.ip_address || "127.0.0.1"}"`,
      `"${(l.user_agent || "").replace(/"/g, '""')}"`,
      `"${JSON.stringify(l.new_values || {}).replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,Timestamp,Action,Entity,Entity_ID,User_Email,IP_Address,User_Agent,Payload\n" +
      rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `WEBINTAX_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Statutory & Practice Security Audit Trail
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-navy-950 text-white text-[10px] font-bold uppercase">
                  {totalCount} Immutable Records
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Append-only compliance ledger tracking 13 critical practice actions, IP signatures, and actor identities.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh audit records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Compliance Trail (CSV)</span>
          </button>
        </div>
      </div>

      {/* Security & Append-Only Guarantee Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-navy-950 text-white p-4 rounded-2xl border border-navy-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Architecture</p>
            <p className="text-sm font-black text-emerald-400 flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              Append-Only & Immutable
            </p>
            <p className="text-[11px] text-slate-300">Staff role modification blocked</p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-navy-900 text-emerald-400 border border-emerald-500/30">
            ENFORCED
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Action Coverage</p>
            <p className="text-sm font-black text-navy-950">13 Required Action Types</p>
            <p className="text-[11px] text-slate-500">Auth, Clients, Vault, Invoices, Roles</p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Audit Metadata</p>
            <p className="text-sm font-black text-navy-950">IP & User Agent Logged</p>
            <p className="text-[11px] text-slate-500">Captured safely on every event</p>
          </div>
          <Globe className="w-5 h-5 text-blue-600" />
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by action, entity ID, actor email, IP address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white text-navy-950 font-bold focus:outline-hidden"
            >
              {AUDIT_ACTIONS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.label}
                </option>
              ))}
            </select>

            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white text-navy-950 font-bold focus:outline-hidden"
            >
              {ENTITIES.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Audit Logs Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Timestamp (IST)</th>
                <th className="py-3 px-4">Action Event</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Entity ID</th>
                <th className="py-3 px-4">Actor / Email</th>
                <th className="py-3 px-4">Client IP</th>
                <th className="py-3 px-4 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                    Querying immutable audit logs from database...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No audit records match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`font-mono text-[10px] font-black px-2 py-0.5 rounded border uppercase ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700 uppercase text-[11px]">
                      {log.entity_name}
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500 truncate max-w-[120px]">
                      {log.entity_id || "—"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-bold text-navy-950">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[180px]">{log.user_email || "System Service"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Globe className="w-3 h-3 text-slate-400" />
                        <span>{log.ip_address || "127.0.0.1"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                        title="Inspect payload"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAYLOAD / DETAILS MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-navy-950">Audit Log Record Inspector</h3>
                  <span
                    className={`font-mono text-[10px] font-black px-2 py-0.5 rounded border uppercase ${getActionBadge(
                      selectedLog.action
                    )}`}
                  >
                    {selectedLog.action}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">ID: {selectedLog.id}</p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Environment Info */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-700 space-y-1">
                <div>
                  <span className="font-bold text-slate-500">Actor:</span> {selectedLog.user_email || "System"}
                </div>
                <div>
                  <span className="font-bold text-slate-500">IP Address:</span> {selectedLog.ip_address || "127.0.0.1"}
                </div>
                <div>
                  <span className="font-bold text-slate-500">Timestamp:</span> {new Date(selectedLog.created_at).toISOString()}
                </div>
                <div className="truncate">
                  <span className="font-bold text-slate-500">User Agent:</span> {selectedLog.user_agent || "Webintax Engine"}
                </div>
              </div>

              {/* State Changes */}
              {selectedLog.old_values && (
                <div>
                  <span className="font-bold text-slate-500 block mb-1">Previous State (Old Values):</span>
                  <pre className="p-3 bg-slate-100 text-slate-800 rounded-xl font-mono text-[11px] overflow-x-auto max-h-36">
                    {JSON.stringify(selectedLog.old_values, null, 2)}
                  </pre>
                </div>
              )}

              <div>
                <span className="font-bold text-slate-500 block mb-1">Mutated State / Payload (New Values):</span>
                <pre className="p-3 bg-navy-950 text-emerald-400 rounded-xl font-mono text-[11px] overflow-x-auto max-h-48">
                  {JSON.stringify(selectedLog.new_values || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
