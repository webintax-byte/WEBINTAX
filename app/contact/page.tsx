"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { crmService } from "@/services/crm.service";
import { WEBINTAX_OFFICIAL } from "@/lib/constants/practice-info";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Headphones,
  ExternalLink,
  Navigation,
} from "lucide-react";

const serviceCategories = [
  { value: "business_incorporation", label: "Business Incorporation (Pvt Ltd / LLP / OPC)" },
  { value: "tax_and_gst", label: "Tax & GST (Filing, Notices & Scrutiny)" },
  { value: "itr_filing", label: "Income Tax Returns & Capital Gains" },
  { value: "trademark", label: "Trademark, Copyright & Patent IP" },
  { value: "mca_compliance", label: "MCA Annual Compliance & RoC" },
  { value: "virtual_cfo", label: "Virtual CFO & Retainer Bookkeeping" },
  { value: "licenses", label: "Licenses (FSSAI, MSME, IEC)" },
];

export default function ContactPage() {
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
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Contact & Consultation" }]} />

        {/* Header */}
        <div className="py-8 text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="navy" size="md">
            Direct Expert Access
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Schedule a Free Advisory Call
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600">
            Have a question about tax optimization, company registration, or GST notices? Talk directly to our senior tax and business consultants.
          </p>
        </div>

        {/* Contact Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16">
          {/* Contact Information & Office Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-navy-950 text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold tracking-tight">
                Corporate Advisory Desk
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Connect directly with our centralized advisory desk and licensed audit partners.
              </p>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-brand-green-400 shrink-0 mt-1" />
                  <div>
                    <span className="font-bold block text-white">Central Advisory Helpline</span>
                    <div className="flex flex-wrap items-center gap-x-2 text-slate-300">
                      <a href={`tel:${WEBINTAX_OFFICIAL.cleanPrimaryPhone}`} className="hover:text-white transition-colors">
                        {WEBINTAX_OFFICIAL.primaryPhone} (Primary)
                      </a>
                      <span className="text-slate-500">•</span>
                      <a href={`tel:${WEBINTAX_OFFICIAL.cleanSecondaryPhone}`} className="hover:text-white transition-colors">
                        {WEBINTAX_OFFICIAL.secondaryPhone} (Secondary)
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-brand-red-400 shrink-0 mt-1" />
                  <div>
                    <span className="font-bold block text-white">Official Emails</span>
                    <div className="flex flex-col gap-0.5">
                      <a href={`mailto:${WEBINTAX_OFFICIAL.primaryEmail}`} className="text-slate-300 hover:text-white transition-colors">
                        {WEBINTAX_OFFICIAL.primaryEmail}
                      </a>
                      <a href={`mailto:${WEBINTAX_OFFICIAL.auditEmail}`} className="text-slate-300 hover:text-white transition-colors">
                        {WEBINTAX_OFFICIAL.auditEmail}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-brand-green-400 shrink-0 mt-1" />
                  <div>
                    <span className="font-bold block text-white">Advisory Working Hours</span>
                    <span className="text-slate-300">Monday &ndash; Saturday: 9:00 AM &ndash; 7:30 PM IST</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <span className="font-bold block text-white">Registered Office</span>
                    <a
                      href={WEBINTAX_OFFICIAL.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-300 hover:text-white transition-colors block"
                    >
                      {WEBINTAX_OFFICIAL.registeredOffice}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <span className="font-bold block text-white">Branch Office</span>
                    <a
                      href={WEBINTAX_OFFICIAL.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-300 hover:text-white transition-colors block"
                    >
                      {WEBINTAX_OFFICIAL.branchOffice}
                    </a>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href={WEBINTAX_OFFICIAL.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm w-full justify-center"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Open in Google Maps ({WEBINTAX_OFFICIAL.coordinates.formatted})</span>
                    <ExternalLink className="w-3 h-3 ml-1 opacity-70" />
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-navy-800 text-xs text-slate-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-green-400 shrink-0" />
                <span>All client communications covered by Statutory Confidentiality.</span>
              </div>
            </div>

            {/* Response Time Callout */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-green-50 text-brand-green-600 flex items-center justify-center shrink-0">
                <Headphones className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-navy-950">15-Minute Callback Guarantee</h4>
                <p className="text-xs text-charcoal-600 mt-0.5">
                  During business hours, our tax associates reach out in under 15 minutes.
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            {isSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-brand-green-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-navy-950">Thank You!</h3>
                <p className="text-sm text-charcoal-600 max-w-md mx-auto">
                  Your inquiry has been successfully routed to our senior advisory desk. A Senior Consultant will call you shortly.
                </p>
                <Button
                  variant="outline-navy"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4"
                >
                  Submit Another Consultation Request
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-xl font-bold text-navy-950 pb-2 border-b border-slate-100">
                  Request an Expert Consultation
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Full Name *"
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
                    placeholder="ramesh@example.com"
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

                <Select
                  label="Area of Consultation *"
                  options={serviceCategories}
                  value={formData.serviceCategory}
                  onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-charcoal-800 tracking-wide">
                    Brief Requirement / Questions (Optional)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe your requirement (e.g., received GST notice, starting new tech company, need tax audit)..."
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
                  Submit Consultation Request
                </Button>

                <p className="text-[11px] text-slate-400 text-center pt-2">
                  🔒 We respect your confidentiality. Zero spam guarantee.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Office Location & Google Maps Showcase */}
        <div className="mb-14 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="navy" size="sm">
                  Official Office Location
                </Badge>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  Verified on Google Maps
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-navy-950 tracking-tight">
                Visit Our Practice in Vellore
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
                Centrally situated at Vinayagapuram Road, Periya Allapuram, Vellore. Client parking and meeting rooms available.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href={WEBINTAX_OFFICIAL.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${WEBINTAX_OFFICIAL.coordinates.lat},${WEBINTAX_OFFICIAL.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs shadow-md transition-all"
              >
                <MapPin className="w-4 h-4 text-brand-red-400" />
                <span>Get Driving Directions</span>
              </a>
            </div>
          </div>

          {/* Interactive Visual Map Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Visual stylised map representation */}
            <div className="lg:col-span-8 bg-slate-950 relative min-h-[300px] sm:min-h-[360px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
              {/* Map grid background pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-60" />
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-20 -top-20 w-80 h-80 bg-brand-red-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Map Header Status */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 bg-navy-900/90 text-white px-3 py-1.5 rounded-xl border border-navy-700 text-xs backdrop-blur-md">
                  <MapPin className="w-3.5 h-3.5 text-brand-red-500" />
                  <span className="font-bold">Webintax</span>
                  <span className="text-slate-400">• Vellore, Tamil Nadu</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 bg-navy-900/80 px-2.5 py-1 rounded-lg border border-navy-800">
                  {WEBINTAX_OFFICIAL.coordinates.formatted}
                </div>
              </div>

              {/* Center Map Pin Target */}
              <div className="relative z-10 my-auto text-center py-6">
                <div className="inline-flex flex-col items-center">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-brand-red-600/10 border border-brand-red-500/40 absolute inset-0" />
                    <div className="w-16 h-16 rounded-full bg-navy-950 text-white flex items-center justify-center shadow-2xl relative z-10 border-2 border-white">
                      <MapPin className="w-8 h-8 text-brand-red-500" />
                    </div>
                  </div>
                  <div className="mt-3 bg-white text-navy-950 px-4 py-2 rounded-xl shadow-xl border border-slate-200">
                    <div className="text-xs font-black tracking-tight">WEBINTAX CORPORATE DESK</div>
                    <div className="text-[10px] text-slate-500 font-medium">Vinayagapuram Road, Periya Allapuram</div>
                  </div>
                </div>
              </div>

              {/* Map Footer Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-navy-800 text-xs text-slate-300">
                <div className="flex items-center gap-4">
                  <span>Pin: <strong className="text-white">632 002</strong></span>
                  <span>District: <strong className="text-white">Vellore</strong></span>
                  <span>State: <strong className="text-white">Tamil Nadu (33)</strong></span>
                </div>
                <a
                  href={WEBINTAX_OFFICIAL.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors"
                >
                  <span>Open Full Screen Map</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Office Directory Details Side */}
            <div className="lg:col-span-4 p-6 sm:p-7 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Location Directory
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-brand-red-600 uppercase tracking-wider block">
                    Registered Office
                  </span>
                  <p className="text-xs font-bold text-navy-950">
                    #31, Vinayagapuram Road
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Periya Allapuram, Vellore - 632 002
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-navy-900 uppercase tracking-wider block">
                    Branch Office & Partner Chambers
                  </span>
                  <p className="text-xs font-bold text-navy-950">
                    #33, Vinayagapuram Road
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Periya Allapuram, Vellore - 632 002
                  </p>
                </div>

                <div className="space-y-2 text-xs pt-2">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Working Days:</span>
                    <strong className="text-navy-950">Monday – Saturday</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Consultation Hours:</span>
                    <strong className="text-navy-950">09:00 AM – 07:30 PM</strong>
                  </div>
                  <div className="flex items-start justify-between text-slate-600">
                    <span>Helpline:</span>
                    <div className="text-right">
                      <a href={`tel:${WEBINTAX_OFFICIAL.cleanPrimaryPhone}`} className="text-brand-red-600 font-bold hover:underline block">
                        {WEBINTAX_OFFICIAL.primaryPhone} <span className="text-[10px] text-slate-500 font-normal">(Primary)</span>
                      </a>
                      <a href={`tel:${WEBINTAX_OFFICIAL.cleanSecondaryPhone}`} className="text-slate-600 font-bold hover:underline block text-xs mt-0.5">
                        {WEBINTAX_OFFICIAL.secondaryPhone} <span className="text-[10px] text-slate-400 font-normal">(Secondary)</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={WEBINTAX_OFFICIAL.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center block transition-colors shadow-sm"
              >
                Navigate to Webintax in Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Partners Direct Contact Cards Section */}
        <div className="pt-8 pb-16 border-t border-slate-200">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
            <Badge variant="navy" size="md">
              Licensed Auditors & Partners
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Connect Directly with Co-Partners
            </h2>
            <p className="text-sm text-charcoal-600">
              Reach out directly to our designated audit partners for dedicated statutory guidance, high-stake scrutiny representation, and corporate filings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WEBINTAX_OFFICIAL.partners.map((partner) => (
              <div
                key={partner.name}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                {/* Official Business Card Image Preview */}
                <div className="relative aspect-[16/9] w-full bg-slate-100 border-b border-slate-100">
                  <Image
                    src={partner.cardImage}
                    alt={`${partner.name} Official Card`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-navy-950/85 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm">
                    Verified Partner
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-navy-950">
                      {partner.name}
                    </h3>
                    <div className="text-xs font-semibold text-brand-red-600">
                      {partner.designation}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {partner.qualifications}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-brand-green-600 shrink-0" />
                        <a
                          href={`tel:${partner.cleanPhone}`}
                          className="text-slate-700 hover:text-navy-900 font-medium"
                        >
                          {partner.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-brand-red-600 shrink-0" />
                        <a
                          href={`mailto:${partner.email}`}
                          className="text-slate-700 hover:text-navy-900 font-medium truncate"
                        >
                          {partner.email}
                        </a>
                      </div>
                      <div className="flex items-start gap-2 text-[11px] text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <a
                          href={WEBINTAX_OFFICIAL.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 hover:text-emerald-700 transition-colors"
                          title="Open in Google Maps"
                        >
                          {partner.officeAddress} (Map)
                        </a>
                      </div>
                    </div>

                    {/* Specializations */}
                    <div className="mt-4">
                      <div className="text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                        Practice Scope
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {partner.specializations.slice(0, 4).map((spec) => (
                          <span
                            key={spec}
                            className="bg-slate-50 text-slate-700 text-[10px] font-medium px-2 py-0.5 rounded border border-slate-200"
                          >
                            {spec}
                          </span>
                        ))}
                        {partner.specializations.length > 4 && (
                          <span className="text-[10px] text-slate-400 font-semibold px-1 py-0.5">
                            +{partner.specializations.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex gap-2">
                    <a
                      href={`https://wa.me/${partner.cleanPhone}?text=Hello%20${encodeURIComponent(partner.name)},%20I%20would%20like%20to%20consult%20regarding%20tax%20and%20audit%20services.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={`tel:${partner.cleanPhone}`}
                      className="flex-1 text-center bg-navy-900 hover:bg-navy-950 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Direct Call</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Firm Overview Card */}
          <div className="mt-8 bg-navy-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-navy-800 shadow-lg">
            <div className="space-y-2 text-center md:text-left max-w-xl">
              <div className="text-xs uppercase tracking-widest text-brand-green-400 font-bold">
                Registered Firm Details
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                WEBINTAX™ Corporate Advisory
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                #31 & #33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002.
                Covering Income Tax, GST, RoC, TDS, IEC, NGO/Trust, and Virtual Bookkeeping.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={`tel:${WEBINTAX_OFFICIAL.cleanPrimaryPhone}`}
                className="bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>Call {WEBINTAX_OFFICIAL.primaryPhone}</span>
              </a>
              <a
                href={`mailto:${WEBINTAX_OFFICIAL.auditEmail}`}
                className="bg-white/10 hover:bg-white/15 text-white text-xs font-bold px-5 py-3 rounded-xl transition-all border border-white/20 flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>{WEBINTAX_OFFICIAL.auditEmail}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
