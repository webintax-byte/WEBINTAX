"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { crmService } from "@/services/crm.service";

const serviceOptions = [
  { value: "private_limited", label: "Private Limited Company Incorporation (₹6,999)" },
  { value: "gst_registration", label: "GST Registration & Filing (₹1,499)" },
  { value: "itr_filing", label: "Income Tax Return (ITR) Filing (₹999)" },
  { value: "llp_registration", label: "LLP Registration (₹5,499)" },
  { value: "trademark", label: "Trademark ™ Registration (₹2,499)" },
  { value: "virtual_cfo", label: "Virtual CFO & Accounting (₹19,999/mo)" },
  { value: "mca_annual", label: "MCA Annual Compliance (₹7,999)" },
  { value: "udyam_msme", label: "Udyam MSME Certificate (₹999)" },
];

export function HeroSection() {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    serviceCategory: "private_limited",
    city: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await crmService.captureLead({
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        serviceCategory: formData.serviceCategory,
        city: formData.city,
      });
      if (res.success) {
        setSubmitSuccess(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/50 py-12 lg:py-20 border-b border-slate-200/70">
      {/* Background Subtle Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(#0B1E3F 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-50 border border-navy-200/80 shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-brand-green-500 animate-ping" />
              <span className="text-xs font-bold text-navy-900 tracking-wide uppercase">
                India&apos;s Premier CA & CS Advisory Platform
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight leading-[1.15]">
              SIMPLIFYING TAXES, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-navy-900 via-navy-800 to-brand-red-600">
                MAXIMIZING SAVINGS
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-charcoal-700 font-normal leading-relaxed max-w-2xl">
              Professional taxation, GST, accounting, compliance and business consultancy solutions for individuals and businesses.
            </p>

            {/* Key Differentiators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2.5 text-sm text-charcoal-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0" />
                <span>100% Online, Paperless & Direct Filing</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-charcoal-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0" />
                <span>In-House Chartered Accountants & CS Team</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-charcoal-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0" />
                <span>Transparent Fixed Pricing — Zero Hidden Charges</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-charcoal-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0" />
                <span>Bank-Grade 256-Bit Encrypted Vault</span>
              </div>
            </div>

            {/* Action Buttons: 3 explicit buttons requested */}
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <Link href="/book-consultation">
                <Button variant="primary-red" size="lg" className="shadow-md hover:shadow-xl font-bold">
                  <span>Get Free Consultation</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline-navy" size="lg" className="font-semibold">
                  <span>Explore Services</span>
                </Button>
              </Link>
              <a
                href="https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20would%20like%20to%20consult%20regarding%20tax%20and%20compliance%20services."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span>WhatsApp Us</span>
              </a>
            </div>

            {/* Authentic Trust Strip (Zero Fabricated Metrics) */}
            <div className="pt-4 flex flex-wrap items-center gap-6 border-t border-slate-200/80">
              <div className="flex items-center gap-2.5 text-xs text-charcoal-700">
                <div className="w-8 h-8 rounded-lg bg-navy-100 flex items-center justify-center text-navy-900 font-bold shrink-0">
                  <ShieldCheck className="w-4 h-4 text-navy-900" />
                </div>
                <div>
                  <span className="font-bold text-navy-950 block">ICAI & ICSI Enrolled</span>
                  <span className="text-slate-500">Qualified Practice Professionals</span>
                </div>
              </div>

              <div className="hidden sm:block h-8 w-px bg-slate-200" />

              <div className="flex items-center gap-2.5 text-xs text-charcoal-700">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <span className="font-bold text-navy-950 block">Pan-India Support</span>
                  <span className="text-slate-500">All 28 States & 8 UTs Covered</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Instant Consultation Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden">
              {/* Card Header */}
              <div className="bg-navy-950 p-5 sm:p-6 text-white relative">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-red-600/90 text-white text-[11px] font-bold tracking-wider uppercase">
                    <Sparkles className="w-3 h-3" />
                    Free CA Consultation
                  </div>
                  <span className="text-xs text-brand-green-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-green-400 animate-ping" />
                    Advisory Desk Online
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mt-2">
                  Get Instant Quote & Callback
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Connect with a dedicated CA / CS in less than 15 minutes.
                </p>
              </div>

              {/* Card Form */}
              <div className="p-6">
                {submitSuccess ? (
                  <div className="text-center py-8 space-y-3">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-brand-green-700 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-bold text-navy-950">Inquiry Received!</h4>
                    <p className="text-sm text-charcoal-600 max-w-xs mx-auto">
                      Our Senior Tax Specialist will call you at <strong>{formData.phone}</strong> shortly with your customized proposal.
                    </p>
                    <Button
                      variant="outline-navy"
                      size="sm"
                      onClick={() => setSubmitSuccess(false)}
                      className="mt-2"
                    >
                      Submit Another Query
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <Input
                      label="Full Name *"
                      placeholder="e.g. Rahul Sharma"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        label="Mobile Number *"
                        type="tel"
                        placeholder="10-digit mobile"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                      <Input
                        label="Work Email *"
                        type="email"
                        placeholder="you@company.com"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    <Select
                      label="Service Required *"
                      options={serviceOptions}
                      value={formData.serviceCategory}
                      onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                    />

                    <Input
                      label="City / State *"
                      placeholder="e.g. Mumbai, Bengaluru, Delhi NCR"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />

                    <Button
                      type="submit"
                      variant="primary-red"
                      size="lg"
                      className="w-full mt-2 font-bold shadow-md hover:shadow-lg"
                      isLoading={isSubmitting}
                    >
                      <PhoneCall className="w-4 h-4 mr-2" />
                      Get Free Expert Callback
                    </Button>

                    <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-green-600 shrink-0" />
                      <span>100% Confidential. Zero spam. Unsubscribe anytime.</span>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
