import React from "react";
import { MousePointerClick, ShieldCheck, UserCheck, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function WorkflowSteps() {
  const steps = [
    {
      stepNumber: "01",
      icon: <MousePointerClick className="w-6 h-6 text-navy-900" />,
      title: "Select Service & Fixed Quote",
      description:
        "Choose from 50+ tax, legal, or registration packages. View 100% transparent pricing with zero surprise government fee additions.",
    },
    {
      stepNumber: "02",
      icon: <ShieldCheck className="w-6 h-6 text-brand-red-600" />,
      title: "Encrypted Document Vault Upload",
      description:
        "Upload required PAN, Aadhaar, bank statements, or invoices directly to your secure 256-bit AES encrypted client locker.",
    },
    {
      stepNumber: "03",
      icon: <UserCheck className="w-6 h-6 text-brand-green-600" />,
      title: "Dedicated CA / CS Scrutiny",
      description:
        "An experienced Chartered Accountant examines computations, cross-checks AIS/26AS, drafts legal charters, and confirms accuracy.",
    },
    {
      stepNumber: "04",
      icon: <CheckCircle2 className="w-6 h-6 text-navy-900" />,
      title: "Govt Filing & Live Tracking",
      description:
        "Form submitted with MCA, Income Tax, GST, or Trademark Registry. Download your official Certificate, ARN, and Challan anytime.",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <Badge variant="navy" size="md">
            Streamlined 4-Step Process
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            How WEBINTAX Works
          </h2>
          <p className="text-base text-charcoal-600">
            Say goodbye to endless office visits and paperwork. Our digital platform makes compliance effortless from start to finish.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="relative p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Step Pill */}
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 shadow-2xs">
                    {step.icon}
                  </div>
                  <span className="text-3xl font-black text-slate-200">
                    {step.stepNumber}
                  </span>
                </div>

                <h3 className="text-base font-bold text-navy-950 mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-1 text-[11px] font-semibold text-navy-900">
                <span>Step {idx + 1} of 4</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
