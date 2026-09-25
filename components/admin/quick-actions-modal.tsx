"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  X,
  UserPlus,
  Users,
  FileCheck,
  Upload,
  Receipt,
  CheckSquare,
  Calendar,
  Zap,
} from "lucide-react";

interface QuickActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

export function QuickActionsModal({
  isOpen,
  onClose,
}: QuickActionsModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  const actions = [
    {
      id: "client",
      title: "New Client",
      description: "Onboard corporate entity or individual taxpayer",
      icon: UserPlus,
      color: "bg-blue-50 text-blue-600 border-blue-100",
      href: "/admin/clients?action=new",
    },
    {
      id: "lead",
      title: "New Lead",
      description: "Log inbound prospective inquiry & consultation",
      icon: Users,
      color: "bg-purple-50 text-purple-600 border-purple-100",
      href: "/admin/leads?action=new",
    },
    {
      id: "request",
      title: "New Service Request",
      description: "Initiate GST, ROC, or ITR engagement for client",
      icon: FileCheck,
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
      href: "/admin/services/requests?action=new",
    },
    {
      id: "upload",
      title: "Upload Document",
      description: "Deposit KYC, Balance Sheet, or Bank Statement",
      icon: Upload,
      color: "bg-amber-50 text-amber-600 border-amber-100",
      href: "/admin/documents?action=upload",
    },
    {
      id: "invoice",
      title: "Create Invoice",
      description: "Issue professional fee bill with GST challan",
      icon: Receipt,
      color: "bg-indigo-50 text-indigo-600 border-indigo-100",
      href: "/admin/billing/invoices?action=new",
    },
    {
      id: "task",
      title: "Create Task",
      description: "Assign staff work item with statutory due date",
      icon: CheckSquare,
      color: "bg-rose-50 text-rose-600 border-rose-100",
      href: "/admin/tasks?action=new",
    },
    {
      id: "appointment",
      title: "Create Appointment",
      description: "Schedule virtual advisory or partner consultation",
      icon: Calendar,
      color: "bg-teal-50 text-teal-600 border-teal-100",
      href: "/admin/appointments?action=new",
    },
    {
      id: "staff",
      title: "Add Staff Member",
      description: "Onboard associate or practice consultant with login",
      icon: UserPlus,
      color: "bg-cyan-50 text-cyan-600 border-cyan-100",
      href: "/admin/team?action=new",
    },
  ];

  const handleSelect = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-red-600 text-white shadow-xs">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-navy-950">Practice Quick Actions</h3>
              <p className="text-xs text-charcoal-600">
                Launch operational business workflows instantly.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Grid */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => handleSelect(act.href)}
                className="p-3.5 rounded-xl border border-slate-200/90 hover:border-navy-900 bg-white hover:bg-slate-50/80 transition-all text-left flex items-start gap-3 group cursor-pointer"
              >
                <div className={`p-2.5 rounded-xl border shrink-0 ${act.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors">
                    {act.title}
                  </h4>
                  <p className="text-[11px] text-charcoal-600 leading-tight">
                    {act.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
