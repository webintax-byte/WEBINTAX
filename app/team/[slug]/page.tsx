import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { TEAM_MEMBERS } from "@/lib/constants/team-data";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  CheckCircle2,
  Award,
  ArrowRight,
  Briefcase,
  Phone,
  Mail,
} from "lucide-react";

interface TeamMemberProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return TEAM_MEMBERS.map((m) => ({
    slug: m.slug,
  }));
}

export async function generateMetadata({ params }: TeamMemberProps): Promise<Metadata> {
  const { slug } = await params;
  const member = TEAM_MEMBERS.find((m) => m.slug === slug);
  if (!member) {
    return { title: "Advisor Not Found — WEBINTAX" };
  }

  return {
    title: `${member.name} (${member.designation}) — WEBINTAX`,
    description: member.bio,
  };
}

export default async function TeamMemberDetailPage({ params }: TeamMemberProps) {
  const { slug } = await params;
  const member = TEAM_MEMBERS.find((m) => m.slug === slug);

  if (!member) {
    notFound();
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Our Team", href: "/team" },
            { label: member.name },
          ]}
        />

        {/* Profile Header */}
        <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 my-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-navy-800 to-navy-700 border-2 border-navy-600 text-white font-black text-3xl sm:text-4xl flex items-center justify-center shrink-0 shadow-lg">
              {member.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {member.membershipNumber && (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-navy-800 text-slate-200 border border-navy-700">
                    {member.membershipNumber}
                  </span>
                )}
                <span className="text-xs text-brand-green-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-brand-green-400 animate-pulse" />
                  Active Practice Partner
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {member.name}
              </h1>
              <p className="text-sm sm:text-base text-brand-red-400 font-bold">
                {member.designation}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {member.qualifications.map((q, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-navy-900 text-slate-300 border border-navy-800"
                  >
                    {q}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16">
          {/* Main Info */}
          <div className="lg:col-span-8 space-y-8">
            {/* Biography */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-navy-950">Professional Biography</h2>
              <p className="text-sm text-charcoal-700 leading-relaxed">
                {member.bio}
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-charcoal-700">
                <strong>Primary Specialization:</strong> {member.specialization}
              </div>
            </div>

            {/* Practice Areas */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-navy-950 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-red-600" />
                Practice Areas & Specializations
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {member.practiceAreas.map((area, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-700 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                    <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0 mt-0.5" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience Highlights */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-navy-950 flex items-center gap-2">
                <Award className="w-5 h-5 text-navy-900" />
                Career & Advisory Highlights
              </h2>
              <div className="space-y-2.5 pt-2">
                {member.experienceHighlights.map((hl, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-charcoal-700">
                    <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Action Box */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-md space-y-5">
              <h3 className="text-lg font-bold text-navy-950">
                Book a Direct Advisory Call
              </h3>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Connect directly with {member.name} to discuss corporate restructuring, tax appeals, GST scrutiny, or fractional CFO advisory.
              </p>

              <div className="space-y-2 text-xs text-charcoal-700 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-green-600 shrink-0" />
                  <span>Confidential Advisory Session</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-green-600 shrink-0" />
                  <span>Direct Partner Engagement</span>
                </div>
              </div>

              {/* Direct Contact Details */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-green-600 shrink-0" />
                  <a href={`tel:${member.phone.replace(/[^0-9]/g, "")}`} className="font-semibold text-slate-800 hover:text-navy-900">
                    {member.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-red-600 shrink-0" />
                  <a href={`mailto:${member.email}`} className="font-semibold text-slate-800 hover:text-navy-900 truncate">
                    {member.email}
                  </a>
                </div>
                {member.secondaryEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <a href={`mailto:${member.secondaryEmail}`} className="text-slate-600 hover:text-navy-900 truncate">
                      {member.secondaryEmail}
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-2 space-y-2">
                <Link href={`/book-consultation?advisor=${member.slug}`} className="block">
                  <Button variant="primary-red" size="lg" className="w-full font-bold shadow-md">
                    <span>Schedule Consultation</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>

                <a
                  href={`https://wa.me/${member.phone.replace(/[^0-9]/g, "")}?text=Hello%20${encodeURIComponent(
                    member.name
                  )}%2C%20I%20would%20like%20to%20consult%20regarding%20WEBINTAX%20advisory.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                >
                  <span>Connect via WhatsApp</span>
                </a>
              </div>

              {/* Official Visiting Card */}
              {member.cardImage && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Official Business Card
                  </div>
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                    <Image
                      src={member.cardImage}
                      alt={`${member.name} Business Card`}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
