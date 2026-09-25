import React from "react";
import { ShieldCheck, BarChart3, Users, FileText, CheckSquare } from "lucide-react";

export function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Admin Top Bar */}
      <header className="h-16 bg-navy-950 text-white flex items-center justify-between px-6 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-brand-red-600 text-white flex items-center justify-center font-bold text-sm">
            W
          </div>
          <span className="font-extrabold text-base tracking-tight">WEBINTAX Management Portal</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-red-950 text-brand-red-400 border border-brand-red-800 uppercase">
            Internal Staff Only
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-slate-300">Logged in as: <strong>Staff Administrator</strong></span>
          <div className="w-8 h-8 rounded-full bg-navy-800 border border-navy-700 flex items-center justify-center font-bold text-white">
            ST
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Admin Sidebar Navigation Blueprint */}
        <aside className="w-64 bg-white border-r border-slate-200 p-4 space-y-2 hidden md:block">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            Operations & CRM
          </div>
          <nav className="space-y-1 text-xs font-semibold text-charcoal-700">
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-navy-50 text-navy-900">
              <BarChart3 className="w-4 h-4 text-navy-900" />
              <span>Executive Dashboard</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <Users className="w-4 h-4 text-slate-500" />
              <span>Client CRM & Leads</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <CheckSquare className="w-4 h-4 text-slate-500" />
              <span>Staff Task Workflow</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <FileText className="w-4 h-4 text-slate-500" />
              <span>Document Verification</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <ShieldCheck className="w-4 h-4 text-slate-500" />
              <span>Audit Logs</span>
            </a>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
