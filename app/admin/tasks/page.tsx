"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckSquare,
  Columns,
  List,
  Calendar as CalendarIcon,
  Search,
  Plus,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Building2,
  Briefcase,
  User,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Filter,
} from "lucide-react";
import { TaskDetailDrawer } from "@/components/admin/tasks/task-detail-drawer";
import { CreateTaskModal } from "@/components/admin/tasks/create-task-modal";

const STATUS_COLUMNS = [
  { id: "TODO", label: "TO DO", color: "border-t-slate-400 bg-slate-50/50" },
  { id: "IN_PROGRESS", label: "IN PROGRESS", color: "border-t-blue-500 bg-blue-50/20" },
  { id: "WAITING", label: "WAITING FOR CLIENT", color: "border-t-amber-500 bg-amber-50/20" },
  { id: "COMPLETED", label: "COMPLETED & FILED", color: "border-t-emerald-500 bg-emerald-50/20" },
  { id: "CANCELLED", label: "CANCELLED", color: "border-t-rose-400 bg-rose-50/20" },
];

export default function AdminTasksPage() {
  const searchParams = useSearchParams();
  const initialScope = searchParams.get("filter") === "my" ? "my" : "team";

  const [scope, setScope] = useState<"my" | "team">(initialScope);
  const [viewMode, setViewMode] = useState<"kanban" | "list" | "calendar">("kanban");
  const [tasks, setTasks] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [serviceRequests, setServiceRequests] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [deadlineFilter, setDeadlineFilter] = useState("ALL");
  const [selectedStaffFilter, setSelectedStaffFilter] = useState("ALL");

  // Modals & Drawer
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const [taskRes, clientRes, sreqRes, teamRes] = await Promise.all([
        fetch(`/api/admin/tasks?view=${scope}`),
        fetch("/api/admin/clients"),
        fetch("/api/admin/service-requests"),
        fetch("/api/admin/team"),
      ]);

      const taskData = await taskRes.json();
      const clientData = await clientRes.json();
      const sreqData = await sreqRes.json();
      const teamData = await teamRes.json();

      setTasks(taskData.tasks || []);
      setClients(clientData.clients || []);
      setServiceRequests(sreqData.requests || []);
      setStaffList(teamData.team || []);
    } catch (err) {
      console.error("Error loading tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [scope]);

  const handleOpenTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setIsDrawerOpen(true);
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      (t.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.client?.legal_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.service_request?.service?.name || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;
    const matchesDeadline = deadlineFilter === "ALL" || t.deadline_status === deadlineFilter;
    const matchesStaff =
      selectedStaffFilter === "ALL" ||
      t.assignments?.some((a: any) => a.staff?.id === selectedStaffFilter || a.staff?.full_name === selectedStaffFilter);

    return matchesSearch && matchesPriority && matchesDeadline && matchesStaff;
  });

  const overdueCount = tasks.filter((t) => t.deadline_status === "OVERDUE").length;
  const dueSoonCount = tasks.filter((t) => t.deadline_status === "DUE_SOON").length;
  const completedCount = tasks.filter((t) => t.status === "COMPLETED").length;

  const getPriorityStyle = (p: string) => {
    switch (p) {
      case "URGENT":
        return "bg-brand-red-50 text-brand-red-600 border-brand-red-200 font-black";
      case "HIGH":
        return "bg-amber-50 text-amber-700 border-amber-200 font-bold";
      case "MEDIUM":
        return "bg-blue-50 text-blue-700 border-blue-200 font-semibold";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
              <CheckSquare className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">CA Staff Workflow & Task Management</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Statutory filing deliverables, direct tax calculations, GST reconciliations, and ROC secretarial tasks
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Scope Switcher: My Tasks vs Team Tasks */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setScope("my")}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                scope === "my"
                  ? "bg-white text-navy-950 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-navy-950"
              }`}
            >
              My Tasks
            </button>
            <button
              onClick={() => setScope("team")}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                scope === "team"
                  ? "bg-white text-navy-950 shadow-2xs font-extrabold"
                  : "text-slate-500 hover:text-navy-950"
              }`}
            >
              Team Tasks
            </button>
          </div>

          {/* View Mode Switcher: Kanban / List / Calendar */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "kanban" ? "bg-white text-navy-950 shadow-2xs" : "text-slate-400 hover:text-navy-950"
              }`}
              title="Kanban Board"
            >
              <Columns className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "list" ? "bg-white text-navy-950 shadow-2xs" : "text-slate-400 hover:text-navy-950"
              }`}
              title="List Table"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === "calendar" ? "bg-white text-navy-950 shadow-2xs" : "text-slate-400 hover:text-navy-950"
              }`}
              title="Calendar Schedule"
            >
              <CalendarIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={fetchTasks}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh tasks"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Overdue Warning Alert Banner (if any overdue work) */}
      {overdueCount > 0 && (
        <div className="p-4 rounded-2xl bg-brand-red-50 border border-brand-red-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-red-600 text-white flex items-center justify-center font-bold shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-brand-red-950 block">
                Attention Required: {overdueCount} Statutory Tasks Are Past Cut-Off!
              </span>
              <span className="text-brand-red-800 text-[11px]">
                Prioritize overdue direct tax and GST filings immediately to prevent statutory late fees.
              </span>
            </div>
          </div>

          <button
            onClick={() => setDeadlineFilter(deadlineFilter === "OVERDUE" ? "ALL" : "OVERDUE")}
            className="px-3 py-1.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white font-bold text-[11px] shrink-0 transition-colors cursor-pointer"
          >
            {deadlineFilter === "OVERDUE" ? "Show All Tasks" : "Filter Overdue Tasks"}
          </button>
        </div>
      )}

      {/* KPI Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Workload</span>
          <div className="text-xl font-black text-navy-950 mt-1">{tasks.length} Tasks</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-red-600 block">Overdue Deadlines</span>
          <div className="text-xl font-black text-brand-red-600 mt-1">{overdueCount} Tasks</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">Due Within 48 Hrs</span>
          <div className="text-xl font-black text-amber-600 mt-1">{dueSoonCount} Tasks</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">Filed & Completed</span>
          <div className="text-xl font-black text-emerald-600 mt-1">{completedCount} Tasks</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, client, service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto text-xs">
          {/* Priority Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 font-bold">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-navy-950 font-semibold focus:outline-hidden"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">URGENT</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          {/* Deadline Filter */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 font-bold">Deadline:</span>
            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-navy-950 font-semibold focus:outline-hidden"
            >
              <option value="ALL">All Deadlines</option>
              <option value="OVERDUE">Overdue Only</option>
              <option value="DUE_SOON">Due Soon (48h)</option>
              <option value="ON_TRACK">On Track</option>
            </select>
          </div>

          {/* Staff Filter (if Team view) */}
          {scope === "team" && (
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-bold">Staff:</span>
              <select
                value={selectedStaffFilter}
                onChange={(e) => setSelectedStaffFilter(e.target.value)}
                className="border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-navy-950 font-semibold focus:outline-hidden"
              >
                <option value="ALL">All Staff</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name || s.full_name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area Based on View Mode */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs font-semibold">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
          Loading practice work pipeline...
        </div>
      ) : viewMode === "kanban" ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className={`rounded-2xl border border-slate-200 border-t-4 ${col.color} p-3 flex flex-col min-h-[500px]`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-navy-950 tracking-wide">
                      {col.label}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-[10px] font-extrabold flex items-center justify-center text-slate-600">
                      {colTasks.length}
                    </span>
                  </div>
                </div>

                {/* Task Cards */}
                <div className="space-y-3 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400 font-medium">
                      No tasks in this stage
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const isOverdue = task.deadline_status === "OVERDUE";
                      const isDueSoon = task.deadline_status === "DUE_SOON";

                      return (
                        <div
                          key={task.id}
                          onClick={() => handleOpenTask(task.id)}
                          className={`p-4 rounded-xl bg-white shadow-2xs border transition-all cursor-pointer hover:shadow-md hover:border-navy-950 ${
                            isOverdue
                              ? "border-brand-red-300 ring-1 ring-brand-red-400 bg-brand-red-50/10"
                              : isDueSoon
                              ? "border-amber-300"
                              : "border-slate-200"
                          }`}
                        >
                          {/* Priority and Deadline Badges */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`text-[9px] px-2 py-0.5 rounded-full border uppercase ${getPriorityStyle(
                                task.priority
                              )}`}
                            >
                              {task.priority}
                            </span>

                            {isOverdue ? (
                              <span className="inline-flex items-center gap-1 text-[9px] font-black text-white bg-brand-red-600 px-2 py-0.5 rounded-full animate-pulse">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                {task.days_difference}d OVERDUE
                              </span>
                            ) : isDueSoon ? (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                                <Clock className="w-2.5 h-2.5" />
                                Due Soon
                              </span>
                            ) : null}
                          </div>

                          {/* Task Title */}
                          <h4 className="text-xs font-black text-navy-950 leading-snug line-clamp-2 mb-2">
                            {task.title}
                          </h4>

                          {/* Client & Service */}
                          <div className="space-y-1 mb-3">
                            <div className="flex items-center gap-1 text-[11px] text-slate-600 font-semibold truncate">
                              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{task.client?.legal_name || "—"}</span>
                            </div>

                            {task.service_request?.service && (
                              <div className="flex items-center gap-1 text-[10px] text-blue-700 font-medium truncate">
                                <Briefcase className="w-3 h-3 text-blue-500 shrink-0" />
                                <span className="truncate">{task.service_request.service.name}</span>
                              </div>
                            )}
                          </div>

                          {/* Footer: Due Date, Assignees, Comments */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="w-3 h-3 text-slate-400" />
                              <span>{task.due_date ? new Date(task.due_date).toLocaleDateString("en-IN") : "—"}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              {task.comments && task.comments.length > 0 && (
                                <div className="flex items-center gap-0.5 text-slate-400">
                                  <MessageSquare className="w-3 h-3" />
                                  <span>{task.comments.length}</span>
                                </div>
                              )}

                              <div className="flex -space-x-1">
                                {task.assignments?.slice(0, 2).map((a: any) => (
                                  <div
                                    key={a.id}
                                    className="w-5 h-5 rounded-full bg-navy-950 text-white font-bold text-[8px] flex items-center justify-center ring-1 ring-white"
                                    title={a.staff?.full_name}
                                  >
                                    {a.staff?.full_name?.slice(0, 1).toUpperCase() || "C"}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === "list" ? (
        /* INTERACTIVE LIST TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Task Title</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Assigned Staff</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No tasks found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const isOverdue = task.deadline_status === "OVERDUE";
                    return (
                      <tr
                        key={task.id}
                        onClick={() => handleOpenTask(task.id)}
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isOverdue ? "bg-brand-red-50/20" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-black text-navy-950">{task.title}</div>
                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {task.description}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-navy-950">
                          {task.client?.legal_name || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {task.service_request?.service?.name || "General Advisory"}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-navy-950 text-white font-bold text-[9px] flex items-center justify-center">
                              {task.assignments?.[0]?.staff?.full_name?.slice(0, 2).toUpperCase() || "CA"}
                            </div>
                            <span className="font-semibold text-slate-700">
                              {task.assignments?.[0]?.staff?.full_name || "Unassigned"}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full border uppercase ${getPriorityStyle(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {isOverdue ? (
                            <span className="font-black text-brand-red-600 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              {task.due_date} ({task.days_difference}d ago)
                            </span>
                          ) : (
                            <span className="text-slate-600">{task.due_date || "—"}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                            {task.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button className="p-1 text-slate-400 hover:text-navy-950">
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CALENDAR SCHEDULE VIEW */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-navy-950">Statutory Filing Schedule</h3>
              <p className="text-xs text-slate-500">Tasks mapped chronologically by due dates</p>
            </div>
            <span className="text-xs font-bold text-navy-950">FY 2025-26 Compliance Cycle</span>
          </div>

          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => handleOpenTask(task.id)}
                className="p-4 rounded-xl border border-slate-200 hover:border-navy-950 hover:bg-slate-50/50 transition-colors flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="text-center p-2 rounded-xl bg-slate-100 border border-slate-200 w-16">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Due</span>
                    <span className="text-xs font-black text-navy-950">
                      {task.due_date ? new Date(task.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-navy-950 text-xs">{task.title}</h4>
                    <div className="text-[11px] text-slate-500 font-medium">
                      Client: <span className="font-bold text-slate-700">{task.client?.legal_name}</span> • Service: {task.service_request?.service?.name || "General Retainer"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full border uppercase ${getPriorityStyle(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>

                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-charcoal-700 border border-slate-200">
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Slide-over Task Detail Drawer */}
      <TaskDetailDrawer
        taskId={selectedTaskId}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedTaskId(null);
        }}
        onTaskUpdated={fetchTasks}
        staffList={staffList}
      />

      {/* Create Task & Milestone Pipeline Modal */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onTaskCreated={fetchTasks}
        clients={clients}
        serviceRequests={serviceRequests}
        staffList={staffList}
      />
    </div>
  );
}
