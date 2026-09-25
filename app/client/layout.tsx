"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  FolderLock,
  FileCheck2,
  CreditCard,
  LogOut,
  ShieldCheck,
  Building2,
  Headphones,
} from "lucide-react";
import { WebintaxLogo } from "@/components/ui/webintax-logo";

const NAV_ITEMS = [
  {
    name: "Active Filings & Status",
    href: "/client/dashboard",
    icon: Clock,
  },
  {
    name: "Document Vault",
    href: "/client/documents",
    icon: FolderLock,
  },
  {
    name: "Applied Services",
    href: "/client/services",
    icon: FileCheck2,
  },
  {
    name: "Invoices & Receipts",
    href: "/client/invoices",
    icon: CreditCard,
  },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Client Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
        <div className="flex items-center gap-3">
          <WebintaxLogo size="sm" href="/client/dashboard" />

          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-green-50 text-brand-green-700 border border-brand-green-200">
            <ShieldCheck className="w-3 h-3" />
            256-Bit Encrypted Vault Active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-navy-950">Verified Corporate Entity</div>
            <div className="text-[10px] text-slate-500 font-medium">Secure Client Portal</div>
          </div>

          <div className="w-9 h-9 rounded-full bg-navy-50 border border-navy-200 flex items-center justify-center text-navy-900 font-bold text-xs shadow-2xs">
            CP
          </div>

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="p-2 text-slate-400 hover:text-brand-red-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 p-4 space-y-6 hidden md:block shrink-0">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
              My Entity Workspace
            </div>
            <nav className="space-y-1 text-xs font-semibold">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? "bg-navy-900 text-white font-bold shadow-xs"
                        : "text-charcoal-700 hover:bg-slate-100 hover:text-navy-950"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Dedicated Advisory Partner Card */}
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-50 to-navy-50/50 border border-navy-100">
            <div className="text-[10px] font-bold uppercase tracking-wider text-navy-900 mb-1.5 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-brand-red-600" />
              <span>Assigned Audit Partner</span>
            </div>
            <div className="text-xs font-bold text-navy-950">Yusuf Ahmed A</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Auditor | Co - Partner</div>
            <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
              <span className="text-brand-green-700 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-green-500 inline-block"></span>
                Online
              </span>
              <a
                href="mailto:Yusufahmed@webintax.com"
                className="text-navy-900 hover:text-brand-red-600 font-bold transition-colors"
              >
                Send Query
              </a>
            </div>
          </div>

          {/* Quick Legal Entity Info */}
          <div className="px-3 py-2 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center gap-1 text-charcoal-700 font-bold">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Entity Profile</span>
            </div>
            <div>PAN: <span className="font-mono text-charcoal-800">AABCT1332L</span></div>
            <div>State: <span className="text-charcoal-800">Maharashtra (27)</span></div>
          </div>
        </aside>

        {/* Dynamic Mobile Navigation Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 flex justify-around p-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
                  isActive ? "text-navy-900" : "text-slate-500"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.name.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>

        {/* Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-20 md:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
