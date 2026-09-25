"use client";

import React, { useEffect, useState } from "react";
import { Star, Quote, MessageSquareQuote } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Testimonial {
  id: string;
  client_name: string;
  client_designation?: string;
  company_name?: string;
  service_availed?: string;
  quote: string;
  rating: number;
}

export function ClientReviews() {
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [_loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTestimonials() {
      try {
        const res = await fetch("/api/admin/content/testimonials");
        if (res.ok) {
          const data = await res.json();
          if (data.testimonials && Array.isArray(data.testimonials)) {
            setReviews(data.testimonials);
          }
        }
      } catch (err) {
        console.error("Error loading testimonials:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTestimonials();
  }, []);

  return (
    <section className="py-16 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <Badge variant="navy" size="md">
            Client Experience &amp; Engagements
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Client Experiences
          </h2>
          <p className="text-base text-charcoal-600">
            Verified feedback from enterprises, startups, and professionals supported by WEBINTAX.
          </p>
        </div>

        {/* Reviews Grid or Clean Empty State */}
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(rev.rating || 5)].map((_, sIdx) => (
                        <Star key={sIdx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-6 h-6 text-slate-300" />
                  </div>

                  <p className="text-xs text-charcoal-700 leading-relaxed italic mb-6">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="text-sm font-bold text-navy-950">{rev.client_name}</div>
                  {(rev.client_designation || rev.company_name) && (
                    <div className="text-xs text-charcoal-500">
                      {[rev.client_designation, rev.company_name].filter(Boolean).join(", ")}
                    </div>
                  )}
                  {rev.service_availed && (
                    <div className="mt-2 inline-block text-[10px] font-semibold text-brand-green-700 bg-brand-green-50 px-2 py-0.5 rounded border border-brand-green-200">
                      {rev.service_availed}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-xl mx-auto p-8 rounded-2xl bg-white border border-slate-200/90 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-navy-950">Client Feedback Published Following Mandate Sign-Off</h3>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              In accordance with client confidentiality mandates, testimonials are published strictly following explicit corporate authorization. Verified feedback can be added and managed via the Admin Console.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
