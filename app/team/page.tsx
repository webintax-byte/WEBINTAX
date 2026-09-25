import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TEAM_MEMBERS } from "@/lib/constants/team-data";
import { ShieldCheck, ArrowRight, Phone, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Team & Leadership — WEBINTAX | Tax & Business Consultancy",
  description:
    "Meet WEBINTAX's corporate tax consultants, business advisors, and accounting specialists.",
};

export default function TeamPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Our Team" }]} />

        {/* Page Header */}
        <div className="py-10 text-center max-w-3xl mx-auto space-y-4">
          <Badge variant="navy" size="md">
            Consultancy Leadership
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-navy-950 tracking-tight">
            Meet Our Tax Consultants &amp; Advisory Partners
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
            Our multi-disciplinary team combines extensive practical experience in Indian taxation, GST compliance, business registration, and strategic financial planning.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-16">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-200"
            >
              {/* Business Card Image Header */}
              {member.cardImage && (
                <div className="relative aspect-[16/9] w-full bg-slate-100 border-b border-slate-100">
                  <Image
                    src={member.cardImage}
                    alt={`${member.name} Card`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-navy-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                    Verified Consultant
                  </div>
                </div>
              )}

              <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-navy-950 text-white font-black text-base flex items-center justify-center shrink-0 shadow-md">
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <h2 className="text-lg font-bold text-navy-950 truncate">{member.name}</h2>
                      <p className="text-xs font-bold text-brand-red-600">{member.designation}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {member.qualifications.map((q, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-navy-50 text-navy-900 border border-navy-200"
                      >
                        {q}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-charcoal-700 leading-relaxed line-clamp-3">
                    {member.bio}
                  </p>

                  {/* Direct Contacts */}
                  <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-brand-green-600 shrink-0" />
                      <a href={`tel:${member.phone.replace(/[^0-9]/g, "")}`} className="text-slate-700 hover:text-navy-950 font-semibold">
                        {member.phone}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-brand-red-600 shrink-0" />
                      <a href={`mailto:${member.email}`} className="text-slate-700 hover:text-navy-950 font-semibold truncate">
                        {member.email}
                      </a>
                    </div>
                  </div>

                  {/* Practice Areas */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-navy-950 uppercase tracking-wider block mb-1.5">
                      Key Practice Areas:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {member.practiceAreas.slice(0, 4).map((area, aIdx) => (
                        <span
                          key={aIdx}
                          className="bg-slate-50 text-slate-700 text-[10px] px-2 py-0.5 rounded border border-slate-200 font-medium"
                        >
                          {area}
                        </span>
                      ))}
                      {member.practiceAreas.length > 4 && (
                        <span className="text-[10px] text-slate-400 font-bold px-1 py-0.5">
                          +{member.practiceAreas.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/team/${member.slug}`}
                    className="text-xs font-bold text-navy-900 hover:text-brand-red-600 flex items-center gap-1 transition-colors"
                  >
                    View Bio <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`https://wa.me/${member.phone.replace(/[^0-9]/g, "")}?text=Hello%20${encodeURIComponent(member.name)},%20I%20would%20like%20to%20consult%20regarding%20tax%20advisory.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-2.5 rounded-lg transition-colors"
                    >
                      WhatsApp
                    </a>
                    <Link href={`/book-consultation?advisor=${member.slug}`}>
                      <Button variant="primary-red" size="sm" className="font-bold text-xs py-1.5 px-2.5">
                        Consult
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Client Assurance */}
        <div className="p-8 rounded-2xl bg-navy-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 mb-16 shadow-lg">
          <div className="flex items-center gap-4">
            <ShieldCheck className="w-8 h-8 text-brand-green-400 shrink-0" />
            <div>
              <h4 className="text-base font-bold text-white">Client Secrecy &amp; Compliance Commitment</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Our consultancy partners maintain strict statutory confidentiality, data security, and professional diligence across all tax and corporate filings.
              </p>
            </div>
          </div>
          <Link href="/book-consultation">
            <Button variant="primary-red" size="md" className="font-bold shrink-0">
              Schedule Consultation
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
