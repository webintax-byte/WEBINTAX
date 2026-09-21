"use client";

import React, { useState } from "react";
import {
  X,
  Plus,
  Building2,
  Briefcase,
  User,
  Calendar,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCreated: () => void;
  clients: any[];
  serviceRequests: any[];
  staffList: any[];
}

export function CreateTaskModal({
  isOpen,
  onClose,
  onTaskCreated,
  clients = [],
  serviceRequests = [],
  staffList = [],
}: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [clientId, setClientId] = useState("");
  const [serviceRequestId, setServiceRequestId] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
  const [status, setStatus] = useState<"TODO" | "IN_PROGRESS" | "WAITING" | "COMPLETED">("TODO");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPipeline, setIsGeneratingPipeline] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !clientId) {
      alert("Title and Client Entity are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          client_id: clientId,
          service_request_id: serviceRequestId || null,
          priority,
          status,
          due_date: dueDate || null,
          staff_ids: selectedStaffId ? [selectedStaffId] : [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        onTaskCreated();
        onClose();
      } else {
        alert(data.error || "Failed to create task");
      }
    } catch (err) {
      console.error("Error creating task:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateServicePipeline = async () => {
    if (!clientId) {
      alert("Please select a Client first to generate service pipeline tasks.");
      return;
    }

    setIsGeneratingPipeline(true);
    try {
      // Find service name from selected service request or fallback
      const sr = serviceRequests.find((s) => s.id === serviceRequestId);
      const serviceName = sr?.service?.name || "Statutory Filing";

      const res = await fetch("/api/admin/tasks/generate-pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_request_id: serviceRequestId || "sr-default",
          client_id: clientId,
          service_name: serviceName,
          staff_id: selectedStaffId || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`Success! Generated 5 sequential workflow tasks: Document Verification ➔ Preparation ➔ DSC Signing ➔ E-filing ➔ Completion.`);
        onTaskCreated();
        onClose();
      } else {
        alert(data.error || "Failed to generate pipeline");
      }
    } catch (err) {
      console.error("Error generating pipeline:", err);
      alert("An error occurred while generating pipeline.");
    } finally {
      setIsGeneratingPipeline(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h2 className="text-lg font-black text-navy-950">Create CA Work Task</h2>
            <p className="text-xs text-slate-500">
              Assign filing milestone, compliance computation, or client advisory task.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
          <div>
            <label className="block text-slate-600 mb-1">Task Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. GSTR-3B Tax Liability Verification & Challan Generation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
            />
          </div>

          <div>
            <label className="block text-slate-600 mb-1">Task Scope / Description</label>
            <textarea
              rows={3}
              placeholder="Instructions on documents required, sections, or calculations..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 mb-1">Client Entity *</label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-navy-950 font-medium"
              >
                <option value="">-- Select Client --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.legal_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1">Connected Service Request</label>
              <select
                value={serviceRequestId}
                onChange={(e) => setServiceRequestId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-navy-950 font-medium"
              >
                <option value="">-- General Practice Retainer --</option>
                {serviceRequests.map((sr) => (
                  <option key={sr.id} value={sr.id}>
                    {sr.service?.name || `Request #${sr.id.slice(0, 6)}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 mb-1">Assign Staff</label>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-navy-950"
              >
                <option value="">-- Select Staff --</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name || s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-navy-950"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
              >
              </input>
            </div>
          </div>

          {/* Automated Service Pipeline Generator Helper */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-red-600 shrink-0" />
              <div>
                <span className="font-extrabold text-navy-950 block">Need a complete service workflow?</span>
                <span className="text-[11px] text-slate-500">
                  Instantly creates 5 sequential tasks (Verification ➔ Drafting ➔ DSC ➔ E-filing ➔ Completion)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateServicePipeline}
              disabled={isGeneratingPipeline}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-navy-950 text-navy-950 font-bold text-[11px] shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isGeneratingPipeline ? "Generating..." : "Auto-Generate Pipeline"}
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
