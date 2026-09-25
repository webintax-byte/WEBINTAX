"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { crmService } from "@/services/crm.service";

const serviceCategories = [
  { value: "business_incorporation", label: "Company Incorporation (Pvt Ltd / LLP / OPC)" },
  { value: "tax_and_gst", label: "GST Registration & Monthly Filings" },
  { value: "itr_filing", label: "Income Tax Returns & Capital Gains" },
  { value: "trademark", label: "Trademark ™ Registration" },
  { value: "mca_compliance", label: "MCA Annual RoC Compliance" },
  { value: "virtual_cfo", label: "Virtual CFO & Accounting" },
];

export function HomeContactSection() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    serviceCategory: "business_incorporation",
    city: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await crmService.captureLead({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        serviceCategory: formData.serviceCategory,
        city: formData.city,
        message: formData.message,
      });
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact-section" className="py-16 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Direct Tax Advisory
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Get in Touch with Our Practice Desk
          </h2>
          <p className="text-base text-charcoal-600">
            Have a specific regulatory notice, incorporation query, or tax audit requirement? Our Tax Consultants respond within 15 minutes during business hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details (Left Column) */}
          <div className="lg:col-span-5 bg-navy-950 text-white rounded-2xl p-6 sm:p-8 space-y-6">
            <h3 className="text-xl font-bold tracking-tight">
              Advisory Office & Helpline
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Connect directly with our centralized statutory advisory desk and partner network.
            </p>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-brand-green-400 shrink-0 mt-1" />
                <div>
                  <span className="font-bold block text-white">Central Advisory Helpline</span>
                  <div className="flex flex-wrap items-center gap-x-2 text-slate-300">
                    <a href="tel:+919087632001" className="hover:text-white transition-colors">+91 9087 632001 (Primary)</a>
                    <span className="text-slate-500">•</span>
                    <a href="tel:+919345632001" className="hover:text-white transition-colors">+91 9345 632001 (Secondary)</a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-red-400 shrink-0 mt-1" />
                <div>
                  <span className="font-bold block text-white">Official Emails</span>
                  <div className="flex flex-col gap-0.5">
                    <a href="mailto:info@webintax.com" className="text-slate-300 hover:text-white transition-colors">info@webintax.com</a>
                    <a href="mailto:Audit@webintax.com" className="text-slate-300 hover:text-white transition-colors">Audit@webintax.com</a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-brand-green-400 shrink-0 mt-1" />
                <div>
                  <span className="font-bold block text-white">Operating Hours</span>
                  <span className="text-slate-300">Monday – Saturday: 9:00 AM – 7:30 PM IST</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-green-400 shrink-0 mt-1" />
                <div>
                  <span className="font-bold block text-white">Head Office</span>
                  <a
                    href="https://maps.app.goo.gl/Ku1Qsjr813fKkTJ98"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-white transition-colors block"
                  >
                    #31 & #33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu
                  </a>
                  <a
                    href="https://maps.app.goo.gl/Ku1Qsjr813fKkTJ98"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-green-400 hover:text-brand-green-300 mt-1"
                  >
                    <span>Get Directions on Google Maps &rarr;</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-navy-800 text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-green-400 shrink-0" />
              <span>All consultations are confidential and covered by NDA.</span>
            </div>
          </div>

          {/* Form (Right Column) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8">
            {isSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-brand-green-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-navy-950">Inquiry Received!</h3>
                <p className="text-sm text-charcoal-600 max-w-md mx-auto">
                  Thank you for reaching out. A Senior Tax Consultant will call you at <strong>{formData.phone}</strong> shortly.
                </p>
                <Button
                  variant="outline-navy"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4"
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-navy-950 pb-2 border-b border-slate-100">
                  Quick Inquiry & Callback Request
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    required
                    placeholder="e.g. Anand Kumar"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                  <Input
                    label="Mobile Number *"
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Work Email *"
                    type="email"
                    required
                    placeholder="anand@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <Input
                    label="City / State *"
                    required
                    placeholder="e.g. Bengaluru, Mumbai"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>

                <Select
                  label="Area of Assistance *"
                  options={serviceCategories}
                  value={formData.serviceCategory}
                  onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-charcoal-800">
                    Brief Query (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your requirement or statutory due date..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary-red"
                  size="lg"
                  className="w-full font-bold shadow-md hover:shadow-lg mt-2"
                  isLoading={isSubmitting}
                >
                  Request Immediate Expert Callback
                </Button>

                <p className="text-[11px] text-slate-400 text-center pt-1">
                  🔒 Zero spam. Your details remain strictly confidential.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
