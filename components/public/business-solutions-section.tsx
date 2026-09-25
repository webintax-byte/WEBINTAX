"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Building, Rocket, TrendingUp, Landmark } from "lucide-react";
import { BUSINESS_SOLUTIONS } from "@/lib/constants/business-solutions-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, React.ReactNode> = {
  startups: <Rocket className="w-6 h-6 text-brand-red-600" />,
  smes: <Building className="w-6 h-6 text-navy-900" />,
  hnis: <TrendingUp className="w-6 h-6 text-brand-green-600" />,
  enterprise: <Landmark className="w-6 h-6 text-navy-900" />,
};

export function BusinessSolutionsSection() {
  return (
    <section id="business-solutions" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Tailored Engagement Models
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Integrated Business Solutions
          </h2>
          <p className="text-base text-charcoal-600">
            From Day-1 founder incorporation to fractional CFO retainers for mid-market enterprises, we structure packages around your corporate milestone.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {BUSINESS_SOLUTIONS.map((solution) => (
            <div
              key={solution.id}
              className="p-7 sm:p-8 rounded-2xl bg-slate-50/70 border border-slate-200/90 hover:bg-white hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    {iconMap[solution.slug] || <Sparkles className="w-6 h-6 text-navy-900" />}
                  </div>
                  {solution.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-red-50 text-brand-red-600 border border-brand-red-200 uppercase tracking-wider">
                      {solution.badge}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-navy-950 tracking-tight">
                    {solution.title}
                  </h3>
                  <p className="text-xs font-semibold text-brand-red-600 mt-0.5">
                    {solution.subtitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                  {solution.overview}
                </p>

                {/* Key Deliverables */}
                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                  <span className="text-[11px] font-bold text-navy-950 uppercase tracking-wider block">
                    Core Inclusions:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {solution.deliverables.slice(0, 4).map((d, dIdx) => (
                      <div key={dIdx} className="flex items-start gap-2 text-xs text-charcoal-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-green-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase block">Starting Fee</span>
                  <span className="text-sm font-bold text-navy-950">{solution.pricingStartingFrom}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/business-solutions#${solution.slug}`}>
                    <Button variant="outline-navy" size="sm">
                      View Details
                    </Button>
                  </Link>
                  <Link href={`/book-consultation?solution=${solution.slug}`}>
                    <Button variant="primary-red" size="sm" className="font-bold gap-1 shadow-xs">
                      Consult Expert
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Callout */}
        <div className="mt-12 p-6 rounded-2xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-brand-green-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">Need a Customized Practice Retainer?</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                We craft bespoke corporate engagement plans tailored to your specific group companies, turnover, and filing volume.
              </p>
            </div>
          </div>
          <Link href="/book-consultation">
            <Button variant="primary-red" size="md" className="font-bold shrink-0 shadow-md">
              Request Custom Quote
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
