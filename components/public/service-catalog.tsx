"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Receipt,
  Briefcase,
  ShieldCheck,
  TrendingUp,
  Award,
  Clock,
  Check,
  ArrowRight,
  Search,
} from "lucide-react";
import { ALL_SERVICES, SERVICE_CATEGORIES } from "@/lib/constants/services-data";
import { ServiceItem } from "@/types/services";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

// Map icon names
const iconComponents: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-5 h-5 text-navy-900" />,
  Scale: <Building2 className="w-5 h-5 text-navy-900" />,
  UserCheck: <Building2 className="w-5 h-5 text-navy-900" />,
  Receipt: <Receipt className="w-5 h-5 text-navy-900" />,
  FileCheck2: <Receipt className="w-5 h-5 text-navy-900" />,
  FileSpreadsheet: <Receipt className="w-5 h-5 text-navy-900" />,
  FileSearch: <Receipt className="w-5 h-5 text-navy-900" />,
  Briefcase: <Briefcase className="w-5 h-5 text-navy-900" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5 text-navy-900" />,
  TrendingUp: <TrendingUp className="w-5 h-5 text-navy-900" />,
  Coins: <TrendingUp className="w-5 h-5 text-navy-900" />,
  Award: <Award className="w-5 h-5 text-navy-900" />,
  UtensilsCrossed: <Award className="w-5 h-5 text-navy-900" />,
};

export function ServiceCatalog() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredServices = ALL_SERVICES.filter((service) => {
    const matchesCategory = activeCategory === "all" || service.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.tagline?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section id="services-catalog" className="py-16 lg:py-24 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="navy" size="md">
            Comprehensive Advisory Suite
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            50+ Specialized Tax, Legal & Business Services
          </h2>
          <p className="text-base text-charcoal-600">
            From initial business registration to annual statutory audits, WEBINTAX provides seamless compliance powered by professional tax consultants and business compliance specialists.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {SERVICE_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "bg-navy-950 text-white shadow-sm"
                      : "bg-white text-charcoal-700 hover:bg-slate-100 hover:text-navy-900 border border-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search services (e.g. GST, ITR, TM)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3.5 py-2 text-xs text-charcoal-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-700/20 focus:border-navy-700 transition-colors"
            />
          </div>
        </div>

        {/* Services Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service: ServiceItem) => {
            return (
              <Card
                key={service.id}
                hoverEffect
                className="flex flex-col justify-between border-slate-200/90 hover:border-navy-300"
              >
                <div>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-navy-50 border border-navy-100 flex items-center justify-center">
                        {iconComponents[service.iconName] || <Building2 className="w-5 h-5 text-navy-900" />}
                      </div>
                      {service.badge && (
                        <Badge
                          variant={service.badge === "Mandatory" ? "danger" : "success"}
                          size="sm"
                        >
                          {service.badge}
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-navy-950 hover:text-brand-red-600 transition-colors leading-snug">
                      <Link href={`/services#${service.id}`}>
                        {service.title}
                      </Link>
                    </h3>

                    {service.tagline && (
                      <p className="text-xs font-semibold text-brand-red-700 mt-1">
                        {service.tagline}
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-xs text-charcoal-600 leading-relaxed line-clamp-2">
                      {service.shortDescription}
                    </p>

                    {/* Key Deliverables Highlights */}
                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-charcoal-700 uppercase tracking-wider block">
                        Included in Package:
                      </span>
                      {service.benefits.slice(0, 3).map((benefit, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2 text-xs text-charcoal-700">
                          <Check className="w-3.5 h-3.5 text-brand-green-600 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{benefit}</span>
                        </div>
                      ))}
                    </div>

                    {/* Turnaround Time */}
                    <div className="flex items-center gap-1.5 text-xs text-charcoal-500 pt-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Turnaround: <strong>{service.turnaroundTime}</strong></span>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-3 border-t border-slate-100 bg-slate-50/50 justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Starting At</span>
                    <span className="text-lg font-black text-navy-950">
                      {formatINR(service.startingPrice)}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-1">+ Govt Fees</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-xs font-bold text-navy-900 hover:text-brand-red-600 transition-colors px-2 py-1"
                    >
                      Details
                    </Link>
                    <Link href={`/book-consultation?service=${service.id}`}>
                      <Button variant="primary-red" size="sm" className="gap-1 shadow-xs hover:shadow-md font-bold">
                        <span>Get Started</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* View All Services Footer */}
        <div className="mt-12 text-center">
          <Link href="/services">
            <Button variant="outline-navy" size="lg" className="gap-2">
              <span>View Detailed Service Blueprints & Pricing</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
