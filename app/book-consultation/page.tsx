"use client";

import React, { useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { crmService } from "@/services/crm.service";
import {
  Phone,
  Video,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Calendar,
} from "lucide-react";

const advisoryCategories = [
  { value: "business_incorporation", label: "Company Incorporation (Pvt Ltd, LLP, OPC)" },
  { value: "gst_notice_scrutiny", label: "GST Notice & Scrutiny Legal Reply (DRC-01 / ASMT-10)" },
  { value: "itr_capital_gains", label: "Income Tax, F&O, RSUs & Capital Gains Planning" },
  { value: "tax_audit_44ab", label: "Statutory Tax Audit u/s 44AB & Form 3CD" },
  { value: "mca_roc_compliance", label: "MCA Annual Compliance & RoC Filings (AOC-4, MGT-7)" },
  { value: "virtual_cfo", label: "Virtual CFO Retainer & Startup Financial Advisory" },
  { value: "trademark_ip", label: "Trademark ™ Search & Registration" },
  { value: "general_consultation", label: "General Business / Tax Consultation" },
];

const timeSlots = [
  { value: "urgent_15min", label: "Immediate Priority Callback (Under 15 Mins)" },
  { value: "morning", label: "Morning Slot (10:00 AM – 1:00 PM IST)" },
  { value: "afternoon", label: "Afternoon Slot (2:00 PM – 5:00 PM IST)" },
  { value: "evening", label: "Evening Slot (5:00 PM – 7:30 PM IST)" },
];

export default function BookConsultationPage() {
  const [consultationMode, setConsultationMode] = useState<"phone" | "video" | "whatsapp">("phone");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    category: "business_incorporation",
    timeSlot: "urgent_15min",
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
        serviceCategory: `${formData.category} [Mode: ${consultationMode.toUpperCase()}] [Slot: ${formData.timeSlot}]`,
        city: formData.city,
        message: formData.message,
      });
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Book Consultation" }]} />

        {/* Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Direct Chartered Accountant Access
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Schedule a Free 1-on-1 Advisory Session
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Select your consultation mode, pick your preferred timing, and discuss your tax, incorporation, or regulatory queries directly with our practicing CAs.
          </p>
        </div>

        {/* Consultation Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden mb-16">
          {isSubmitted ? (
            <div className="p-8 sm:p-16 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-brand-green-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-navy-950">Consultation Scheduled!</h2>
              <p className="text-sm text-charcoal-600 max-w-md mx-auto leading-relaxed">
                Your consultation request has been assigned to a Senior Chartered Accountant. We will reach out to you at <strong>{formData.phone}</strong> via <strong>{consultationMode.toUpperCase()}</strong> during your selected slot.
              </p>
              <div className="pt-4">
                <Button
                  variant="outline-navy"
                  onClick={() => setIsSubmitted(false)}
                >
                  Book Another Session
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
              {/* Step 1: Mode Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-navy-950 uppercase tracking-wider block">
                  Step 1: Choose Advisory Channel
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setConsultationMode("phone")}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      consultationMode === "phone"
                        ? "border-navy-950 bg-navy-50 text-navy-950 ring-2 ring-navy-950/10 shadow-xs"
                        : "border-slate-200 bg-white text-charcoal-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-white border border-slate-200 shadow-2xs">
                      <Phone className="w-4 h-4 text-brand-green-600" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block">Phone Call</span>
                      <span className="text-[10px] text-slate-500">Direct audio callback</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultationMode("video")}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      consultationMode === "video"
                        ? "border-navy-950 bg-navy-50 text-navy-950 ring-2 ring-navy-950/10 shadow-xs"
                        : "border-slate-200 bg-white text-charcoal-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-white border border-slate-200 shadow-2xs">
                      <Video className="w-4 h-4 text-brand-red-600" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block">Google Meet</span>
                      <span className="text-[10px] text-slate-500">Screen share & review</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultationMode("whatsapp")}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      consultationMode === "whatsapp"
                        ? "border-navy-950 bg-navy-50 text-navy-950 ring-2 ring-navy-950/10 shadow-xs"
                        : "border-slate-200 bg-white text-charcoal-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-white border border-slate-200 shadow-2xs">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <span className="text-xs font-bold block">WhatsApp Chat</span>
                      <span className="text-[10px] text-slate-500">Document exchange</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Step 2: Topic & Timing */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-navy-950 uppercase tracking-wider block">
                  Step 2: Consultation Topic & Preferred Timing
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Area of Consultation *"
                    options={advisoryCategories}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />

                  <Select
                    label="Preferred Time Slot *"
                    options={timeSlots}
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  />
                </div>
              </div>

              {/* Step 3: Contact Details */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-navy-950 uppercase tracking-wider block">
                  Step 3: Your Contact Information
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                  <Input
                    label="Mobile Number *"
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Work Email *"
                    type="email"
                    required
                    placeholder="ramesh@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <Input
                    label="City / State *"
                    required
                    placeholder="e.g. Mumbai, Bengaluru"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-charcoal-800">
                    Brief Notes / Background for the CA (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell us any specific details (e.g. Received notice DRC-01, incorporating tech company, need tax audit)..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <Button
                  type="submit"
                  variant="primary-red"
                  size="xl"
                  className="w-full font-bold shadow-lg hover:shadow-xl"
                  isLoading={isSubmitting}
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Confirm Free CA Consultation Booking
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-brand-green-600" />
                  <span>100% Confidential. Zero spam. Unsubscribe anytime.</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
