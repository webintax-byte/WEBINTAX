"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Menu,
  ShieldCheck,
  Sparkles,
  Lock,
  ArrowRight,
  Building2,
  Receipt,
  FileSpreadsheet,
  Briefcase,
  Scale,
  UserCheck,
  FileCheck2,
  FolderCheck,
  AlertCircle,
  FileSearch,
  Calculator,
  TrendingUp,
  Award,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEGA_MENU_CATEGORIES } from "@/lib/constants/navigation";
import { MobileNav } from "./mobile-nav";
import WebintaxLogo from "@/components/ui/webintax-logo";

// Helper icon resolver for mega menu
const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-4 h-4 text-navy-800" />,
  Scale: <Scale className="w-4 h-4 text-navy-800" />,
  UserCheck: <UserCheck className="w-4 h-4 text-navy-800" />,
  Sparkles: <Sparkles className="w-4 h-4 text-brand-red-600" />,
  Receipt: <Receipt className="w-4 h-4 text-navy-800" />,
  FileCheck2: <FileCheck2 className="w-4 h-4 text-navy-800" />,
  FolderCheck: <FolderCheck className="w-4 h-4 text-navy-800" />,
  AlertCircle: <AlertCircle className="w-4 h-4 text-brand-red-600" />,
  FileSpreadsheet: <FileSpreadsheet className="w-4 h-4 text-navy-800" />,
  FileSearch: <FileSearch className="w-4 h-4 text-navy-800" />,
  Calculator: <Calculator className="w-4 h-4 text-navy-800" />,
  TrendingUp: <TrendingUp className="w-4 h-4 text-brand-green-600" />,
  Briefcase: <Briefcase className="w-4 h-4 text-navy-800" />,
  ShieldCheck: <ShieldCheck className="w-4 h-4 text-navy-800" />,
  Award: <Award className="w-4 h-4 text-brand-green-600" />,
  UtensilsCrossed: <UtensilsCrossed className="w-4 h-4 text-navy-800" />,
};

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200"
          : "bg-white border-b border-slate-100"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <WebintaxLogo href="/" size="md" />

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center space-x-1">
            <Link
              href="/"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Home
            </Link>

            <Link
              href="/about"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              About
            </Link>

            {/* Mega Menu Trigger for Services */}
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                type="button"
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  megaMenuOpen ? "text-navy-900 bg-slate-100" : "text-charcoal-700 hover:text-navy-900 hover:bg-slate-50"
                }`}
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                aria-expanded={megaMenuOpen}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    megaMenuOpen ? "rotate-180 text-navy-900" : "text-slate-400"
                  }`}
                />
              </button>

              {/* Mega Menu Dropdown */}
              {megaMenuOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-[960px] pt-2">
                  <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-6 grid grid-cols-4 gap-6 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                    {MEGA_MENU_CATEGORIES.map((category) => (
                      <div key={category.title} className="space-y-3">
                        <div className="text-xs font-bold text-navy-950 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center justify-between">
                          <span>{category.title}</span>
                        </div>
                        <div className="space-y-2">
                          {category.items.map((item) => (
                            <Link
                              key={item.title}
                              href={item.href}
                              onClick={() => setMegaMenuOpen(false)}
                              className="group block p-2 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-start gap-2.5">
                                <div className="p-1.5 rounded-md bg-slate-100 group-hover:bg-white group-hover:shadow-xs transition-colors shrink-0 mt-0.5">
                                  {iconMap[item.icon] || <Building2 className="w-4 h-4 text-navy-800" />}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-charcoal-800 group-hover:text-brand-red-600 transition-colors leading-tight">
                                      {item.title}
                                    </span>
                                    {item.badge && (
                                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-brand-green-50 text-brand-green-700 border border-brand-green-200">
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-charcoal-500 line-clamp-1 mt-0.5">
                                    {item.description}
                                  </p>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Bottom Mega Menu Bar */}
                    <div className="col-span-4 mt-2 pt-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/80 -mx-6 -mb-6 p-4 px-6 rounded-b-2xl">
                      <div className="flex items-center gap-2 text-xs text-charcoal-600">
                        <ShieldCheck className="w-4 h-4 text-brand-green-600" />
                        <span>All advisory delivered by certified Chartered Accountants & Company Secretaries.</span>
                      </div>
                      <Link
                        href="/services"
                        onClick={() => setMegaMenuOpen(false)}
                        className="text-xs font-bold text-navy-900 hover:text-brand-red-600 flex items-center gap-1 transition-colors"
                      >
                        View Full 50+ Service Catalog <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/business-solutions"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Business Solutions
            </Link>

            <Link
              href="/resources"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Resources
            </Link>

            <Link
              href="/pricing"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Pricing
            </Link>

            <Link
              href="/contact"
              className="px-3 py-2 text-sm font-semibold text-charcoal-700 hover:text-navy-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Contact
            </Link>
          </nav>

          {/* Right Action CTA buttons */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* WhatsApp Direct */}
            <a
              href="https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20would%20like%20to%20consult%20regarding%20tax%20and%20compliance%20services."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200 transition-colors shadow-xs"
              title="Chat on WhatsApp"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>WhatsApp</span>
            </a>

            {/* Client Portal Link */}
            <Link
              href="/login"
              className="flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-navy-700 px-3 py-2 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Portal</span>
            </Link>

            {/* Book Consultation */}
            <Link href="/book-consultation">
              <Button variant="primary-red" size="md" className="gap-2 shadow-md hover:shadow-lg font-bold">
                <span>Book Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden gap-2">
            <a
              href="https://wa.me/919087632001?text=Hello%20WEBINTAX"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200"
            >
              WhatsApp
            </a>
            <Link href="/book-consultation">
              <Button variant="primary-red" size="sm">
                Book CA
              </Button>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg text-charcoal-700 hover:text-navy-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </header>
  );
}
