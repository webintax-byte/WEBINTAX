"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FAQ_DATA, FAQItem } from "@/lib/constants/faqs";
import { AccordionItem } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, PhoneCall } from "lucide-react";

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>("faq_1");
  const [activeTab, setActiveTab] = useState<string>("all");

  const categories = [
    { id: "all", label: "All Questions" },
    { id: "tax_gst", label: "Income Tax & GST" },
    { id: "business_setup", label: "Company Incorporation" },
    { id: "documents_security", label: "Security & Client Vault" },
  ];

  const filteredFaqs = FAQ_DATA.filter((faq) => {
    if (activeTab === "all") return true;
    return faq.category === activeTab;
  });

  return (
    <section id="faqs" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <Badge variant="navy" size="md">
            Got Questions? We Have Answers
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-base text-charcoal-600">
            Clear, transparent answers on compliance rules, verification procedures, filing timelines, and data security.
          </p>
        </div>

        {/* Categories */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-6">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === cat.id
                  ? "bg-navy-900 text-white shadow-xs"
                  : "bg-slate-100 text-charcoal-700 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion Container */}
        <div className="mt-4 bg-slate-50/50 rounded-2xl border border-slate-200/90 p-6 sm:p-8">
          {filteredFaqs.map((faq: FAQItem) => (
            <AccordionItem
              key={faq.id}
              id={faq.id}
              title={faq.question}
              content={<p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">{faq.answer}</p>}
              isOpen={openId === faq.id}
              onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
            />
          ))}
        </div>

        {/* Help Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-navy-50 border border-navy-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-white flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-navy-950">Have a specific or complex query?</h4>
              <p className="text-xs text-charcoal-600">
                Our Tax Consultants are available for one-on-one advisory sessions.
              </p>
            </div>
          </div>

          <Link href="/contact">
            <Button variant="primary-red" size="md" className="shrink-0">
              <PhoneCall className="w-4 h-4 mr-2" />
              Speak to a Senior Consultant
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
