import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BUSINESS_SOLUTIONS } from "@/lib/constants/business-solutions-data";
import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Rocket,
  Building,
  TrendingUp,
  Landmark,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Business Solutions & Enterprise Retainers — WEBINTAX",
  description:
    "Integrated compliance, tax optimization, and Virtual CFO packages for early-stage startups, growing SMEs, HNIs, and corporate enterprises.",
};

const iconMap: Record<string, React.ReactNode> = {
  startups: <Rocket className="w-8 h-8 text-brand-red-600" />,
  smes: <Building className="w-8 h-8 text-navy-900" />,
  hnis: <TrendingUp className="w-8 h-8 text-brand-green-600" />,
  enterprise: <Landmark className="w-8 h-8 text-navy-900" />,
};

export default function BusinessSolutionsPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Business Solutions" }]} />

        {/* Page Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Custom Corporate Frameworks
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Compliance & Financial Solutions Tailored to Your Growth Stage
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Eliminate compliance friction. We bundle corporate secretarial, monthly tax reconciliations, and strategic financial advisory into high-impact packages.
          </p>
        </div>

        {/* Solutions List */}
        <div className="space-y-12 pb-16">
          {BUSINESS_SOLUTIONS.map((solution, idx) => (
            <div
              key={solution.id}
              id={solution.slug}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 scroll-mt-28"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 shadow-2xs">
                      {iconMap[solution.slug] || <Sparkles className="w-8 h-8" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Solution {idx + 1}
                        </span>
                        {solution.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200">
                            {solution.badge}
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                        {solution.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-brand-red-600">
                    {solution.subtitle}
                  </p>

                  <p className="text-sm text-charcoal-700 leading-relaxed">
                    {solution.overview}
                  </p>

                  {/* Target Audience */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-charcoal-700">
                    <strong>Target Audience:</strong> {solution.targetAudience}
                  </div>

                  {/* Key Challenges Addressed */}
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                      Critical Challenges Solved:
                    </h4>
                    <div className="space-y-2">
                      {solution.keyChallengesAddressed.map((ch, cIdx) => (
                        <div key={cIdx} className="flex items-start gap-2.5 text-xs text-charcoal-700">
                          <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0 mt-0.5" />
                          <span>{ch}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Deliverables */}
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                      Package Deliverables & Inclusions:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {solution.deliverables.map((del, dIdx) => (
                        <div key={dIdx} className="flex items-start gap-2 text-xs text-charcoal-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200/70">
                          <CheckCircle2 className="w-3.5 h-3.5 text-navy-900 shrink-0 mt-0.5" />
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Action Box */}
                <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-6">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Engagement Model
                    </span>
                    <span className="text-xl font-black text-navy-950 block mt-1">
                      Custom Advisory Retainer
                    </span>
                    <span className="text-xs text-slate-500">
                      Tailored scope and monthly/annual compliance support based on your entity size.
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <span className="text-xs font-bold text-navy-950 uppercase block">
                      Ideal For:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {solution.idealFor.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white border border-slate-200 text-charcoal-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <Link href={`/book-consultation?solution=${solution.slug}`} className="block">
                      <Button variant="primary-red" size="lg" className="w-full font-bold shadow-md">
                        <span>Consult Lead Consultant</span>
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                    <a
                      href={`https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20am%20interested%20in%20the%20${encodeURIComponent(
                        solution.title
                      )}%20package.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                    >
                      <span>Discuss on WhatsApp</span>
                    </a>
                  </div>

                  <div className="pt-2 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-green-600" />
                    <span>Dedicated Partner Assignment</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
