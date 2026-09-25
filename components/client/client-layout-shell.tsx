import React from "react";
import { FolderLock, FileCheck2, Clock, CreditCard } from "lucide-react";

export function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Client Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-navy-900 text-white flex items-center justify-center font-black text-sm">
            W
          </div>
          <span className="font-extrabold text-navy-950 text-base tracking-tight">WEBINTAX Client Portal</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-green-50 text-brand-green-700 border border-brand-green-200">
            Encrypted Vault Active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-navy-950">Verified Corporate Entity</div>
            <div className="text-[10px] text-slate-500">Secure Client Portal</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-navy-50 border border-navy-200 flex items-center justify-center text-navy-900 font-bold text-xs">
            CP
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Client Sidebar */}
        <aside className="w-60 bg-white border-r border-slate-200 p-4 space-y-1 hidden md:block">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            My Workspace
          </div>
          <nav className="space-y-1 text-xs font-semibold text-charcoal-700">
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-navy-50 text-navy-900">
              <Clock className="w-4 h-4 text-navy-900" />
              <span>Active Filings & Status</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <FolderLock className="w-4 h-4 text-slate-500" />
              <span>Document Vault</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <FileCheck2 className="w-4 h-4 text-slate-500" />
              <span>Certificates & Returns</span>
            </a>
            <a href="#" className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 text-charcoal-700">
              <CreditCard className="w-4 h-4 text-slate-500" />
              <span>Invoices & Receipts</span>
            </a>
          </nav>
        </aside>

        {/* Client Content Area */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
