"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Phone,
  MessageCircle,
  RefreshCw,
  ArrowRight,
  Users,
} from "lucide-react";
import { TodayFollowups } from "@/components/admin/crm/today-followups";

export default function AdminFollowupsPage() {
  const [today, setToday] = useState<any[]>([]);
  const [overdue, setOverdue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowups = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/followups");
      if (res.ok) {
        const data = await res.json();
        setToday(data.today || []);
        setOverdue(data.overdue || []);
      }
    } catch (err) {
      console.error("Error fetching follow-ups:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowups();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-navy-950 text-white">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Client Follow-up Schedules & Reminders
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Automated calendar reminders for scheduled phone consultations, WhatsApp updates, and fee quotations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm"
          >
            <Users className="w-4 h-4" />
            <span>Go to Leads Pipeline</span>
          </Link>
        </div>
      </div>

      {/* Today Follow-ups Widget */}
      <TodayFollowups
        today={today}
        overdue={overdue}
        onRefresh={fetchFollowups}
        onSelectLead={(leadId) => {
          window.location.href = `/admin/leads?drawer=${leadId}`;
        }}
      />
    </div>
  );
}
