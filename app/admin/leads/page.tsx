"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  Plus,
  Calendar,
  UserCheck,
  Filter,
  ArrowUpDown,
  Clock,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import {
  LeadRecord,
  StaffProfile,
  LeadStatus,
  ALL_LEAD_STATUSES,
  ALL_LEAD_SOURCES,
  formatSource,
  LeadFollowupRecord,
} from "@/lib/services/crm.service";
import { formatINR } from "@/lib/utils";
import { TodayFollowups } from "@/components/admin/crm/today-followups";
import { LeadModal } from "@/components/admin/crm/lead-modal";
import { FollowupModal } from "@/components/admin/crm/followup-modal";
import { ConvertModal } from "@/components/admin/crm/convert-modal";
import { LeadDrawer } from "@/components/admin/crm/lead-drawer";

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters & Sorting
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");
  const [staffFilter, setStaffFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"created_at" | "full_name" | "status" | "estimated_value">("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Metrics & Staff
  const [metrics, setMetrics] = useState<Record<LeadStatus, number>>({
    NEW: 0,
    CONTACTED: 0,
    QUALIFIED: 0,
    PROPOSAL_SENT: 0,
    FOLLOW_UP: 0,
    CONVERTED: 0,
    LOST: 0,
  });
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);

  // Followups widget data
  const [todayFollowups, setTodayFollowups] = useState<LeadFollowupRecord[]>([]);
  const [overdueFollowups, setOverdueFollowups] = useState<LeadFollowupRecord[]>([]);

  // Modals & Drawers state
  const [selectedLeadForDrawer, setSelectedLeadForDrawer] = useState<LeadRecord | null>(null);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadRecord | null>(null);
  const [isFollowupModalOpen, setIsFollowupModalOpen] = useState(false);
  const [followupLeadTarget, setFollowupLeadTarget] = useState<LeadRecord | null>(null);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [convertLeadTarget, setConvertLeadTarget] = useState<LeadRecord | null>(null);

  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Fetch Leads List
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (sourceFilter !== "ALL") params.set("source", sourceFilter);
      if (staffFilter !== "ALL") params.set("assigned_to_id", staffFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("sort_by", sortBy);
      params.set("sort_dir", sortDir);
      params.set("page", page.toString());
      params.set("limit", limit.toString());

      const res = await fetch(`/api/leads?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setTotalLeads(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.metrics) setMetrics(data.metrics);
        if (data.staffList) setStaffList(data.staffList);

        // Keep drawer updated if active
        if (selectedLeadForDrawer) {
          const updatedSelected = (data.leads || []).find(
            (l: LeadRecord) => l.id === selectedLeadForDrawer.id
          );
          if (updatedSelected) setSelectedLeadForDrawer(updatedSelected);
        }
      }
    } catch (err) {
      console.error("Error fetching leads:", err);
    } finally {
      setLoading(false);
    }
  }, [
    statusFilter,
    sourceFilter,
    staffFilter,
    searchQuery,
    sortBy,
    sortDir,
    page,
    limit,
    selectedLeadForDrawer,
  ]);

  // Fetch Today's Followups
  const fetchFollowups = async () => {
    try {
      const res = await fetch("/api/admin/followups");
      if (res.ok) {
        const data = await res.json();
        setTodayFollowups(data.today || []);
        setOverdueFollowups(data.overdue || []);
      }
    } catch (err) {
      console.error("Error fetching followups:", err);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchFollowups();
  }, [statusFilter, sourceFilter, staffFilter, sortBy, sortDir, page, limit]);

  // Quick inline status change
  const handleQuickStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    setUpdatingStatusId(leadId);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
        );
        fetchLeads();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Open Lead Drawer by ID (used by Today's Followups)
  const handleSelectLeadById = async (leadId: string) => {
    const existing = leads.find((l) => l.id === leadId);
    if (existing) {
      setSelectedLeadForDrawer(existing);
    } else {
      try {
        const res = await fetch(`/api/leads/${leadId}`);
        const data = await res.json();
        if (data.lead) setSelectedLeadForDrawer(data.lead);
      } catch (err) {
        console.error("Error loading lead:", err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              CRM & Client Intake Pipeline
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Capture enquiries, assign CA staff, manage 7-stage pipeline, schedule follow-ups, and convert leads to clients.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              fetchLeads();
              fetchFollowups();
            }}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Refresh All"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => {
              setEditingLead(null);
              setIsLeadModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Lead</span>
          </button>
        </div>
      </div>

      {/* TODAY'S FOLLOW-UPS SECTION */}
      <TodayFollowups
        today={todayFollowups}
        overdue={overdueFollowups}
        onRefresh={() => {
          fetchFollowups();
          fetchLeads();
        }}
        onSelectLead={handleSelectLeadById}
      />

      {/* PIPELINE STATUS METRIC TILES */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {ALL_LEAD_STATUSES.map((st) => {
          const count = metrics[st.id] || 0;
          const isSelected = statusFilter === st.id;
          return (
            <button
              key={st.id}
              onClick={() => {
                setStatusFilter(isSelected ? "ALL" : st.id);
                setPage(1);
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? "bg-navy-950 text-white border-navy-950 shadow-md ring-2 ring-navy-900"
                  : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wider block truncate ${
                  isSelected ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {st.label}
              </span>
              <div
                className={`text-2xl font-black mt-1 ${
                  isSelected ? "text-white" : "text-navy-950"
                }`}
              >
                {count}
              </div>
            </button>
          );
        })}
      </div>

      {/* FILTERS & SEARCH CONTROLS */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by client name, email, phone, company, city..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900 focus:bg-white transition-all"
            />
          </div>

          {/* Source Filter */}
          <div className="sm:col-span-2">
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal-700 focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            >
              <option value="ALL">All Sources</option>
              {ALL_LEAD_SOURCES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Assigned Staff Filter */}
          <div className="sm:col-span-3">
            <select
              value={staffFilter}
              onChange={(e) => {
                setStaffFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal-700 focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            >
              <option value="ALL">All Staff Members</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.designation || s.email})
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div className="sm:col-span-2">
            <select
              value={`${sortBy}-${sortDir}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split("-") as [any, any];
                setSortBy(sb);
                setSortDir(sd);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal-700 focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="full_name-asc">Name (A-Z)</option>
              <option value="estimated_value-desc">Highest Value</option>
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-t border-slate-100 pt-3 text-xs">
          <button
            onClick={() => {
              setStatusFilter("ALL");
              setPage(1);
            }}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              statusFilter === "ALL"
                ? "bg-navy-950 text-white"
                : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
            }`}
          >
            All Leads ({totalLeads})
          </button>
          {ALL_LEAD_STATUSES.map((st) => (
            <button
              key={st.id}
              onClick={() => {
                setStatusFilter(st.id);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === st.id
                  ? "bg-navy-950 text-white"
                  : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
              }`}
            >
              {st.label} ({metrics[st.id] || 0})
            </button>
          ))}
        </div>

        {/* LEADS TABLE */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-navy-950 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">Lead / Contact</th>
                <th className="py-3 px-3">Practice Interest</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Assigned CA</th>
                <th className="py-3 px-3">Next Follow-up</th>
                <th className="py-3 px-3">Est. Value</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-charcoal-700">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-navy-900" />
                    Loading leads pipeline...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No leads found matching your filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const statusObj =
                    ALL_LEAD_STATUSES.find((s) => s.id === lead.status) || ALL_LEAD_STATUSES[0];
                  const nextF = lead.next_followup;

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                      onClick={() => setSelectedLeadForDrawer(lead)}
                    >
                      {/* Lead Contact Info */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-navy-950 text-sm hover:text-brand-red-600 transition-colors">
                          {lead.full_name}
                        </div>
                        {lead.company_name && (
                          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span>{lead.company_name}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                          <span>{lead.phone}</span>
                          <span>•</span>
                          <span className="truncate max-w-[140px]">{lead.email}</span>
                          {lead.city && (
                            <>
                              <span>•</span>
                              <span>{lead.city}</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Practice Interest */}
                      <td className="py-3 px-3">
                        <span className="font-bold text-navy-950 text-xs line-clamp-1">
                          {lead.service_text || "General Advisory"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(lead.created_at).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Source */}
                      <td className="py-3 px-3">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
                          {formatSource(lead.source)}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          disabled={updatingStatusId === lead.id}
                          onChange={(e) =>
                            handleQuickStatusChange(lead.id, e.target.value as LeadStatus)
                          }
                          className={`px-2 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${statusObj.color}`}
                        >
                          {ALL_LEAD_STATUSES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Assigned Staff */}
                      <td className="py-3 px-3 text-xs">
                        {lead.assigned_to ? (
                          <div className="font-bold text-navy-950">
                            {lead.assigned_to.full_name}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Next Follow-up */}
                      <td className="py-3 px-3 text-xs">
                        {nextF ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-navy-950 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-brand-red-600" />
                              {new Date(nextF.scheduled_at).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold block">
                              {nextF.followup_type}
                            </span>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFollowupLeadTarget(lead);
                              setIsFollowupModalOpen(true);
                            }}
                            className="text-[11px] font-bold text-navy-900 hover:underline cursor-pointer"
                          >
                            + Schedule
                          </button>
                        )}
                      </td>

                      {/* Est Value */}
                      <td className="py-3 px-3 font-black text-navy-950 text-xs">
                        {lead.estimated_value ? formatINR(lead.estimated_value) : "—"}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          {lead.status !== "CONVERTED" && (
                            <button
                              onClick={() => {
                                setConvertLeadTarget(lead);
                                setIsConvertModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                              title="Convert to Client"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setFollowupLeadTarget(lead);
                              setIsFollowupModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Schedule Follow-up"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              setEditingLead(lead);
                              setIsLeadModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Edit Lead"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION BAR */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-xs text-charcoal-600 font-medium">
            Showing{" "}
            <strong>
              {totalLeads === 0 ? 0 : (page - 1) * limit + 1} to{" "}
              {Math.min(page * limit, totalLeads)}
            </strong>{" "}
            of <strong>{totalLeads}</strong> leads
          </div>

          <div className="flex items-center gap-2">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-charcoal-700"
            >
              <option value={10}>10 per page</option>
              <option value={15}>15 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>

            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-bold text-navy-950 px-2">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* LEAD PROFILE DRAWER */}
      <LeadDrawer
        lead={selectedLeadForDrawer}
        staffList={staffList}
        isOpen={Boolean(selectedLeadForDrawer)}
        onClose={() => setSelectedLeadForDrawer(null)}
        onEdit={(lead) => {
          setEditingLead(lead);
          setIsLeadModalOpen(true);
        }}
        onScheduleFollowup={(lead) => {
          setFollowupLeadTarget(lead);
          setIsFollowupModalOpen(true);
        }}
        onConvert={(lead) => {
          setConvertLeadTarget(lead);
          setIsConvertModalOpen(true);
        }}
        onRefresh={() => {
          fetchLeads();
          fetchFollowups();
        }}
      />

      {/* CREATE / EDIT LEAD MODAL */}
      <LeadModal
        initialLead={editingLead}
        staffList={staffList}
        isOpen={isLeadModalOpen}
        onClose={() => {
          setIsLeadModalOpen(false);
          setEditingLead(null);
        }}
        onSuccess={() => {
          fetchLeads();
        }}
      />

      {/* SCHEDULE FOLLOWUP MODAL */}
      <FollowupModal
        lead={followupLeadTarget}
        staffList={staffList}
        isOpen={isFollowupModalOpen}
        onClose={() => {
          setIsFollowupModalOpen(false);
          setFollowupLeadTarget(null);
        }}
        onSuccess={() => {
          fetchFollowups();
          fetchLeads();
        }}
      />

      {/* CONVERT TO CLIENT MODAL */}
      <ConvertModal
        lead={convertLeadTarget}
        isOpen={isConvertModalOpen}
        onClose={() => {
          setIsConvertModalOpen(false);
          setConvertLeadTarget(null);
        }}
        onSuccess={() => {
          fetchLeads();
        }}
      />
    </div>
  );
}
