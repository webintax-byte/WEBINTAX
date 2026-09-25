import React from "react";
import {
  UserCheck2,
  LockKeyhole,
  Receipt,
  BellRing,
  Headphones,
  FileCheck2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function WhyChooseUs() {
  const advantages = [
    {
      icon: <UserCheck2 className="w-6 h-6 text-navy-900" />,
      title: "Dedicated Advisors vs Generic Bots",
      description:
        "Tax laws in India are nuanced. We combine modern cloud convenience with personalized review by experienced tax consultants, ensuring compliance accuracy and prompt filing.",
    },
    {
      icon: <Receipt className="w-6 h-6 text-brand-red-600" />,
      title: "100% Fixed & Transparent Fees",
      description:
        "What you see is what you pay. We provide clear breakdown between our professional advisory fees and statutory government ROC/GST/Trademark challan fees with zero hidden markups.",
    },
    {
      icon: <BellRing className="w-6 h-6 text-brand-green-600" />,
      title: "Zero-Penalty Due Date Shield",
      description:
        "Never miss a GST, Advance Tax, or MCA Annual Return deadline again. Our proactive compliance engine sends automated SMS, WhatsApp, and email alerts 15 days prior to due dates.",
    },
    {
      icon: <LockKeyhole className="w-6 h-6 text-navy-900" />,
      title: "Bank-Grade Document Vault",
      description:
        "Your sensitive financial statements and PAN/Aadhaar data are stored in AES-256 encrypted private cloud buckets. Accessible only via short-lived cryptographic tokens.",
    },
    {
      icon: <Headphones className="w-6 h-6 text-brand-red-600" />,
      title: "Dedicated Relationship Manager",
      description:
        "No call center queues. Every business account is assigned an exclusive Relationship Manager who coordinates your filing pipeline directly over phone and WhatsApp.",
    },
    {
      icon: <FileCheck2 className="w-6 h-6 text-brand-green-600" />,
      title: "All-in-One Multi-Entity Portal",
      description:
        "Manage multiple companies, GSTINs, or family ITRs from a single unified client dashboard with real-time filing stages and downloadable certificates.",
    },
  ];

  return (
    <section id="why-us" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            The WEBINTAX Advantage
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Why India&apos;s High-Growth Businesses Trust WEBINTAX
          </h2>
          <p className="text-base text-charcoal-600">
            We bridge the gap between traditional offline office visits and faceless automated software, offering personalized tax and business consultancy at digital speed.
          </p>
        </div>

        {/* 6 Grid items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {advantages.map((adv, idx) => (
            <div
              key={idx}
              className="p-7 rounded-2xl bg-slate-50/60 border border-slate-200/80 hover:bg-white hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center mb-5">
                  {adv.icon}
                </div>
                <h3 className="text-base font-bold text-navy-950 mb-2">
                  {adv.title}
                </h3>
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  {adv.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
