"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CatalogueService,
  ServiceCategory,
  RequiredDocumentItem,
  ProcessStepItem,
  ServiceFaqItem,
} from "@/lib/services/service-catalogue";
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  FileCheck2,
  HelpCircle,
  Clock,
  IndianRupee,
  Layers,
} from "lucide-react";

interface ServiceFormProps {
  initialData?: Partial<CatalogueService>;
  categories: ServiceCategory[];
  isEdit?: boolean;
  onSubmit: (formData: any) => Promise<void>;
  isSaving: boolean;
}

export function ServiceForm({
  initialData,
  categories,
  isEdit = false,
  onSubmit,
  isSaving,
}: ServiceFormProps) {
  // 1. Basic Fields
  const [categoryId, setCategoryId] = useState(
    initialData?.category_id || (categories[0]?.id ?? "")
  );
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [tagline, setTagline] = useState(initialData?.requirements?.tagline || "");
  const [badge, setBadge] = useState(initialData?.requirements?.badge || "");
  const [shortDescription, setShortDescription] = useState(
    initialData?.short_description || ""
  );
  const [fullDescription, setFullDescription] = useState(
    initialData?.full_description || ""
  );
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  // 2. Pricing & SLA
  const [basePrice, setBasePrice] = useState(initialData?.base_price?.toString() || "1999");
  const [govtFee, setGovtFee] = useState(initialData?.govt_fee?.toString() || "0");
  const [pricingText, setPricingText] = useState(
    initialData?.requirements?.pricing_text || "Inclusive of all professional fees & verification"
  );
  const [turnaroundDays, setTurnaroundDays] = useState(
    initialData?.turnaround_days?.toString() || "3"
  );

  // 3. Lists
  const [whoNeedsIt, setWhoNeedsIt] = useState<string[]>(
    initialData?.requirements?.who_needs_it?.length
      ? initialData.requirements.who_needs_it
      : ["Startups & Enterprises", "High Net-Worth Individuals"]
  );
  const [eligibility, setEligibility] = useState<string[]>(
    initialData?.requirements?.eligibility?.length
      ? initialData.requirements.eligibility
      : ["Valid PAN & Aadhaar Card"]
  );
  const [benefits, setBenefits] = useState<string[]>(
    initialData?.requirements?.benefits?.length
      ? initialData.requirements.benefits
      : ["100% Digital Filing", "Zero Penalty Guarantee"]
  );
  const [deliverables, setDeliverables] = useState<string[]>(
    initialData?.deliverables?.length
      ? initialData.deliverables
      : ["Filing Acknowledgment & Certificate"]
  );

  // 4. Structured Document Checklist
  const [requiredDocs, setRequiredDocs] = useState<RequiredDocumentItem[]>(
    initialData?.requirements?.required_documents?.length
      ? initialData.requirements.required_documents
      : [
          {
            name: "PAN Card",
            description: "Self-attested copy of Permanent Account Number",
            is_mandatory: true,
          },
          {
            name: "Aadhaar Card / ID Proof",
            description: "Aadhaar or Passport linked with active mobile number",
            is_mandatory: true,
          },
        ]
  );

  // 5. Process Steps
  const [processSteps, setProcessSteps] = useState<ProcessStepItem[]>(
    initialData?.requirements?.process_steps?.length
      ? initialData.requirements.process_steps
      : [
          {
            step: 1,
            title: "Online Document Submission",
            description: "Upload basic KYC and financial details in client portal.",
          },
          {
            step: 2,
            title: "Consultant Verification & Preparation",
            description: "Dedicated consultant verifies all documentation and prepares return.",
          },
          {
            step: 3,
            title: "Government Portal Filing",
            description: "Application is submitted on the official portal.",
          },
          {
            step: 4,
            title: "Certificate & Acknowledgment Delivery",
            description: "Final receipt or certificate delivered to your vault.",
          },
        ]
  );

  // 6. FAQs
  const [faqs, setFaqs] = useState<ServiceFaqItem[]>(
    initialData?.requirements?.faqs?.length
      ? initialData.requirements.faqs
      : [
          {
            question: "What is the turnaround time for completion?",
            answer: "Most filings are finalized within statutory SLAs typically 3 to 7 working days.",
          },
        ]
  );

  // Auto-slugify when name changes if not in edit mode
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit && (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, "-"))) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      category_id: categoryId,
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      short_description: shortDescription.trim(),
      full_description: fullDescription.trim(),
      base_price: parseFloat(basePrice) || 0,
      govt_fee: parseFloat(govtFee) || 0,
      turnaround_days: parseInt(turnaroundDays, 10) || 3,
      deliverables: deliverables.filter((d) => d.trim().length > 0),
      requirements: {
        tagline: tagline.trim(),
        badge: badge.trim(),
        who_needs_it: whoNeedsIt.filter((w) => w.trim().length > 0),
        eligibility: eligibility.filter((el) => el.trim().length > 0),
        benefits: benefits.filter((b) => b.trim().length > 0),
        required_documents: requiredDocs.filter((d) => d.name.trim().length > 0),
        process_steps: processSteps.filter((s) => s.title.trim().length > 0),
        pricing_text: pricingText.trim(),
        faqs: faqs.filter((f) => f.question.trim().length > 0),
      },
      is_active: isActive,
    };

    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs sticky top-20 z-20">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/services"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-navy-950">
              {isEdit ? `Edit Service: ${name || "Untitled"}` : "Create New Practice Service"}
            </h1>
            <p className="text-xs text-charcoal-600">
              All updates sync directly with live Supabase database and public routes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-bold text-navy-950 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-navy-900 rounded border-slate-300 focus:ring-navy-900"
            />
            <span>Active & Published Online</span>
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-red-600 hover:bg-brand-red-700 text-white text-xs font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving..." : isEdit ? "Update Service" : "Publish Service"}</span>
          </button>
        </div>
      </div>

      {/* 1. Core Service Identity */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2 text-navy-950 border-b border-slate-100 pb-3">
          <Layers className="w-5 h-5 text-brand-red-600" />
          <h2 className="text-base font-bold">1. Core Service Identity & Category</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Practice Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Service Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Private Limited Company"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="private-limited-company-registration"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Tagline / Subheading
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Fastest ROC approval with digital DSC & DIN"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Promotional Badge
            </label>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="e.g. Most Popular / High Priority"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Short Description (Card summary)
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Crisp 1-line summary for cards and search snippets"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Full Overview & Legal Description
            </label>
            <textarea
              rows={4}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="In-depth explanation of the statutory requirements, regulatory bodies, and compliance scope..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>
      </div>

      {/* 2. Pricing & SLA */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2 text-navy-950 border-b border-slate-100 pb-3">
          <IndianRupee className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold">2. Pricing, Government Fees & SLAs</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Base Professional Fee (₹) *
            </label>
            <input
              type="number"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Govt Fee / Challan (₹)
            </label>
            <input
              type="number"
              value={govtFee}
              onChange={(e) => setGovtFee(e.target.value)}
              placeholder="0 (At actuals)"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Turnaround Time (Working Days) *
            </label>
            <input
              type="number"
              value={turnaroundDays}
              onChange={(e) => setTurnaroundDays(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-950 mb-1">
              Pricing Note / Transparency Text
            </label>
            <input
              type="text"
              value={pricingText}
              onChange={(e) => setPricingText(e.target.value)}
              placeholder="+ Govt stamp duty at actuals"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
            />
          </div>
        </div>
      </div>

      {/* 3. Document Checklist (Dedicated structured checklist) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-navy-950">
            <FileCheck2 className="w-5 h-5 text-brand-red-600" />
            <div>
              <h2 className="text-base font-bold">3. Structured Document Checklist</h2>
              <p className="text-[11px] text-charcoal-600">
                Directly feeds the client document vault and verification workflows.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setRequiredDocs([
                ...requiredDocs,
                { name: "", description: "", is_mandatory: true },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-950 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Document</span>
          </button>
        </div>

        <div className="space-y-3">
          {requiredDocs.map((doc, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 items-center"
            >
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Document Name (e.g. Bank Statement 6 Months)"
                  value={doc.name}
                  onChange={(e) => {
                    const copy = [...requiredDocs];
                    copy[idx].name = e.target.value;
                    setRequiredDocs(copy);
                  }}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="Detailed instructions or file specifications"
                  value={doc.description}
                  onChange={(e) => {
                    const copy = [...requiredDocs];
                    copy[idx].description = e.target.value;
                    setRequiredDocs(copy);
                  }}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.is_mandatory}
                    onChange={(e) => {
                      const copy = [...requiredDocs];
                      copy[idx].is_mandatory = e.target.checked;
                      setRequiredDocs(copy);
                    }}
                    className="w-3.5 h-3.5 text-navy-900 rounded border-slate-300"
                  />
                  <span>{doc.is_mandatory ? "Mandatory" : "Optional"}</span>
                </label>
              </div>

              <div className="sm:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() => setRequiredDocs(requiredDocs.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-brand-red-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                  title="Remove Document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Filing Roadmap & Process Steps */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-navy-950">
            <Clock className="w-5 h-5 text-navy-900" />
            <div>
              <h2 className="text-base font-bold">4. Filing Process Roadmap Steps</h2>
              <p className="text-[11px] text-charcoal-600">
                Displayed step-by-step to clients on public service pages.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setProcessSteps([
                ...processSteps,
                {
                  step: processSteps.length + 1,
                  title: "",
                  description: "",
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-950 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Step</span>
          </button>
        </div>

        <div className="space-y-3">
          {processSteps.map((stepItem, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
            >
              <div className="w-8 h-8 rounded-lg bg-navy-950 text-white font-black text-xs flex items-center justify-center shrink-0 mt-1">
                {idx + 1}
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Step Title (e.g. DSC Generation)"
                    value={stepItem.title}
                    onChange={(e) => {
                      const copy = [...processSteps];
                      copy[idx].title = e.target.value;
                      copy[idx].step = idx + 1;
                      setProcessSteps(copy);
                    }}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-navy-900"
                  />
                </div>

                <div className="sm:col-span-8">
                  <input
                    type="text"
                    placeholder="Description of activities performed in this stage"
                    value={stepItem.description}
                    onChange={(e) => {
                      const copy = [...processSteps];
                      copy[idx].description = e.target.value;
                      copy[idx].step = idx + 1;
                      setProcessSteps(copy);
                    }}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-navy-900"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setProcessSteps(
                    processSteps
                      .filter((_, i) => i !== idx)
                      .map((s, i) => ({ ...s, step: i + 1 }))
                  )
                }
                className="p-1.5 text-slate-400 hover:text-brand-red-600 rounded-lg hover:bg-white transition-colors cursor-pointer mt-1"
                title="Remove Step"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 5. FAQs Manager */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-navy-950">
            <HelpCircle className="w-5 h-5 text-brand-red-600" />
            <div>
              <h2 className="text-base font-bold">5. Frequently Asked Questions (FAQs)</h2>
              <p className="text-[11px] text-charcoal-600">
                Service-specific queries resolved for prospective clients.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setFaqs([
                ...faqs,
                { question: "", answer: "" },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-950 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 relative"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  placeholder="Question (e.g. Is physical presence required at ROC office?)"
                  value={faq.question}
                  onChange={(e) => {
                    const copy = [...faqs];
                    copy[idx].question = e.target.value;
                    setFaqs(copy);
                  }}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-navy-950 focus:outline-hidden focus:ring-2 focus:ring-navy-900"
                />
                <button
                  type="button"
                  onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-brand-red-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                  title="Remove FAQ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <textarea
                rows={2}
                placeholder="Comprehensive answer..."
                value={faq.answer}
                onChange={(e) => {
                  const copy = [...faqs];
                  copy[idx].answer = e.target.value;
                  setFaqs(copy);
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-charcoal-700 focus:outline-hidden focus:ring-2 focus:ring-navy-900"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 6. Strategic Lists (Who Needs It, Eligibility, Benefits, Deliverables) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Who Needs It */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
              Who Needs This Service
            </h3>
            <button
              type="button"
              onClick={() => setWhoNeedsIt([...whoNeedsIt, ""])}
              className="text-xs text-navy-900 hover:underline font-bold"
            >
              + Add Profile
            </button>
          </div>
          <div className="space-y-2">
            {whoNeedsIt.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...whoNeedsIt];
                    copy[idx] = e.target.value;
                    setWhoNeedsIt(copy);
                  }}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setWhoNeedsIt(whoNeedsIt.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-brand-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Eligibility Criteria */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
              Statutory Eligibility
            </h3>
            <button
              type="button"
              onClick={() => setEligibility([...eligibility, ""])}
              className="text-xs text-navy-900 hover:underline font-bold"
            >
              + Add Criteria
            </button>
          </div>
          <div className="space-y-2">
            {eligibility.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...eligibility];
                    copy[idx] = e.target.value;
                    setEligibility(copy);
                  }}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setEligibility(eligibility.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-brand-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Strategic Benefits */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
              Strategic Advantages & Benefits
            </h3>
            <button
              type="button"
              onClick={() => setBenefits([...benefits, ""])}
              className="text-xs text-navy-900 hover:underline font-bold"
            >
              + Add Benefit
            </button>
          </div>
          <div className="space-y-2">
            {benefits.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...benefits];
                    copy[idx] = e.target.value;
                    setBenefits(copy);
                  }}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setBenefits(benefits.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-brand-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Deliverables */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
              Client Deliverables
            </h3>
            <button
              type="button"
              onClick={() => setDeliverables([...deliverables, ""])}
              className="text-xs text-navy-900 hover:underline font-bold"
            >
              + Add Deliverable
            </button>
          </div>
          <div className="space-y-2">
            {deliverables.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...deliverables];
                    copy[idx] = e.target.value;
                    setDeliverables(copy);
                  }}
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setDeliverables(deliverables.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-brand-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
