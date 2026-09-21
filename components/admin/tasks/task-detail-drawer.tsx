"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Building2,
  Briefcase,
  User,
  Tag,
  Paperclip,
  MessageSquare,
  Send,
  Trash2,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface TaskDetailDrawerProps {
  taskId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated?: () => void;
  staffList?: any[];
}

export function TaskDetailDrawer({
  taskId,
  isOpen,
  onClose,
  onTaskUpdated,
  staffList = [],
}: TaskDetailDrawerProps) {
  const [task, setTask] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "comments" | "activity">("details");

  const fetchTaskDetails = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/tasks/${id}`);
      const data = await res.json();
      if (data.task) {
        setTask(data.task);
        setComments(data.task.comments || []);
      }
    } catch (err) {
      console.error("Error fetching task:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId && isOpen) {
      fetchTaskDetails(taskId);
    } else {
      setTask(null);
      setComments([]);
    }
  }, [taskId, isOpen]);

  if (!isOpen) return null;

  const handleStatusChange = async (newStatus: string) => {
    if (!task) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setTask((prev: any) => ({ ...prev, status: newStatus }));
        if (onTaskUpdated) onTaskUpdated();
      }
    } catch (err) {
      console.error("Error updating status:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePriorityChange = async (newPriority: string) => {
    if (!task) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority: newPriority }),
      });
      const data = await res.json();
      if (data.success) {
        setTask((prev: any) => ({ ...prev, priority: newPriority }));
        if (onTaskUpdated) onTaskUpdated();
      }
    } catch (err) {
      console.error("Error updating priority:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !task) return;

    setIsSubmittingComment(true);
    try {
      const res = await fetch(`/api/admin/tasks/${task.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comment: newComment.trim(),
          author_name: "CA Staff Reviewer",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setComments((prev) => [...prev, data.comment]);
        setNewComment("");
      }
    } catch (err) {
      console.error("Error posting comment:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!task) return;
    if (!confirm("Are you sure you want to delete this filing task?")) return;

    try {
      const res = await fetch(`/api/admin/tasks/${task.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        onClose();
        if (onTaskUpdated) onTaskUpdated();
      }
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case "URGENT":
        return "bg-brand-red-50 text-brand-red-600 border-brand-red-200";
      case "HIGH":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "MEDIUM":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const getDeadlineBadge = (d: string, diff: number) => {
    if (d === "OVERDUE") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-brand-red-600 text-white animate-pulse">
          <AlertTriangle className="w-3 h-3" />
          OVERDUE ({diff}d)
        </span>
      );
    } else if (d === "DUE_SOON") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-white">
          <Clock className="w-3 h-3" />
          DUE SOON ({diff === 0 ? "Today" : `${diff}d`})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        ON TRACK
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-navy-950/50 backdrop-blur-xs flex justify-end animate-in fade-in">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col justify-between border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/50">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border uppercase ${getPriorityBadge(
                  task?.priority || "MEDIUM"
                )}`}
              >
                {task?.priority || "MEDIUM"}
              </span>

              {task && getDeadlineBadge(task.deadline_status, task.days_difference)}

              <span className="text-[11px] font-mono text-slate-400">
                {task?.id ? `ID: #${task.id.slice(0, 8)}` : ""}
              </span>
            </div>

            <h2 className="text-lg font-black text-navy-950 leading-snug">
              {loading ? "Loading task details..." : task?.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-navy-950 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-200 text-xs font-bold bg-white">
          <button
            onClick={() => setActiveTab("details")}
            className={`pb-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === "details"
                ? "border-navy-950 text-navy-950 font-black"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Task Overview
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={`pb-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "comments"
                ? "border-navy-950 text-navy-950 font-black"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Comments & Review ({comments.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("activity")}
            className={`pb-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === "activity"
                ? "border-navy-950 text-navy-950 font-black"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Activity History
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-20 text-center text-slate-400 text-xs font-semibold">
              <Clock className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
              Retrieving live task records from Supabase...
            </div>
          ) : !task ? (
            <div className="text-center py-12 text-slate-400 text-xs">Task not found</div>
          ) : activeTab === "details" ? (
            <>
              {/* Quick Status & Priority Controller Bar */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Workflow Status
                  </label>
                  <select
                    value={task.status}
                    disabled={isUpdating}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-white font-bold text-xs text-navy-950 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="TODO">TO DO</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="WAITING">WAITING FOR CLIENT</option>
                    <option value="COMPLETED">COMPLETED & FILED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Urgency Priority
                  </label>
                  <select
                    value={task.priority}
                    disabled={isUpdating}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-white font-bold text-xs text-navy-950 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Task Scope & Instructions
                </label>
                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 text-xs text-charcoal-700 leading-relaxed font-medium">
                  {task.description || "No specific instructions provided."}
                </div>
              </div>

              {/* Entity & Connected Service */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Client Entity</span>
                  </div>
                  <div className="font-extrabold text-navy-950 text-sm">
                    {task.client?.legal_name || "—"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Contact: {task.client?.primary_contact_name || "Principal Director"}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <Briefcase className="w-3.5 h-3.5 text-brand-red-600" />
                    <span>Connected Service Request</span>
                  </div>
                  <div className="font-extrabold text-navy-950 text-sm">
                    {task.service_request?.service?.name || "Statutory Practice Retainer"}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Connected to Workflow Pipeline
                  </div>
                </div>
              </div>

              {/* Assignments & Deadlines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Assigned Practice Staff
                  </span>
                  <div className="space-y-1.5">
                    {task.assignments && task.assignments.length > 0 ? (
                      task.assignments.map((a: any) => (
                        <div key={a.id} className="flex items-center gap-2 text-xs">
                          <div className="w-7 h-7 rounded-full bg-navy-950 text-white font-bold text-[10px] flex items-center justify-center">
                            {a.staff?.full_name?.slice(0, 2).toUpperCase() || "CA"}
                          </div>
                          <div>
                            <div className="font-extrabold text-navy-950">{a.staff?.full_name}</div>
                            <div className="text-[10px] text-slate-400">{a.staff?.email}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Unassigned</span>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    Statutory Due Date
                  </span>
                  <div className="flex items-center gap-2 text-sm font-black text-navy-950">
                    <Calendar className="w-4 h-4 text-brand-red-600" />
                    <span>{task.due_date ? new Date(task.due_date).toLocaleDateString("en-IN") : "No Due Date"}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Created: {new Date(task.created_at).toLocaleDateString("en-IN")}
                  </div>
                </div>
              </div>

              {/* Attachments Section */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Attachments & Working Papers
                </span>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-navy-950">
                      <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                      <span>Form_Computation_Challan_FY26.pdf</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">1.2 MB</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-navy-950">
                      <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                      <span>KYC_Certificate_Incorporation.pdf</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">850 KB</span>
                  </div>
                </div>
              </div>
            </>
          ) : activeTab === "comments" ? (
            /* Comments Section */
            <div className="space-y-4">
              <div className="space-y-3">
                {comments.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-medium">
                    No review notes or comments yet. Add internal remarks below.
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-navy-950">
                          {c.author?.full_name || "CA Staff Member"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(c.created_at).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal-700 leading-relaxed font-medium">
                        {c.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handleAddComment} className="pt-2">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-600">
                    Add Review Note / Staff Commentary (Internal Only)
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Type task observation, filing confirmation, or client follow-up note..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-navy-950"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingComment}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmittingComment ? "Posting..." : "Post Comment"}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            /* Activity History */
            <div className="space-y-4">
              <div className="border-l-2 border-slate-200 pl-4 space-y-6 text-xs">
                <div className="relative">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -left-[21px] top-1" />
                  <div className="font-extrabold text-navy-950">Task Created & Registered</div>
                  <div className="text-[11px] text-slate-500">
                    {new Date(task.created_at).toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="relative">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 absolute -left-[21px] top-1" />
                  <div className="font-extrabold text-navy-950">Current Status: {task.status}</div>
                  <div className="text-[11px] text-slate-500">
                    Priority set to {task.priority}
                  </div>
                </div>

                {task.completed_at && (
                  <div className="relative">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute -left-[21px] top-1" />
                    <div className="font-extrabold text-emerald-700">Filing Completed & Archived</div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(task.completed_at).toLocaleString("en-IN")}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Bottom Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={handleDeleteTask}
            className="flex items-center gap-1 text-xs font-bold text-brand-red-600 hover:text-brand-red-700 p-2 rounded-lg hover:bg-brand-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Task</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
