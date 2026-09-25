"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, ChevronDown, Phone, ShieldCheck, ArrowRight } from "lucide-react";
import { MEGA_MENU_CATEGORIES } from "@/lib/constants/navigation";
import { Button } from "@/components/ui/button";
import WebintaxLogo from "@/components/ui/webintax-logo";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col z-10">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <WebintaxLogo size="sm" />
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-charcoal-500 hover:text-navy-900 hover:bg-slate-100"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Quick Actions */}
          <div className="space-y-2">
            <Link href="/book-consultation" onClick={onClose} className="block">
              <Button variant="primary-red" size="md" className="w-full justify-between font-bold shadow-md">
                Book Tax Consultation
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <a
              href="https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20would%20like%20to%20consult%20regarding%20tax%20and%20compliance%20services."
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>WhatsApp Advisory Desk</span>
            </a>

            <Link href="/login" onClick={onClose} className="block">
              <Button variant="outline-navy" size="md" className="w-full">
                Client / Staff Portal
              </Button>
            </Link>
          </div>

          {/* Primary Navigation Links */}
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
              Menu
            </div>
            <Link
              href="/"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Home
            </Link>
            <Link
              href="/about"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              About WEBINTAX
            </Link>
            <Link
              href="/services"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              All 50+ Services
            </Link>
            <Link
              href="/business-solutions"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Business Solutions
            </Link>
            <Link
              href="/pricing"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Transparent Pricing
            </Link>
            <Link
              href="/resources"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Resources & Calculators
            </Link>
            <Link
              href="/team"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Our Advisory Team
            </Link>
            <Link
              href="/blog"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Tax & Legal Blog
            </Link>
            <Link
              href="/faq"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              FAQs
            </Link>
            <Link
              href="/contact"
              onClick={onClose}
              className="block px-2 py-2 text-sm font-semibold text-charcoal-800 hover:text-navy-900 rounded-md hover:bg-slate-50"
            >
              Contact Us
            </Link>
          </div>

          {/* Service Categories Accordion */}
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
              Browse by Category
            </div>
            {MEGA_MENU_CATEGORIES.map((cat) => {
              const isExpanded = expandedCat === cat.slug;
              return (
                <div key={cat.slug} className="border-b border-slate-100 last:border-none">
                  <button
                    onClick={() => setExpandedCat(isExpanded ? null : cat.slug)}
                    className="flex items-center justify-between w-full py-2.5 px-2 text-left text-sm font-semibold text-charcoal-800 hover:text-navy-900"
                  >
                    <span>{cat.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isExpanded ? "rotate-180 text-navy-900" : ""
                      }`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="pl-4 pb-2 space-y-1">
                      {cat.items.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={onClose}
                          className="block py-1.5 text-xs text-charcoal-600 hover:text-brand-red-600"
                        >
                          {item.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-brand-green-600 shrink-0" />
            <span>Bank-Grade 256-bit Encrypted Portal</span>
          </div>
          <a
            href="tel:+919087632001"
            className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Phone className="w-3.5 h-3.5 text-brand-green-600" />
            +91 9087 632001
          </a>
        </div>
      </div>
    </div>
  );
}
