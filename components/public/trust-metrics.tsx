import React from "react";
import { Building2, Award, TrendingUp, Users } from "lucide-react";

export function TrustMetrics() {
  const highlights = [
    {
      icon: <Building2 className="w-6 h-6 text-navy-900" />,
      title: "Professional Tax Advisory",
      label: "Tax & Business Support",
      subtext: "Comprehensive advisory for direct and indirect taxation, GST filing, and company setup",
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-brand-green-600" />,
      title: "Direct Portal Filing",
      label: "MCA & GSTN Integrated",
      subtext: "100% paperless electronic submission with instant statutory acknowledgments",
    },
    {
      icon: <Users className="w-6 h-6 text-brand-red-600" />,
      title: "Zero Hidden Fees",
      label: "All-Inclusive Pricing",
      subtext: "Clear separation of government statutory fees and professional charges",
    },
    {
      icon: <Award className="w-6 h-6 text-navy-900" />,
      title: "Confidential & Secure",
      label: "256-Bit Encrypted Vault",
      subtext: "Bank-grade client data protection with zero document binaries stored in DB",
    },
  ];

  return (
    <section className="bg-white py-12 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all duration-200"
            >
              <div className="p-2.5 rounded-lg bg-white border border-slate-200/60 shadow-xs inline-flex mb-3">
                {item.icon}
              </div>
              <div className="text-lg font-extrabold text-navy-950 tracking-tight">
                {item.title}
              </div>
              <div className="text-xs font-bold text-brand-red-600 uppercase tracking-wider mt-1">
                {item.label}
              </div>
              <div className="text-xs text-charcoal-600 mt-1 leading-relaxed">
                {item.subtext}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
