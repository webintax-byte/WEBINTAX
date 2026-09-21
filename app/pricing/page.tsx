import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRICING_DATA } from "@/lib/constants/pricing-data";
import { formatINR } from "@/lib/utils";
import { Check, ShieldCheck, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Transparent Pricing & Fee Schedule — WEBINTAX | Zero Hidden Fees",
  description:
    "Comprehensive, transparent fee matrix for business incorporation, GST filings, Income Tax returns, MCA compliance, and trademarks in India.",
};

export default function PricingPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Pricing" }]} />

        {/* Page Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            100% Transparent Fee Matrix
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Transparent Pricing. Zero Hidden Charges.
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            We clearly separate our fixed professional Chartered Accountant advisory charges from statutory government stamp duty, MCA challans, and GST portal fees.
          </p>
        </div>

        {/* Pricing Transparency Explainer Banner */}
        <div className="p-6 rounded-2xl bg-navy-50 border border-navy-200/80 mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-brand-green-600 shrink-0 mt-0.5" />
            <div className="text-xs text-charcoal-700 leading-relaxed">
              <strong>How our billing works:</strong> You pay the published professional fee to WEBINTAX. Actual government portal fees (such as MCA name approval, RoC incorporation stamp duty, or IP India trademark statutory fees) are paid against official government receipt challans with zero markup.
            </div>
          </div>
          <Link href="/book-consultation" className="shrink-0">
            <Button variant="outline-navy" size="sm">
              Get Custom Quotation
            </Button>
          </Link>
        </div>

        {/* Pricing Categories */}
        <div className="space-y-16 pb-16">
          {PRICING_DATA.map((cat) => (
            <div key={cat.categorySlug} id={cat.categorySlug} className="space-y-6 scroll-mt-28">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-2xl font-black text-navy-950">
                  {cat.categoryName}
                </h2>
                <p className="text-xs text-charcoal-600 mt-1">
                  {cat.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cat.packages.map((pkg, pIdx) => (
                  <div
                    key={pIdx}
                    className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-200 ${
                      pkg.isPopular
                        ? "bg-white border-navy-900 shadow-md ring-1 ring-navy-900/10"
                        : "bg-white border-slate-200/90 shadow-sm hover:shadow-md"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                          Package
                        </span>
                        {pkg.isPopular && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-red-50 text-brand-red-600 border border-brand-red-200">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-navy-950 min-h-[44px]">
                        {pkg.serviceName}
                      </h3>

                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-navy-950">
                            {formatINR(pkg.professionalFee)}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">
                            professional fee
                          </span>
                        </div>
                        <span className="text-[11px] text-brand-red-600 block mt-1">
                          Govt Fee: {pkg.govtFeeEstimate}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Turnaround: <strong>{pkg.turnaround}</strong></span>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-charcoal-700 uppercase block">
                          Included Deliverables:
                        </span>
                        {pkg.deliverables.map((del, dIdx) => (
                          <div key={dIdx} className="flex items-start gap-1.5 text-xs text-charcoal-600">
                            <Check className="w-3.5 h-3.5 text-brand-green-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{del}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100 space-y-2">
                      <Link href={`/book-consultation?service=${pkg.slug}`}>
                        <Button
                          variant={pkg.isPopular ? "primary-red" : "outline-navy"}
                          size="sm"
                          className="w-full font-bold"
                        >
                          Book Service
                        </Button>
                      </Link>
                      <Link
                        href={`/services/${pkg.slug}`}
                        className="block text-center text-[11px] font-semibold text-navy-900 hover:text-brand-red-600"
                      >
                        Read Full Blueprint &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Custom Retainers CTA */}
        <div className="p-8 rounded-3xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-16 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-2xl font-bold">Have High-Volume or Multi-Entity Requirements?</h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              We offer bespoke enterprise retainers for venture-funded companies, group holding structures, and multi-state GST registrations.
            </p>
          </div>
          <Link href="/book-consultation">
            <Button variant="primary-red" size="lg" className="font-bold shrink-0">
              Schedule Enterprise Review
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
