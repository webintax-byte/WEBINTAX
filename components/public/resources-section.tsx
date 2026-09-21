"use client";

import React from "react";
import Link from "next/link";
import { Calculator, Calendar, BookOpen, ArrowRight, Clock } from "lucide-react";
import { TaxCalculatorWidget } from "@/components/public/tax-calculator-widget";
import { BLOG_POSTS } from "@/lib/constants/blog-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statutoryDeadlines = [
  {
    date: "15th of Every Month",
    compliance: "PF & ESIC Monthly Deposit",
    authority: "EPFO / ESIC",
    badge: "Monthly",
  },
  {
    date: "20th of Every Month",
    compliance: "GSTR-3B Summary Return & Tax Payment",
    authority: "GSTN",
    badge: "Statutory",
  },
  {
    date: "15th Mar / Jun / Sep / Dec",
    compliance: "Advance Tax Quarterly Installments",
    authority: "Income Tax Department",
    badge: "Quarterly",
  },
  {
    date: "30th September",
    compliance: "Director DIR-3 KYC & RoC AGM",
    authority: "MCA V3",
    badge: "Annual",
  },
  {
    date: "31st October",
    compliance: "Tax Audit Report u/s 44AB (Form 3CD)",
    authority: "Income Tax Department",
    badge: "Audit Mandatory",
  },
];

export function ResourcesSection() {
  return (
    <section id="resources" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Knowledge & Tooling
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Tax Calculators & Compliance Resources
          </h2>
          <p className="text-base text-charcoal-600">
            Free statutory tools, comparison calculators, and actionable tax guides curated by practicing Chartered Accountants.
          </p>
        </div>

        {/* 1. Tax Calculator Section */}
        <div className="mb-16">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-brand-red-600" />
              <h3 className="text-xl font-bold text-navy-950">
                Interactive Income Tax Calculator (FY 2025-26)
              </h3>
            </div>
            <Link
              href="/resources"
              className="text-xs font-bold text-brand-red-600 hover:text-brand-red-700 flex items-center gap-1"
            >
              More Calculators &rarr;
            </Link>
          </div>
          <TaxCalculatorWidget />
        </div>

        {/* 2. Statutory Due Dates & Knowledge Hub Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Due Date Calendar (Left Column) */}
          <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200/90 p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-navy-900" />
                <h4 className="text-base font-bold text-navy-950">
                  Compliance Calendar 2026
                </h4>
              </div>
              <span className="text-[10px] font-bold text-brand-green-700 bg-brand-green-50 px-2 py-0.5 rounded border border-brand-green-200">
                Live Deadlines
              </span>
            </div>

            <p className="text-xs text-charcoal-600">
              Never incur late fees. Key statutory filing dates for private limited companies, LLPs, and GST registered businesses:
            </p>

            <div className="space-y-3">
              {statutoryDeadlines.map((dl, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-navy-950 block">
                      {dl.compliance}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {dl.authority}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-brand-red-600 block">
                      {dl.date}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">
                      {dl.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/resources#calendar" className="block pt-2">
              <Button variant="outline-navy" size="sm" className="w-full">
                Download Full 2026 Compliance Sheet (PDF)
              </Button>
            </Link>
          </div>

          {/* Featured Tax Guides (Right Column) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-red-600" />
                <h4 className="text-base font-bold text-navy-950">
                  Latest Tax Articles & Circulars
                </h4>
              </div>
              <Link href="/blog" className="text-xs font-bold text-navy-900 hover:text-brand-red-600">
                View All Articles &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {BLOG_POSTS.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group block p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
                      {post.category}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>

                  <h5 className="text-sm font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors">
                    {post.title}
                  </h5>

                  <p className="text-xs text-charcoal-600 line-clamp-2 mt-1 leading-relaxed">
                    {post.summary}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span>By {post.author.name}</span>
                    <span className="font-semibold text-brand-red-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Read Guide <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
