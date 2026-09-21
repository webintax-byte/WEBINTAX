import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  Target,
  Eye,
  CheckCircle2,
  ArrowRight,
  Award,
  Scale,
  Lock,
} from "lucide-react";
import { TEAM_MEMBERS } from "@/lib/constants/team-data";

export const metadata: Metadata = {
  title: "About WEBINTAX — Simplifying Taxes, Maximizing Savings | Chartered Accountancy & Tax Practice",
  description:
    "Learn about WEBINTAX's mission, ethics code, leadership team, and our commitment to providing accessible, high-precision corporate legal and tax consultancy in India.",
};

export default function AboutPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "About Us" }]} />

        {/* Hero Banner */}
        <div className="py-12 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Our Purpose & Ethos
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight leading-tight">
            Bridging Professional CA Practice with Digital Precision
          </h1>
          <p className="text-base sm:text-lg text-charcoal-600 leading-relaxed">
            WEBINTAX was founded on a simple conviction: Indian entrepreneurs and taxpayers deserve senior-level chartered accountancy guidance without offline delays, confusing fee markups, or impersonal bot responses.
          </p>
        </div>

        {/* Mission & Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-navy-950">Our Mission</h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              To simplify statutory compliance and maximize legitimate tax savings for every Indian business—from early-stage tech founders to established mid-market enterprises—through proactive advisory, zero-defect filings, and transparent pricing.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-brand-red-600 text-white flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-navy-950">Our Vision</h2>
            <p className="text-sm text-charcoal-700 leading-relaxed">
              To become India&apos;s premier digital platform for financial governance, setting the benchmark for ethical practice, bank-grade document security, and attorney-level diligence in every regulatory engagement.
            </p>
          </div>
        </div>

        {/* Core Principles */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 mb-16 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <Badge variant="navy" size="sm">
              Non-Negotiable Commitments
            </Badge>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">
              The WEBINTAX Practice Standard
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-600">
              How our certified Chartered Accountants and CS partners deliver value every day:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <Scale className="w-5 h-5 text-brand-red-600 shrink-0" />
                <span>Regulatory Integrity</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                We strictly adhere to the professional codes of conduct established by the Institute of Chartered Accountants of India (ICAI) and ICSI. Zero shortcuts, zero unverified filings.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <Lock className="w-5 h-5 text-brand-green-600 shrink-0" />
                <span>256-Bit Vault Privacy</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Your PAN, balance sheets, and bank statements are stored in encrypted cloud vaults with short-lived tokens. We never sell, share, or market client financial records.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-navy-900 shrink-0" />
                <span>No Hidden Fees Guarantee</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Every quote separates our professional advisory fee from government statutory fees and stamp duty. No surprise invoice line items, ever.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <Users className="w-5 h-5 text-brand-red-600 shrink-0" />
                <span>In-House Practitioners</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                We do not outsource your confidential accounts to third-party data entry contractors. Qualified CAs review every computation before submission.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <Award className="w-5 h-5 text-brand-green-600 shrink-0" />
                <span>Proactive Deadline Shield</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Our practice management engine tracks Advance Tax, GST, and MCA due dates weeks in advance, preventing late fees and director disqualifications.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-navy-950 font-bold text-base">
                <Building2 className="w-5 h-5 text-navy-900 shrink-0" />
                <span>Pan-India Jurisdiction</span>
              </div>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                With centralized MCA V3, GSTN, and Income Tax portal integrations, we manage corporate filings across all 28 Indian States and 8 Union Territories.
              </p>
            </div>
          </div>
        </div>

        {/* Leadership Preview */}
        <div className="mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <Badge variant="navy" size="sm">
                Senior Leadership
              </Badge>
              <h3 className="text-2xl font-bold text-navy-950 mt-1">
                Meet the Practice Partners
              </h3>
            </div>
            <Link href="/team" className="text-xs font-bold text-brand-red-600 hover:text-brand-red-700 flex items-center gap-1">
              View All Partners & Credentials <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3"
              >
                <div className="w-14 h-14 rounded-xl bg-navy-900 text-white font-black text-lg flex items-center justify-center">
                  {member.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-navy-950">{member.name}</h4>
                  <p className="text-[11px] text-brand-red-600 font-semibold">{member.designation}</p>
                </div>
                <p className="text-xs text-charcoal-600 line-clamp-2">
                  {member.bio}
                </p>
                <Link
                  href={`/team/${member.slug}`}
                  className="text-xs font-bold text-navy-900 hover:text-brand-red-600 inline-block pt-1"
                >
                  View Profile &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Advisory Banner */}
        <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-r from-navy-950 to-navy-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-16 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-2xl font-bold">Have Questions About Your Business Compliance?</h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Schedule a 1-on-1 advisory session with a practicing Chartered Accountant today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/book-consultation">
              <Button variant="primary-red" size="lg" className="font-bold shadow-md">
                Book Consultation
              </Button>
            </Link>
            <a
              href="https://wa.me/919087632001?text=Hello%20WEBINTAX"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors"
            >
              WhatsApp Desk
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
