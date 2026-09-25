"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  FolderLock,
  FileCheck2,
  CreditCard,
  Receipt,
  Calendar,
  MessageSquare,
  Bell,
  User,
  LogOut,
  ShieldCheck,
  Building2,
  Menu,
  X,
  Phone,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { WebintaxLogo } from "@/components/ui/webintax-logo";
import { NotificationCenterDropdown } from "@/components/notifications/notification-center-dropdown";

interface NavItem {
  name: string;
  href: string;
  icon: any;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: "Dashboard", href: "/client-portal", icon: LayoutDashboard },
  { name: "My Services", href: "/client-portal/services", icon: Briefcase },
  { name: "Documents", href: "/client-portal/documents", icon: FolderLock },
  { name: "Document Requests", href: "/client-portal/document-requests", icon: FileCheck2, badge: "Pending" },
  { name: "Invoices", href: "/client-portal/invoices", icon: CreditCard },
  { name: "Payments", href: "/client-portal/payments", icon: Receipt },
  { name: "Appointments", href: "/client-portal/appointments", icon: Calendar },
  { name: "Messages", href: "/client-portal/messages", icon: MessageSquare },
  { name: "Notifications", href: "/client-portal/notifications", icon: Bell },
  { name: "Profile", href: "/client-portal/profile", icon: User },
];

export default function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<any>({
    fullName: "Client Portal",
    companyName: "Registered Entity",
    email: "",
    gstin: "",
  });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    async function loadClientData() {
      try {
        const res = await fetch("/api/client/dashboard");
        if (res.ok) {
          const data = await res.json();
          if (data.clientProfile) {
            setProfile({
              fullName: data.clientProfile.primary_contact_name || "Client Director",
              companyName: data.clientProfile.legal_name || "Client Entity",
              email: data.clientProfile.primary_contact_email,
              gstin: data.clientProfile.gstin,
            });
          }
        }
      } catch (err) {
        console.error("Error loading client info:", err);
      }
    }
    loadClientData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="h-16 bg-navy-950 text-white flex items-center justify-between px-4 sm:px-6 border-b border-navy-800 sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <WebintaxLogo size="sm" variant="light" href="/client-portal" />

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-navy-900 border border-navy-800 transition-colors"
            title="Go back to Public Website"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Website</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-navy-900 border border-navy-800 text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-bold truncate max-w-[200px]">{profile.companyName}</span>
            {profile.gstin && (
              <span className="font-mono text-[10px] text-slate-400 hidden md:inline">
                • {profile.gstin}
              </span>
            )}
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-3">
          {/* In-App Notification Center Dropdown */}
          <NotificationCenterDropdown
            portalType="client"
            allNotificationsUrl="/client-portal/notifications"
          />

          {/* WhatsApp Direct Support */}
          <a
            href="https://api.whatsapp.com/send/?phone=919087632001&text=Hello+WEBINTAX%2C+I+am+logged+in+to+my+client+portal+and+need+assistance+with+my+filing."
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="hidden sm:inline">Chat on WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>

          <div className="hidden md:block text-right text-xs">
            <div className="font-bold text-white leading-tight">{profile.fullName}</div>
            <div className="text-[10px] text-slate-400">{profile.email}</div>
          </div>

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="p-2 text-slate-400 hover:text-white hover:bg-navy-900 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar (10 items) */}
        <aside
          className={`w-64 bg-white border-r border-slate-200 p-4 space-y-4 shrink-0 overflow-y-auto ${
            isMobileNavOpen ? "block fixed inset-0 top-16 z-50 bg-white" : "hidden lg:block"
          }`}
        >
          {/* Verified Entity Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5 text-brand-red-600" />
              <span>Verified Entity</span>
            </div>
            <div className="font-extrabold text-xs text-navy-950 truncate">
              {profile.companyName}
            </div>
            <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 pt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Statutory KYC Active
            </div>
          </div>

          {/* Nav List */}
          <nav className="space-y-1 text-xs font-semibold">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/client-portal"
                  ? pathname === "/client-portal"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileNavOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
                    isActive
                      ? "bg-navy-950 text-white font-bold shadow-xs"
                      : "text-charcoal-700 hover:bg-slate-50 hover:text-navy-950"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && !isActive && (
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <div className="pt-2 border-t border-slate-100">
              <Link
                href="/"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-navy-950 hover:bg-slate-50 transition-colors border border-dashed border-slate-200"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
                <span>Back to Website</span>
              </Link>
            </div>
          </nav>

          {/* Assigned Advisory Box */}
          <div className="p-3.5 rounded-xl bg-navy-950 text-white space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Assigned Audit Partner</span>
            </div>
            <div>
              <div className="font-extrabold text-white text-xs">Yusuf Ahmed A</div>
              <div className="text-[10px] text-slate-400">Auditor | Co - Partner</div>
            </div>
            <a
              href="tel:+919345632001"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-red-400 hover:text-brand-red-300"
            >
              <Phone className="w-3 h-3" />
              <span>+91 9345 632001</span>
            </a>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20">
          {children}
        </main>
      </div>

      {/* Floating Sticky Mobile WhatsApp CTA */}
      <div className="fixed bottom-4 right-4 z-40 sm:hidden">
        <a
          href="https://api.whatsapp.com/send/?phone=919087632001&text=Hello+WEBINTAX%2C+I+am+using+the+client+portal+and+have+a+question."
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 text-white text-xs font-black shadow-2xl active:scale-95 transition-transform"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
          <span>Chat on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
