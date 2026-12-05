import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  getServiceBySlug,
  getAllServices,
  getRelatedServices,
} from "@/lib/services/service-catalogue";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  FileCheck2,
  HelpCircle,
  Users,
  CheckSquare,
  Sparkles,
  Layers,
  MessageCircle,
  CalendarCheck,
  FileText,
  ChevronRight,
} from "lucide-react";

interface ServicePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 0; // Fresh database updates

export async function generateStaticParams() {
  try {
    const services = await getAllServices();
    return services.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return { title: "Service Not Found — WEBINTAX" };
  }

  return {
    title: `${service.name} — WEBINTAX | Tax & Business Consultancy`,
    description:
      service.short_description ||
      `Online ${service.name} service managed by senior tax consultants and business compliance specialists. Transparent pricing and guaranteed turnaround.`,
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const relatedServices = await getRelatedServices(service.category_id, service.slug, 3);

  const reqDocs = service.requirements?.required_documents || [];
  const processSteps = service.requirements?.process_steps || [];
  const faqs = service.requirements?.faqs || [];
  const whoNeedsIt = service.requirements?.who_needs_it || [];
  const eligibility = service.requirements?.eligibility || [];
  const benefits = service.requirements?.benefits || [];
  const deliverables = service.deliverables || [];
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.webintax.com";
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.name,
        description: service.short_description || service.full_description,
        provider: {
          "@type": "Organization",
          name: "WEBINTAX",
          url: siteUrl,
        },
        areaServed: { "@type": "Country", name: "India" },
        serviceType: service.category?.name || "Tax & Business Consultancy",
        url: `${siteUrl}/services/${service.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
          {
            "@type": "ListItem",
            position: 3,
            name: service.name,
            item: `${siteUrl}/services/${service.slug}`,
          },
        ],
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Breadcrumbs
          items={[
            { label: "Services", href: "/services" },
            {
              label: service.category?.name || "Practice",
              href: `/services?category=${service.category?.slug || ""}`,
            },
            { label: service.name },
          ]}
        />

        {/* ========================================================================= */}
        {/* 1. HERO SECTION */}
        {/* ========================================================================= */}
        <section
          id="hero"
          className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden"
        >
          {/* Subtle geometric background glow */}
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-brand-red-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-navy-800/40 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-navy-800 text-slate-200 border border-navy-700 uppercase tracking-wider">
                {service.category?.name || "Corporate Advisory"}
              </span>
              {service.requirements?.badge && (
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-brand-red-600 text-white uppercase tracking-wider">
                  {service.requirements.badge}
                </span>
              )}
              <span className="text-xs text-slate-300 flex items-center gap-1.5 ml-auto sm:ml-2">
                <Clock className="w-3.5 h-3.5 text-brand-green-400" />
                Guaranteed Turnaround: <strong>{service.turnaround_days} Working Days</strong>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              {service.name}
            </h1>

            {service.requirements?.tagline && (
              <p className="text-base sm:text-lg text-brand-red-400 font-semibold">
                {service.requirements.tagline}
              </p>
            )}

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {service.short_description || service.full_description}
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <Link href={`/book-consultation?service=${service.id}`}>
                <Button variant="primary-red" size="lg" className="font-bold shadow-lg">
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>

              {/* 13. WhatsApp CTA */}
              <a
                href={`https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20want%20to%20consult%20regarding%20${encodeURIComponent(
                  service.name
                )}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </section>

        {/* Two Columns: Main Content & Sticky Pricing Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Content Sections 2 to 10) */}
          <div className="lg:col-span-8 space-y-10">
            {/* ========================================================================= */}
            {/* 2. OVERVIEW SECTION */}
            {/* ========================================================================= */}
            <section
              id="overview"
              className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-2 text-navy-950">
                <Layers className="w-5 h-5 text-brand-red-600" />
                <h2 className="text-xl font-bold tracking-tight">Service Overview & Scope</h2>
              </div>
              <p className="text-sm text-charcoal-700 leading-relaxed whitespace-pre-line">
                {service.full_description || service.short_description}
              </p>

              {deliverables.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h4 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                    Scope of Deliverables:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {deliverables.map((del, dIdx) => (
                      <div
                        key={dIdx}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-medium text-navy-900"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{del}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* ========================================================================= */}
            {/* 3. WHO NEEDS IT & 4. ELIGIBILITY */}
            {/* ========================================================================= */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* 3. Who Needs It */}
              <section
                id="who-needs-it"
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-2 text-navy-950">
                  <Users className="w-4 h-4 text-navy-900" />
                  <h3 className="text-base font-bold">Who Needs This Service</h3>
                </div>
                <p className="text-xs text-charcoal-600">
                  Targeted business entities and individuals requiring compliance:
                </p>
                <ul className="space-y-2 pt-1 text-xs text-charcoal-700">
                  {whoNeedsIt.length > 0 ? (
                    whoNeedsIt.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-red-600 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400">All registered entities & professionals.</li>
                  )}
                </ul>
              </section>

              {/* 4. Eligibility */}
              <section
                id="eligibility"
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-2 text-navy-950">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-base font-bold">Statutory Eligibility</h3>
                </div>
                <p className="text-xs text-charcoal-600">
                  Prerequisites to qualify for this filing:
                </p>
                <ul className="space-y-2 pt-1 text-xs text-charcoal-700">
                  {eligibility.length > 0 ? (
                    eligibility.map((el, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                        <span>{el}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400">Valid PAN & Identity proof.</li>
                  )}
                </ul>
              </section>
            </div>

            {/* ========================================================================= */}
            {/* 5. BENEFITS SECTION */}
            {/* ========================================================================= */}
            <section
              id="benefits"
              className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-2 text-navy-950">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <h2 className="text-xl font-bold tracking-tight">Key Strategic & Legal Benefits</h2>
              </div>
              <p className="text-xs sm:text-sm text-charcoal-600">
                How engaging professional tax consultants safeguards and elevates your business:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {benefits.map((b, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-semibold text-navy-950">{b}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ========================================================================= */}
            {/* 6. REQUIRED DOCUMENTS (STRUCTURED CHECKLIST) */}
            {/* ========================================================================= */}
            <section
              id="required-documents"
              className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5 text-navy-950">
                  <FileCheck2 className="w-5 h-5 text-brand-red-600" />
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">
                      Required Documents Checklist
                    </h2>
                    <p className="text-xs text-charcoal-600">
                      Synchronized with the WEBINTAX Client Document Vault
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-navy-950 border border-slate-200">
                  {reqDocs.length} Total Documents
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-navy-950 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <th className="py-2.5 px-3">Document Name</th>
                      <th className="py-2.5 px-3">Description & Guidelines</th>
                      <th className="py-2.5 px-3 text-right">Requirement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reqDocs.map((doc, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3 font-bold text-navy-950 flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{doc.name}</span>
                        </td>
                        <td className="py-3 px-3 text-charcoal-600 leading-relaxed">
                          {doc.description}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              doc.is_mandatory
                                ? "bg-brand-red-50 text-brand-red-700 border border-brand-red-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {doc.is_mandatory ? "Mandatory" : "Optional"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-charcoal-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  All documents are encrypted with AES-256 and verified strictly under professional confidentiality NDAs.
                </span>
              </div>
            </section>

            {/* ========================================================================= */}
            {/* 7. PROCESS ROADMAP & 8. TIMELINE */}
            {/* ========================================================================= */}
            <section
              id="process"
              className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-navy-950">
                  <Clock className="w-5 h-5 text-navy-900" />
                  <h2 className="text-xl font-bold tracking-tight">Step-by-Step Filing Roadmap</h2>
                </div>
                {/* 8. Timeline Badge */}
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Target Timeline: {service.turnaround_days} Working Days
                </span>
              </div>

              <div className="space-y-4">
                {processSteps.map((stepItem, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-4 hover:bg-slate-50/90 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-navy-950 text-white font-black text-sm flex items-center justify-center shrink-0">
                      {stepItem.step || idx + 1}
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-navy-950">{stepItem.title}</h4>
                      <p className="text-xs text-charcoal-600 leading-relaxed">
                        {stepItem.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ========================================================================= */}
            {/* 9. PRICING & QUOTE BREAKDOWN */}
            {/* ========================================================================= */}
            {/* Engagement & SLA */}
            {/* ========================================================================= */}
            <section
              id="pricing-details"
              className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="flex items-center gap-2 text-navy-950 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-bold tracking-tight">Service Delivery & SLA</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Advisory Scope
                  </span>
                  <div className="text-xl font-black text-navy-950">
                    Custom Quote
                  </div>
                  <p className="text-[11px] text-slate-400">Tailored to your entity &amp; filing volume</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                    SLA Guarantee
                  </span>
                  <div className="text-2xl font-black text-emerald-700">
                    {service.turnaround_days} Days
                  </div>
                  <p className="text-[11px] text-slate-400">Statutory completion window</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link href={`/book-consultation?service=${service.id}`}>
                  <Button variant="primary-red" size="md" className="font-bold">
                    <span>Book Service Now</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
                <Link href={`/contact?service=${encodeURIComponent(service.name)}`}>
                  <Button variant="outline-navy" size="md" className="font-bold">
                    <span>Request Custom Quote</span>
                  </Button>
                </Link>
              </div>
            </section>

            {/* ========================================================================= */}
            {/* 10. FAQS SECTION */}
            {/* ========================================================================= */}
            {faqs.length > 0 && (
              <section
                id="faqs"
                className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4"
              >
                <div className="flex items-center gap-2 text-navy-950 border-b border-slate-100 pb-3">
                  <HelpCircle className="w-5 h-5 text-brand-red-600" />
                  <h2 className="text-xl font-bold tracking-tight">Frequently Asked Questions</h2>
                </div>

                <div className="space-y-3 pt-1">
                  {faqs.map((faq, fIdx) => (
                    <div
                      key={fIdx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                    >
                      <h4 className="text-sm font-bold text-navy-950">{faq.question}</h4>
                      <p className="text-xs text-charcoal-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 11. RELATED SERVICES */}
            {/* ========================================================================= */}
            {relatedServices.length > 0 && (
              <section id="related-services" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-navy-950 tracking-tight">
                    Related Services in {service.category?.name || "Practice"}
                  </h2>
                  <Link
                    href={`/services?category=${service.category?.slug || ""}`}
                    className="text-xs font-bold text-brand-red-600 hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Category Catalogue</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedServices.map((rel) => (
                    <div
                      key={rel.id}
                      className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {rel.category?.name}
                        </span>
                        <h4 className="text-sm font-bold text-navy-950 hover:text-brand-red-600">
                          <Link href={`/services/${rel.slug}`}>{rel.name}</Link>
                        </h4>
                        <p className="text-xs text-charcoal-600 line-clamp-2">
                          {rel.short_description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                        <Link
                          href={`/services/${rel.slug}`}
                          className="text-xs font-bold text-brand-red-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          <span>Explore</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Sticky Summary & Consultation Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Consultation Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-md space-y-5">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Dedicated Advisory
                  </span>
                  <div className="text-xl font-black text-navy-950 mt-1">
                    Request Custom Consultation
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Connect with our tax &amp; compliance specialists for tailored scope and timelines.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-charcoal-700">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Senior Tax & Advisory Verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Guaranteed SLA: {service.turnaround_days} Working Days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{reqDocs.length} Structured Documents Verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>256-Bit Encrypted Client Vault</span>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <Link href={`/book-consultation?service=${service.id}`} className="block">
                    <Button variant="primary-red" size="lg" className="w-full font-bold shadow-md">
                      <span>Book Consultation</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>

                  {/* 13. Direct WhatsApp CTA */}
                  <a
                    href={`https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20would%20like%20to%20consult%20regarding%20${encodeURIComponent(
                      service.name
                    )}.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-100 text-center">
                  <span className="text-[11px] text-slate-500">
                    Need customized corporate retainer? Call{" "}
                    <strong className="text-navy-950">+91 9087 632001</strong>
                  </span>
                </div>
              </div>

              {/* Trust Card */}
              <div className="bg-navy-950 text-white p-5 rounded-2xl space-y-3 shadow-md">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-red-400 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>WEBINTAX Assurance</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Every filing is prepared, verified, and submitted by professional consultants under strict compliance with statutory and regulatory standards.
                </p>
                <div className="text-[11px] text-slate-400 border-t border-navy-800 pt-2 flex items-center justify-between">
                  <span>100% Confidentiality</span>
                  <span className="text-brand-green-400 font-bold">Zero Penalty Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 12. FULL-WIDTH CONSULTATION CTA BANNER */}
        {/* ========================================================================= */}
        <section
          id="consultation-cta"
          className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-950 text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl"
        >
          <div className="max-w-2xl mx-auto space-y-4 relative z-10">
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-brand-red-600 text-white uppercase tracking-wider inline-block">
              Dedicated Advisory Session
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Have Questions Regarding {service.name}?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Schedule a 1-on-1 strategy call with our senior tax consultants. Get clear answers on statutory requirements, eligibility, tax optimization, and filing workflows.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link href={`/book-consultation?service=${service.id}`}>
                <Button variant="primary-red" size="lg" className="font-bold shadow-lg">
                  <CalendarCheck className="w-4 h-4 mr-2" />
                  <span>Book Strategy Call</span>
                </Button>
              </Link>
              <a
                href={`https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20have%20questions%20about%20${encodeURIComponent(
                  service.name
                )}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold border border-white/20 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
