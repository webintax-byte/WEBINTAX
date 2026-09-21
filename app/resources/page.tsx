import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TaxCalculatorWidget } from "@/components/public/tax-calculator-widget";
import { BLOG_POSTS } from "@/lib/constants/blog-data";
import {
  Calendar,
  Calculator,
  BookOpen,
  ArrowRight,
  FileSpreadsheet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Tax & Compliance Resources — WEBINTAX | Calculators, Calendars & Guides",
  description:
    "Free statutory tools, income tax regime comparison calculators, 2026 compliance calendars, and downloadable regulatory checklists.",
};

const fullDeadlines = [
  { month: "Monthly (7th)", title: "TDS / TCS Deposit Challan", authority: "CBDT", desc: "Tax deducted during prior month deposited via Challan ITNS 281." },
  { month: "Monthly (11th)", title: "GSTR-1 Outward Invoices", authority: "GSTN", desc: "Monthly turnover and outward supplies invoice details for regular taxpayers." },
  { month: "Monthly (15th)", title: "PF & ESIC Contributions", authority: "EPFO / ESIC", desc: "Employee & employer statutory contribution deposit." },
  { month: "Monthly (20th)", title: "GSTR-3B Return & Tax Payment", authority: "GSTN", desc: "Consolidated monthly return with input tax credit matching and cash ledger offset." },
  { month: "Quarterly (15th Jun/Sep/Dec/Mar)", title: "Advance Tax Installments", authority: "CBDT", desc: "15%, 45%, 75%, and 100% of estimated annual tax liability." },
  { month: "Quarterly (31st Jul/Oct/Jan/May)", title: "TDS Return Filing (24Q/26Q)", authority: "TRACES", desc: "Quarterly statement of deductions and issue of Form 16A." },
  { month: "30th June", title: "Form DPT-3", authority: "MCA", desc: "Return of deposits or transactions not considered as deposits by companies." },
  { month: "31st July", title: "Non-Audit ITR Filing", authority: "CBDT", desc: "Income tax return for salaried individuals and non-audit business entities." },
  { month: "30th September", title: "DIR-3 KYC & Company AGM", authority: "MCA", desc: "Annual director KYC verification and mandatory shareholder AGM." },
  { month: "31st October", title: "Tax Audit u/s 44AB (Form 3CD)", authority: "CBDT", desc: "Statutory tax audit report upload by practicing Chartered Accountant." },
  { month: "30th October (30 days from AGM)", title: "Form AOC-4 (Financial Statements)", authority: "MCA", desc: "Filing audited balance sheet, profit & loss statement with RoC." },
  { month: "29th November (60 days from AGM)", title: "Form MGT-7 (Annual Return)", authority: "MCA", desc: "Annual return of shareholding structure and directorship changes." },
];

export default function ResourcesPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Resources" }]} />

        {/* Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Knowledge Base & Practical Tooling
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Financial Tools & Compliance Resources
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Everything you need to navigate Indian taxation and corporate regulations with complete certainty.
          </p>
        </div>

        {/* 1. Tax Calculator */}
        <div className="mb-16 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-navy-950">Income Tax Regime Comparator (FY 2025-26)</h2>
              <p className="text-xs text-charcoal-600">Simulate your exact tax liabilities under Old vs New Tax Regimes.</p>
            </div>
          </div>
          <TaxCalculatorWidget />
        </div>

        {/* 2. Statutory Due Dates Calendar */}
        <div id="calendar" className="mb-16 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm scroll-mt-28">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-green-600 text-white flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-navy-950">Complete Compliance Calendar 2026</h2>
                <p className="text-xs text-charcoal-600">Critical statutory due dates across Income Tax, GST, and MCA RoC.</p>
              </div>
            </div>
            <Link href="/book-consultation">
              <Button variant="outline-navy" size="sm">
                Get Compliance Alerts Setup
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fullDeadlines.map((dl, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-navy-950 border border-slate-200 uppercase">
                      {dl.authority}
                    </span>
                    <span className="text-xs font-black text-brand-red-600">
                      {dl.month}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-navy-950">{dl.title}</h4>
                  <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
                    {dl.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Downloadable Checklists & Guides */}
        <div className="mb-16 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-red-600 text-white flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-navy-950">Statutory Checklists & Regulatory Blueprints</h2>
              <p className="text-xs text-charcoal-600">Structured document packages prepared for founders and finance heads.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-sm font-bold text-navy-950">Company Incorporation Checklist</h4>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Step-by-step documentation required for SPICe+ MCA filing including registered office NOC, digital signatures, and DIN KYC.
              </p>
              <Link href="/services/private-limited-company-registration" className="text-xs font-bold text-brand-red-600 inline-flex items-center gap-1">
                View Incorporation Guide &rarr;
              </Link>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-sm font-bold text-navy-950">Section 43B(h) Vendor Audit Sheet</h4>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Reconciliation template to categorize vendor MSME status and ensure payments within 15 to 45 statutory days to avoid tax additions.
              </p>
              <Link href="/blog/section-43bh-msme-45-day-payment-rule-guide" className="text-xs font-bold text-brand-red-600 inline-flex items-center gap-1">
                Read 43B(h) Advisory &rarr;
              </Link>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-sm font-bold text-navy-950">GST Scrutiny (ASMT-10) Rebuttal Dossier</h4>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Checklist of invoices, e-way bills, bank proofs, and reconciliation statements needed to defend against GST DRC-01 notices.
              </p>
              <Link href="/blog/gst-notice-drc-01-legal-reply-guide" className="text-xs font-bold text-brand-red-600 inline-flex items-center gap-1">
                Read GST Notice Guide &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* 4. Latest Articles */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-red-600" />
              <h3 className="text-xl font-bold text-navy-950">Featured Tax & Corporate Law Articles</h3>
            </div>
            <Link href="/blog" className="text-xs font-bold text-navy-900 hover:text-brand-red-600">
              Browse All Articles &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span className="px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200">
                      {post.category}
                    </span>
                    <span>{post.readTime}</span>
                  </div>
                  <h4 className="text-sm font-bold text-navy-950 group-hover:text-brand-red-600 transition-colors">
                    {post.title}
                  </h4>
                  <p className="text-xs text-charcoal-600 line-clamp-2">
                    {post.summary}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 mt-4 text-[11px] font-semibold text-brand-red-600 flex items-center gap-1">
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
