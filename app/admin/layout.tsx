"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  CheckSquare,
  FileCheck,
  Calendar,
  CreditCard,
  UserCheck,
  FileText,
  BarChart3,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronDown,
  ChevronRight,
  Zap,
  Menu,
  X,
  ShieldAlert,
  Search,
  ArrowLeft,
} from "lucide-react";
import { QuickActionsModal } from "@/components/admin/quick-actions-modal";
import { WebintaxLogo } from "@/components/ui/webintax-logo";
import { NotificationCenterDropdown } from "@/components/notifications/notification-center-dropdown";
import { GlobalSearchModal } from "@/components/search/global-search-modal";

interface NavGroup {
  label: string;
  items: {
    name: string;
    href: string;
    icon: any;
    subItems?: { name: string; href: string }[];
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Main",
    items: [
      {
        name: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Relationship & Clients",
    items: [
      {
        name: "CRM",
        href: "/admin/leads",
        icon: Users,
        subItems: [
          { name: "Leads Pipeline", href: "/admin/leads" },
          { name: "Website Enquiries", href: "/admin/crm/enquiries" },
          { name: "Client Follow-ups", href: "/admin/crm/followups" },
        ],
      },
      {
        name: "Clients Portfolio",
        href: "/admin/clients",
        icon: Building2,
      },
    ],
  },
  {
    label: "Statutory Practice",
    items: [
      {
        name: "Services",
        href: "/admin/services",
        icon: Briefcase,
        subItems: [
          { name: "Service Catalogue", href: "/admin/services" },
          { name: "Service Requests", href: "/admin/services/requests" },
          { name: "Statutory Deadlines", href: "/admin/services/deadlines" },
        ],
      },
      {
        name: "Work Management",
        href: "/admin/tasks",
        icon: CheckSquare,
        subItems: [
          { name: "My Tasks", href: "/admin/tasks?filter=my" },
          { name: "Team Task Board", href: "/admin/tasks" },
          { name: "Practice Calendar", href: "/admin/work/calendar" },
        ],
      },
      {
        name: "Documents Vault",
        href: "/admin/documents",
        icon: FileCheck,
        subItems: [
          { name: "All Documents", href: "/admin/documents" },
          { name: "Document Requests", href: "/admin/documents?tab=requests" },
          { name: "R2 Cloud Storage", href: "/admin/documents?tab=storage" },
        ],
      },
      {
        name: "Appointments",
        href: "/admin/appointments",
        icon: Calendar,
      },
    ],
  },
  {
    label: "Finance & Team",
    items: [
      {
        name: "Billing & Finance",
        href: "/admin/billing/invoices",
        icon: CreditCard,
        subItems: [
          { name: "Tax Invoices", href: "/admin/billing/invoices" },
          { name: "Client Payments", href: "/admin/billing/payments" },
          { name: "Practice Expenses", href: "/admin/billing/expenses" },
        ],
      },
      {
        name: "Practice Team",
        href: "/admin/team",
        icon: UserCheck,
      },
    ],
  },
  {
    label: "Marketing & Platform",
    items: [
      {
        name: "Content Management",
        href: "/admin/content/blog",
        icon: FileText,
        subItems: [
          { name: "Tax Blog", href: "/admin/content/blog" },
          { name: "Practice FAQ", href: "/admin/content/faq" },
          { name: "Client Testimonials", href: "/admin/content/testimonials" },
          { name: "Announcements", href: "/admin/content/announcements" },
        ],
      },
      {
        name: "Practice Reports",
        href: "/admin/reports",
        icon: BarChart3,
      },
      {
        name: "Notifications",
        href: "/admin/notifications",
        icon: Bell,
      },
      {
        name: "Settings",
        href: "/admin/settings",
        icon: Settings,
      },
      {
        name: "Audit Logs",
        href: "/admin/audit-logs",
        icon: ShieldCheck,
      },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    CRM: true,
    Services: true,
    "Work Management": true,
  });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const [adminUser, setAdminUser] = useState<any>(null);

  // Global Keyboard Shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch actual authenticated staff user profile
  useEffect(() => {
    if (pathname.startsWith("/admin/login")) return;
    async function loadAdminUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setAdminUser(data.user);
          }
        }
      } catch (err) {
        console.error("Error loading admin profile:", err);
      }
    }
    loadAdminUser();
  }, [pathname]);

  const toggleSubMenu = (name: string) => {
    setOpenSubMenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Full-screen standalone view for staff login terminal (no admin headers or sidebars)
  if (pathname.startsWith("/admin/login")) {
    return <main className="min-h-screen w-full bg-navy-950">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="h-16 bg-navy-950 text-white flex items-center justify-between px-4 sm:px-6 border-b border-navy-800 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer"
          >
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <WebintaxLogo size="sm" variant="light" href="/admin/dashboard" />

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-navy-900 border border-navy-800 transition-colors"
            title="Go back to Public Website"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Website</span>
          </Link>

          <span className="hidden lg:inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded bg-brand-red-950 text-brand-red-400 border border-brand-red-800 uppercase">
            <ShieldAlert className="w-3 h-3" />
            Audit & Practice Console
          </span>
        </div>

        {/* Global Search Bar Trigger */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-navy-900/90 border border-navy-700/80 text-slate-300 hover:text-white hover:border-slate-500 transition-all text-xs cursor-pointer shadow-inner"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search clients, leads, invoices, documents...</span>
            </div>
            <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-navy-950 text-slate-300 border border-navy-700 shadow-2xs">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile search trigger */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            title="Global Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* In-App Notification Center Dropdown */}
          <NotificationCenterDropdown
            portalType="admin"
            allNotificationsUrl="/admin/notifications"
          />

          {/* Quick Action Button */}
          <button
            onClick={() => setIsQuickActionsOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Quick Action</span>
          </button>

          {adminUser ? (
            (() => {
              const name = adminUser.fullName || adminUser.full_name || adminUser.email || "Staff Member";
              const designation = adminUser.designation || adminUser.role || "Consultant";
              const email = adminUser.email || "";
              const initials = name
                .split(" ")
                .filter(Boolean)
                .map((w: string) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase() || "ST";

              return (
                <div className="flex items-center gap-2.5">
                  <div className="hidden sm:block text-right text-xs">
                    <div className="font-bold text-white leading-tight">{name}</div>
                    <div className="text-[10px] text-slate-400 leading-tight">
                      {designation}
                      {email && (
                        <span className="text-slate-500 font-mono ml-1 hidden lg:inline">
                          • {email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="w-8 h-8 rounded-full bg-brand-red-600 border border-brand-red-500 flex items-center justify-center font-bold text-white text-xs shadow-xs uppercase select-none cursor-default"
                    title={`Logged in as ${name} (${email})`}
                  >
                    {initials}
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-medium text-slate-300">Staff Portal</span>
            </div>
          )}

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
        {/* Hierarchical Desktop Sidebar */}
        <aside
          className={`w-64 bg-white border-r border-slate-200 p-4 space-y-6 shrink-0 overflow-y-auto ${
            isMobileNavOpen ? "block fixed inset-0 top-16 z-40" : "hidden md:block"
          }`}
        >
          {/* Quick Action mobile trigger */}
          <div className="sm:hidden pb-2">
            <button
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsQuickActionsOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-red-600 text-white text-xs font-bold"
            >
              <Zap className="w-4 h-4" />
              <span>Launch Quick Action</span>
            </button>
          </div>

          {NAV_GROUPS.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3">
                {group.label}
              </div>

              <nav className="space-y-0.5 text-xs font-semibold">
                {group.items.map((item) => {
                  const hasSub = Boolean(item.subItems && item.subItems.length > 0);
                  const isSubOpen = openSubMenus[item.name] ?? false;
                  const isActive =
                    pathname === item.href ||
                    (item.subItems && item.subItems.some((s) => pathname === s.href));
                  const Icon = item.icon;

                  return (
                    <div key={item.name} className="space-y-0.5">
                      {hasSub ? (
                        <button
                          onClick={() => toggleSubMenu(item.name)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                            isActive
                              ? "bg-navy-50 text-navy-950 font-bold"
                              : "text-charcoal-700 hover:bg-slate-50 hover:text-navy-950"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`w-4 h-4 ${isActive ? "text-navy-950" : "text-slate-400"}`} />
                            <span>{item.name}</span>
                          </div>
                          {isSubOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileNavOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${
                            pathname === item.href
                              ? "bg-navy-950 text-white font-bold shadow-xs"
                              : "text-charcoal-700 hover:bg-slate-50 hover:text-navy-950"
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${pathname === item.href ? "text-white" : "text-slate-400"}`} />
                          <span>{item.name}</span>
                        </Link>
                      )}

                      {/* Sub Items */}
                      {hasSub && isSubOpen && (
                        <div className="pl-8 pr-1 space-y-0.5 pt-0.5">
                          {item.subItems!.map((sub) => {
                            const isSubActive = pathname === sub.href;
                            return (
                              <Link
                                key={sub.name}
                                href={sub.href}
                                onClick={() => setIsMobileNavOpen(false)}
                                className={`block px-2.5 py-1.5 rounded-lg text-[11px] transition-colors ${
                                  isSubActive
                                    ? "bg-navy-900 text-white font-bold shadow-2xs"
                                    : "text-charcoal-600 hover:bg-slate-100 hover:text-navy-950"
                                }`}
                              >
                                {sub.name}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          ))}

          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-navy-950 hover:bg-slate-50 transition-colors border border-dashed border-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Back to Public Website</span>
          </Link>

          {/* Practice Trust Badge */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Database Connectivity
            </span>
            <div className="flex items-center justify-between">
              <span className="text-charcoal-600 font-medium">Supabase Cloud</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-16">
          {children}
        </main>
      </div>

      {/* Quick Actions Modal */}
      <QuickActionsModal
        isOpen={isQuickActionsOpen}
        onClose={() => setIsQuickActionsOpen(false)}
      />

      {/* Global Search Modal (Cmd+K / Ctrl+K) */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
  );
}
