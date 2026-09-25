"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FAQ_DATA, FAQItem } from "@/lib/constants/faqs";
import { AccordionItem } from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, PhoneCall, MessageSquare } from "lucide-react";

export default function FAQPage() {
  const [openId, setOpenId] = useState<string | null>("faq_1");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = [
    { id: "all", label: "All Questions" },
    { id: "tax_gst", label: "Income Tax & GST" },
    { id: "business_setup", label: "Company Incorporation" },
    { id: "documents_security", label: "Security & Client Vault" },
  ];

  const filteredFaqs = FAQ_DATA.filter((faq) => {
    const matchesTab = activeTab === "all" || faq.category === activeTab;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Frequently Asked Questions" }]} />

        {/* Page Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Knowledge Center
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Find immediate answers on Indian tax laws, company registration steps, GST filing rules, and our professional practice standards.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search questions (e.g., GST notice, SPICe+, New Tax Regime, 43B(h))..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-sm text-charcoal-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20 shadow-xs"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-6">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === cat.id
                  ? "bg-navy-950 text-white shadow-xs"
                  : "bg-white text-charcoal-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion List */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm space-y-2 mb-12">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq: FAQItem) => (
              <AccordionItem
                key={faq.id}
                id={faq.id}
                title={faq.question}
                content={<p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">{faq.answer}</p>}
                isOpen={openId === faq.id}
                onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
              />
            ))
          ) : (
            <div className="text-center py-12 text-slate-500 text-sm">
              No questions found matching &ldquo;{searchQuery}&rdquo;. Try another search keyword or consult our advisory team directly.
            </div>
          )}
        </div>

        {/* Bottom Help Banner */}
        <div className="p-8 rounded-2xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-16 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-navy-800 text-brand-green-400 flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Couldn&apos;t find what you were looking for?</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Our tax and business consultants are ready to answer your specific tax or business inquiry.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/book-consultation">
              <Button variant="primary-red" size="md" className="font-bold shadow-md">
                <PhoneCall className="w-4 h-4 mr-2" />
                Ask a Consultant
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
