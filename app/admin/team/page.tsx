"use client";

import React, { useState, useEffect } from "react";
import {
  UserCheck,
  Search,
  RefreshCw,
  Mail,
  Phone,
  Briefcase,
  Shield,
  Users,
  CheckCircle2,
  ClockAlert,
  Building2,
  CheckSquare,
  ChevronRight,
  Edit2,
  UserPlus,
  Lock,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  PERMISSIONS_CATALOG,
  ROLE_PERMISSIONS_MATRIX,
  UserRole,
} from "@/lib/services/permissions.service";
import { StaffMemberWithWorkload } from "@/lib/services/staff.service";

export default function AdminStaffManagementPage() {
  const [staffList, setStaffList] = useState<StaffMemberWithWorkload[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState<"directory" | "permissions" | "workload">("directory");

  // Selected Staff for Detail/Workload Drawer
  const [selectedStaff, setSelectedStaff] = useState<StaffMemberWithWorkload | null>(null);

  const searchParams = useSearchParams();

  // New Staff Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Tax & Compliance Associate");
  const [role, setRole] = useState<UserRole>("STAFF");
  const [password, setPassword] = useState("webintax@2026");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Edit Staff Modal
  const [editingStaff, setEditingStaff] = useState<StaffMemberWithWorkload | null>(null);
  const [editDesignation, setEditDesignation] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRole, setEditRole] = useState<UserRole>("STAFF");

  // Quick Assignment Modal
  const [assignModalStaff, setAssignModalStaff] = useState<StaffMemberWithWorkload | null>(null);
  const [assignType, setAssignType] = useState<"CLIENT" | "SERVICE" | "TASK">("TASK");
  const [assignEntityId, setAssignEntityId] = useState("");
  const [assignStatusMsg, setAssignStatusMsg] = useState("");

  const fetchStaffData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff");
      const data = await res.json();
      if (data.success && data.staff) {
        setStaffList(data.staff);
      }
    } catch (err) {
      console.error("Error loading staff:", err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-open modal if URL query has ?action=new
  useEffect(() => {
    if (searchParams.get("action") === "new") {
      setIsModalOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchStaffData();
  }, []);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !designation) {
      setErrorMsg("Full Name, Email, and Designation are required.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          designation,
          role,
          password,
          requesterRole: "SUPER_ADMIN",
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsModalOpen(false);
        setSuccessBanner(
          `Staff member "${fullName}" created successfully! Login active: ${email} (Password: ${password})`
        );
        setTimeout(() => setSuccessBanner(null), 8000);

        setFullName("");
        setEmail("");
        setPhone("");
        setPassword("webintax@2026");
        setDesignation("Tax & Compliance Associate");
        setRole("STAFF");
        fetchStaffData();
      } else {
        setErrorMsg(data.error || "Failed to create staff member");
      }
    } catch (err) {
      console.error("Error creating staff:", err);
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/staff/${editingStaff.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          designation: editDesignation,
          phone: editPhone,
          role: editRole,
          requesterRole: "SUPER_ADMIN",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEditingStaff(null);
        fetchStaffData();
      } else {
        alert(data.error || "Failed to update staff member");
      }
    } catch (err) {
      console.error("Error updating staff:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleDeactivate = async (staff: StaffMemberWithWorkload) => {
    const actionText = staff.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${actionText} ${staff.name}?`)) return;

    try {
      const res = await fetch(`/api/admin/staff/${staff.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: !staff.isActive,
          requesterRole: "SUPER_ADMIN",
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchStaffData();
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch (err) {
      console.error("Error toggling staff status:", err);
    }
  };

  const handleAssignEntity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalStaff || !assignEntityId) return;

    try {
      const res = await fetch(`/api/admin/staff/${assignModalStaff.id}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: assignType,
          entityId: assignEntityId,
          requesterRole: "SUPER_ADMIN",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAssignStatusMsg(`✅ Assigned successfully to ${assignModalStaff.name}!`);
        setTimeout(() => {
          setAssignModalStaff(null);
          setAssignEntityId("");
          setAssignStatusMsg("");
          fetchStaffData();
        }, 1000);
      } else {
        alert(data.error || "Assignment failed");
      }
    } catch (err) {
      console.error("Error during assignment:", err);
    }
  };

  const getRoleBadge = (userRole: UserRole | string) => {
    switch (userRole) {
      case "SUPER_ADMIN":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-brand-red-950 text-brand-red-300 border border-brand-red-800">
            SUPER ADMIN
          </span>
        );
      case "ADMIN":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
            ADMIN
          </span>
        );
      case "MANAGER":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            MANAGER
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
            STAFF
          </span>
        );
    }
  };

  const filteredStaff = staffList.filter((s) => {
    const sTerm = searchTerm.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(sTerm) ||
      s.email.toLowerCase().includes(sTerm) ||
      s.designation.toLowerCase().includes(sTerm);

    const matchesRole = roleFilter === "ALL" || s.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalActiveTasks = staffList.reduce((acc, s) => acc + s.workload.activeTasksCount, 0);
  const totalOverdueTasks = staffList.reduce((acc, s) => acc + s.workload.overdueTasksCount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Success Banner */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-xs text-emerald-700 hover:text-emerald-950 font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <UserCheck className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-navy-950 tracking-tight">
                  Staff Management & Granular Permissions
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-navy-950 text-white text-[10px] font-bold uppercase">
                  {staffList.length} Professionals
                </span>
              </div>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Role-based access control (RBAC), workload monitoring, client/service/task assignments, and security enforcement.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchStaffData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh staff"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Staff Account</span>
          </button>
        </div>
      </div>

      {/* Practice Workload & Security Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600">Practice Force</span>
            <Users className="w-4 h-4 text-brand-red-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{staffList.length} Members</div>
          <div className="text-[11px] font-medium text-slate-500">
            {staffList.filter((s) => s.isActive).length} active, {staffList.filter((s) => !s.isActive).length} inactive
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600">Active Workload</span>
            <CheckSquare className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{totalActiveTasks} Tasks</div>
          <div className="text-[11px] font-medium text-slate-500">Assigned across staff</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600">Overdue SLA Risk</span>
            <ClockAlert className="w-4 h-4 text-brand-red-600" />
          </div>
          <div className="text-2xl font-black text-brand-red-600">{totalOverdueTasks} Alerts</div>
          <div className="text-[11px] font-medium text-slate-500">Breaching statutory deadlines</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600">Server-Side RBAC</span>
            <Lock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">Enforced</div>
          <div className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            16 Granular Permissions Active
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("directory")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "directory" ? "bg-navy-950 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Staff Directory & Workload ({staffList.length})
        </button>
        <button
          onClick={() => setActiveTab("permissions")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "permissions" ? "bg-navy-950 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Granular Permissions Matrix (16)</span>
        </button>
      </div>

      {/* TAB 1: STAFF DIRECTORY & WORKLOAD CARDS */}
      {activeTab === "directory" && (
        <div className="space-y-4">
          {/* Search & Role Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search staff by name, email, designation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto text-xs">
              <span className="font-bold text-slate-400">Role Filter:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 bg-white text-navy-950 font-bold focus:outline-hidden"
              >
                <option value="ALL">All Roles</option>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="STAFF">Staff</option>
              </select>
            </div>
          </div>

          {/* Staff Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                Aggregating practice staff & workload metrics...
              </div>
            ) : filteredStaff.length === 0 ? (
              <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
                No staff members found.
              </div>
            ) : (
              filteredStaff.map((staff) => (
                <div
                  key={staff.id}
                  className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all hover:border-navy-950/40 ${
                    !staff.isActive ? "opacity-60 bg-slate-50 border-dashed" : "border-slate-200"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header: Name, Avatar, Role */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-navy-950 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                          {staff.name
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-navy-950">{staff.name}</h3>
                          <p className="text-[11px] text-slate-500 font-medium truncate max-w-[170px]">
                            {staff.designation}
                          </p>
                        </div>
                      </div>
                      {getRoleBadge(staff.role)}
                    </div>

                    {/* Contact & Status */}
                    <div className="text-[11px] space-y-1 text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{staff.email}</span>
                      </div>
                      {staff.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{staff.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Workload Metric Counters */}
                    <div className="grid grid-cols-4 gap-1.5 text-center pt-1">
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-[9px] uppercase font-bold text-slate-400">Tasks</p>
                        <p className="text-xs font-black text-navy-950">{staff.workload.activeTasksCount}</p>
                      </div>
                      <div
                        className={`p-2 rounded-xl border ${
                          staff.workload.overdueTasksCount > 0
                            ? "bg-brand-red-50 text-brand-red-700 border-brand-red-200"
                            : "bg-slate-50 text-slate-400 border-slate-100"
                        }`}
                      >
                        <p className="text-[9px] uppercase font-bold">Overdue</p>
                        <p className="text-xs font-black">{staff.workload.overdueTasksCount}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-[9px] uppercase font-bold text-slate-400">Clients</p>
                        <p className="text-xs font-black text-navy-950">{staff.workload.assignedClientsCount}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-[9px] uppercase font-bold text-slate-400">Services</p>
                        <p className="text-xs font-black text-navy-950">{staff.workload.activeServicesCount}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold">
                    <button
                      onClick={() => setSelectedStaff(staff)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>Workload</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setAssignModalStaff(staff);
                          setAssignEntityId("");
                        }}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-navy-950 transition-colors cursor-pointer"
                        title="Assign client, service or task"
                      >
                        Assign
                      </button>

                      <button
                        onClick={() => {
                          setEditingStaff(staff);
                          setEditDesignation(staff.designation);
                          setEditPhone(staff.phone || "");
                          setEditRole(staff.role);
                        }}
                        className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
                        title="Edit staff member"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleToggleDeactivate(staff)}
                        className={`px-2.5 py-1.5 rounded-xl border transition-colors text-[11px] font-bold cursor-pointer ${
                          staff.isActive
                            ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {staff.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GRANULAR PERMISSIONS MATRIX */}
      {activeTab === "permissions" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4">
          <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Server-Side Access Control
              </p>
              <h3 className="text-base font-black text-white mt-0.5">
                Granular Role-Permission Matrix (16 Permissions)
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Strictly Server Enforced
            </span>
          </div>

          <div className="overflow-x-auto p-4">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Permission & Module</th>
                  <th className="py-3 px-4 text-center">SUPER ADMIN</th>
                  <th className="py-3 px-4 text-center">ADMIN</th>
                  <th className="py-3 px-4 text-center">MANAGER</th>
                  <th className="py-3 px-4 text-center">STAFF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {PERMISSIONS_CATALOG.map((perm) => {
                  const superAllowed = ROLE_PERMISSIONS_MATRIX.SUPER_ADMIN.includes(perm.code);
                  const adminAllowed = ROLE_PERMISSIONS_MATRIX.ADMIN.includes(perm.code);
                  const managerAllowed = ROLE_PERMISSIONS_MATRIX.MANAGER.includes(perm.code);
                  const staffAllowed = ROLE_PERMISSIONS_MATRIX.STAFF.includes(perm.code);

                  return (
                    <tr key={perm.code} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-100 text-slate-600">
                            {perm.category}
                          </span>
                          <span className="font-extrabold text-navy-950">{perm.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-normal">{perm.description}</p>
                      </td>

                      {/* Super Admin */}
                      <td className="py-3 px-4 text-center">
                        {superAllowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>

                      {/* Admin */}
                      <td className="py-3 px-4 text-center">
                        {adminAllowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>

                      {/* Manager */}
                      <td className="py-3 px-4 text-center">
                        {managerAllowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>

                      {/* Staff */}
                      <td className="py-3 px-4 text-center">
                        {staffAllowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700">
                            ✓
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STAFF DETAIL / WORKLOAD DRAWER MODAL */}
      {selectedStaff && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 my-8 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-navy-950">{selectedStaff.name}</h2>
                  {getRoleBadge(selectedStaff.role)}
                </div>
                <p className="text-xs text-slate-500">{selectedStaff.designation} • {selectedStaff.email}</p>
              </div>
              <button
                onClick={() => setSelectedStaff(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-navy-950 hover:bg-slate-100 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Workload Sections */}
            <div className="space-y-4 text-xs">
              {/* Active Tasks */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between font-bold text-navy-950">
                  <span className="flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-blue-600" />
                    Active Tasks ({selectedStaff.workload.activeTasksCount})
                  </span>
                  {selectedStaff.workload.overdueTasksCount > 0 && (
                    <span className="text-brand-red-600 font-extrabold flex items-center gap-1">
                      <ClockAlert className="w-3.5 h-3.5" />
                      {selectedStaff.workload.overdueTasksCount} Overdue
                    </span>
                  )}
                </div>
                {selectedStaff.workload.activeTasks.length === 0 ? (
                  <p className="text-slate-400">No active tasks currently assigned.</p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {selectedStaff.workload.activeTasks.map((t: any) => (
                      <div key={t.id} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-navy-950">{t.title}</p>
                          <p className="text-[10px] text-slate-400">Client: {t.clientName}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-100 text-slate-700">
                          {t.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assigned Clients */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-navy-950 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-purple-600" />
                  Assigned Retainer Clients ({selectedStaff.workload.assignedClientsCount})
                </div>
                {selectedStaff.workload.assignedClients.length === 0 ? (
                  <p className="text-slate-400">No clients directly assigned.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                    {selectedStaff.workload.assignedClients.map((c: any) => (
                      <div key={c.id} className="p-2 bg-white rounded-lg border border-slate-200">
                        <p className="font-bold text-navy-950 truncate">{c.legalName}</p>
                        <p className="text-[10px] text-slate-400">{c.clientType}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Services */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-navy-950 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-emerald-600" />
                  Active Statutory Services ({selectedStaff.workload.activeServicesCount})
                </div>
                {selectedStaff.workload.activeServices.length === 0 ? (
                  <p className="text-slate-400">No active services currently assigned.</p>
                ) : (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {selectedStaff.workload.activeServices.map((s: any) => (
                      <div key={s.id} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-navy-950">{s.serviceName}</p>
                          <p className="text-[10px] text-slate-400">Client: {s.clientName}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-blue-50 text-blue-700">
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedStaff(null)}
                className="px-5 py-2 rounded-xl bg-navy-950 text-white font-bold text-xs"
              >
                Close Workload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE STAFF MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-black text-navy-950">Add Staff Member</h2>
                <p className="text-xs text-slate-500">Create staff profile & auto-provision internal login access</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 transition-colors"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateStaff} className="space-y-3.5 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Practice Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@webintax.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tax Associate"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Assigned Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                  >
                    <option value="STAFF">STAFF (Viewer & Assistant)</option>
                    <option value="MANAGER">MANAGER (Operations & Services)</option>
                    <option value="ADMIN">ADMIN (Practice Management)</option>
                    <option value="SUPER_ADMIN">SUPER ADMIN (Full Authority)</option>
                  </select>
                </div>
              </div>

              {/* Login Password Section */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-navy-950">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Staff Terminal Initial Password</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Instant Access
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-navy-950"
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  Staff member can log in at <strong>/admin/login</strong> & change their password anytime in Settings.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px] space-y-1">
                <p className="font-bold text-navy-950">Permissions granted automatically:</p>
                <p>{ROLE_PERMISSIONS_MATRIX[role]?.join(", ")}</p>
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
                  {isSubmitting ? "Creating..." : "Create Staff Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT STAFF MODAL */}
      {editingStaff && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">Edit Staff: {editingStaff.name}</h2>
            <p className="text-xs text-slate-500 mb-4">Modify designation, contact, or assigned role.</p>

            <form onSubmit={handleUpdateStaff} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Designation</label>
                  <input
                    type="text"
                    value={editDesignation}
                    onChange={(e) => setEditDesignation(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Assigned Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                >
                  <option value="STAFF">STAFF</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER ADMIN</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK ASSIGNMENT MODAL */}
      {assignModalStaff && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">
              Assign to {assignModalStaff.name}
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Assign a client retainer, service engagement, or statutory task.
            </p>

            <form onSubmit={handleAssignEntity} className="space-y-3.5 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Assignment Type</label>
                <select
                  value={assignType}
                  onChange={(e) => setAssignType(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                >
                  <option value="TASK">Task Assignment</option>
                  <option value="SERVICE">Service Engagement</option>
                  <option value="CLIENT">Client Account / Retainer</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Entity ID / UUID *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Task / Service / Client ID"
                  value={assignEntityId}
                  onChange={(e) => setAssignEntityId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-mono"
                />
              </div>

              {assignStatusMsg && (
                <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                  {assignStatusMsg}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAssignModalStaff(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer"
                >
                  Assign to Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
