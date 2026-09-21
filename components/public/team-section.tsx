"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { TEAM_MEMBERS } from "@/lib/constants/team-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function TeamSection() {
  return (
    <section id="team" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Practice Leadership
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Certified Chartered Accountants & Legal Partners
          </h2>
          <p className="text-base text-charcoal-600">
            Every consultation, tax computation, and statutory filing at WEBINTAX is led by qualified fellows and members of ICAI and ICSI.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Profile Header Block */}
                <div className="bg-navy-950 p-6 text-white text-center relative">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-navy-800 to-navy-700 border-2 border-navy-600 text-white font-black text-2xl flex items-center justify-center mx-auto shadow-md">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <h3 className="text-base font-bold text-white mt-3">
                    {member.name}
                  </h3>
                  <p className="text-[11px] text-brand-red-400 font-semibold mt-0.5">
                    {member.designation}
                  </p>
                  {member.membershipNumber && (
                    <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-navy-900 text-slate-300 border border-navy-700">
                      {member.membershipNumber}
                    </span>
                  )}
                </div>

                {/* Profile Content */}
                <div className="p-5 space-y-3.5">
                  <div className="flex flex-wrap gap-1">
                    {member.qualifications.map((q, qIdx) => (
                      <span
                        key={qIdx}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-50 text-navy-900 border border-navy-200"
                      >
                        {q}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-charcoal-600 line-clamp-3 leading-relaxed">
                    {member.bio}
                  </p>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Practice Focus:
                    </span>
                    <ul className="space-y-1 text-xs text-charcoal-700">
                      {member.practiceAreas.slice(0, 2).map((area, aIdx) => (
                        <li key={aIdx} className="line-clamp-1 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-red-600 shrink-0" />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Profile Footer */}
              <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between gap-2">
                <Link
                  href={`/team/${member.slug}`}
                  className="text-xs font-bold text-navy-900 hover:text-brand-red-600 transition-colors"
                >
                  View Profile &rarr;
                </Link>
                <Link href={`/book-consultation?advisor=${member.slug}`}>
                  <Button variant="outline-navy" size="sm" className="font-semibold text-xs">
                    Book Call
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Regulatory Ethics Assurance */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-charcoal-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-brand-green-600 shrink-0" />
            <span>
              <strong>Professional Standard:</strong> All chartered accountants on the WEBINTAX platform hold active Certificates of Practice (COP) and strictly adhere to the Code of Ethics established by ICAI & ICSI.
            </span>
          </div>
          <Link href="/team" className="font-bold text-navy-900 hover:text-brand-red-600 shrink-0">
            Meet the Complete Practice Team &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
