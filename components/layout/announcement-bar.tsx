"use client";

import React, { useState } from "react";
import { Phone, ArrowRight, X, Clock } from "lucide-react";
import Link from "next/link";

export function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-navy-950 text-white text-xs border-b border-navy-800 relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-brand-red-600 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">
            <Clock className="w-3 h-3" />
            Due Date Alert
          </span>
          <span className="text-slate-300">
            Advance Tax Q4 & GST Monthly Return filings open. Avoid last-minute penalties.
          </span>
          <Link
            href="/services#tax_and_gst"
            className="hidden md:inline-flex items-center gap-1 font-semibold text-white hover:text-brand-red-400 transition-colors ml-1 underline decoration-brand-red-500/50 underline-offset-2"
          >
            File Now <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="flex items-center gap-4 text-slate-300">
          <a href="tel:+919087632001" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Phone className="w-3.5 h-3.5 text-brand-green-500" />
            <span className="font-semibold text-white">+91 9087 632001</span>
            <span className="text-slate-400 hidden lg:inline">(Advisory Desk)</span>
          </a>

          <button
            onClick={() => setIsVisible(false)}
            className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
