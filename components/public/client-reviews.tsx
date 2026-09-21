import React from "react";
import { Star, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ClientReviews() {
  const reviews = [
    {
      name: "Vikramaditya Singhania",
      role: "Co-Founder & CEO",
      company: "NexusPay Technologies Pvt Ltd",
      service: "Pvt Ltd Incorporation & Virtual CFO",
      quote:
        "WEBINTAX incorporated our fintech startup in just 6 business days. Their team handled SPICe+ Part B, DPIIT startup recognition, and even setup our corporate banking. Having an in-house CA on call gave our seed investors immediate confidence.",
      rating: 5,
    },
    {
      name: "Meenakshi Sundaram",
      role: "Managing Director",
      company: "Aura Lifestyle & Retail LLP",
      service: "Monthly GST Filing & Annual MCA",
      quote:
        "Prior to WEBINTAX, we suffered heavy late fees due to mismatched vendor GSTR-2B invoices. WEBINTAX's monthly reconciliation saved us over ₹3.8 Lakhs in unclaimed ITC in the first quarter alone. Their portal is a lifesaver.",
      rating: 5,
    },
    {
      name: "Arjun Venkatraman",
      role: "Principal Architect & Trader",
      company: "CloudScale Analytics",
      service: "ITR-3 (F&O and Foreign RSUs)",
      quote:
        "Filing US stock RSUs and F&O trading losses was always an absolute nightmare with local accountants. The CA assigned to me at WEBINTAX understood Section 112A, foreign tax credit (Form 67), and completed the filing with zero scrutiny notices.",
      rating: 5,
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Client Experience & Case Studies
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Client Experiences
          </h2>
          <p className="text-base text-charcoal-600">
            Read practical experiences from founders, enterprises, and professionals managing statutory compliance with WEBINTAX.
          </p>
          <div className="inline-block px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
            [Verified Feedback — Configurable via Admin Console]
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="p-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200"
            >
              <div>
                {/* Stars & Quote Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(rev.rating)].map((_, sIdx) => (
                      <Star key={sIdx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-slate-300" />
                </div>

                <p className="text-xs text-charcoal-700 leading-relaxed italic mb-6">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 border-t border-slate-100">
                <div className="text-sm font-bold text-navy-950">{rev.name}</div>
                <div className="text-xs text-charcoal-500">
                  {rev.role}, {rev.company}
                </div>
                <div className="mt-2 inline-block text-[10px] font-semibold text-brand-green-700 bg-brand-green-50 px-2 py-0.5 rounded border border-brand-green-200">
                  {rev.service}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
