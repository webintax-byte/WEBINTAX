"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Code,
  HeartPulse,
  Factory,
  Building,
  Utensils,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { INDUSTRIES_DATA } from "@/lib/constants/industries-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, React.ReactNode> = {
  ShoppingBag: <ShoppingBag className="w-5 h-5 text-brand-red-600" />,
  Code: <Code className="w-5 h-5 text-navy-900" />,
  HeartPulse: <HeartPulse className="w-5 h-5 text-brand-red-600" />,
  Factory: <Factory className="w-5 h-5 text-navy-900" />,
  Building: <Building className="w-5 h-5 text-brand-green-600" />,
  Utensils: <Utensils className="w-5 h-5 text-navy-900" />,
};

export function IndustriesSection() {
  const [selectedIndustry, setSelectedIndustry] = useState<string>(INDUSTRIES_DATA[0].id);

  const active = INDUSTRIES_DATA.find((item) => item.id === selectedIndustry) || INDUSTRIES_DATA[0];

  return (
    <section id="industries" className="py-16 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Sector-Specific Compliance
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Tailored for Your Industry
          </h2>
          <p className="text-base text-charcoal-600">
            Tax laws and regulatory scrutiny vary across sectors. Our tax consultants and corporate advisory partners possess deep sector-specific compliance mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Industry Selector Tabs (Left Column) */}
          <div className="lg:col-span-5 space-y-2">
            {INDUSTRIES_DATA.map((ind) => {
              const isSelected = ind.id === selectedIndustry;
              return (
                <button
                  key={ind.id}
                  onClick={() => setSelectedIndustry(ind.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-navy-950 text-white border-navy-900 shadow-md translate-x-1"
                      : "bg-white text-charcoal-800 border-slate-200/90 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        isSelected ? "bg-navy-800 text-white" : "bg-slate-100"
                      }`}
                    >
                      {iconMap[ind.icon] || <Building className="w-5 h-5" />}
                    </div>
                    <div>
                      <span className={`text-sm font-bold block ${isSelected ? "text-white" : "text-navy-950"}`}>
                        {ind.name}
                      </span>
                      <span className={`text-[11px] block mt-0.5 line-clamp-1 ${isSelected ? "text-slate-300" : "text-charcoal-500"}`}>
                        {ind.tagline}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? "text-brand-red-400 translate-x-1" : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Industry Detail Card (Right Column) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-brand-red-600 uppercase tracking-wider">
                  Industry Focus
                </span>
                <h3 className="text-2xl font-black text-navy-950 mt-0.5">
                  {active.name}
                </h3>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                {iconMap[active.icon]}
              </div>
            </div>

            <p className="text-sm text-charcoal-700 leading-relaxed">
              {active.description}
            </p>

            {/* Critical Compliance Mandates */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                Sector-Specific Regulatory Challenges:
              </h4>
              <div className="space-y-2.5">
                {active.keyCompliances.map((comp, cIdx) => (
                  <div key={cIdx} className="flex items-start gap-2.5 text-xs text-charcoal-700 bg-slate-50/70 p-3 rounded-lg border border-slate-200/70">
                    <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0 mt-0.5" />
                    <span>{comp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Service Suite */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <span className="text-xs font-bold text-navy-950 uppercase tracking-wider block">
                Recommended Practice Mandates:
              </span>
              <div className="flex flex-wrap gap-2">
                {active.recommendedServices.map((svc, sIdx) => (
                  <span
                    key={sIdx}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-navy-50 text-navy-900 border border-navy-200/80"
                  >
                    {svc}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-charcoal-500">
                Speak directly with our {active.name} practice lead.
              </span>
              <Link href={`/book-consultation?industry=${active.id}`}>
                <Button variant="primary-red" size="md" className="font-bold gap-2 shadow-md">
                  <span>Schedule Sector Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
