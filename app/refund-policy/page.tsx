import React from "react";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";


export const metadata: Metadata = {
  title: "Refund & Cancellation Policy — WEBINTAX | Fair & Transparent Terms",
  description:
    "Read WEBINTAX's refund and cancellation guidelines for professional taxation, company incorporation, and accounting retainers.",
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Refund & Cancellation Policy" }]} />

        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 my-6 shadow-sm space-y-8">
          <div className="space-y-3 border-b border-slate-200 pb-6">
            <Badge variant="navy" size="md">
              Fair Service Assurance
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
              Refund & Cancellation Policy
            </h1>
            <p className="text-xs text-slate-500">
              Last Updated: January 1, 2026 • Clear standards for professional service refunds and government challans.
            </p>
          </div>

          <div className="space-y-6 text-sm text-charcoal-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">1. Overview of Refund Policy</h2>
              <p>
                At WEBINTAX, we strive for complete satisfaction and compliance excellence across every engagement. Because our services involve professional dedicated time by qualified tax and business consultants and statutory payments to government portals, our refund terms are structured as follows:
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-navy-950">2. Professional Fee Refund Guidelines</h2>
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <h4 className="text-sm font-bold text-navy-950">Case A: Cancellation Before Work Commences</h4>
                  <p className="text-xs text-charcoal-600">
                    If you submit a cancellation request within 24 hours of booking and prior to document review or drafting by our advisory team, you are entitled to a <strong>100% full refund</strong> of professional fees.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <h4 className="text-sm font-bold text-navy-950">Case B: Cancellation During Preparation or Drafting</h4>
                  <p className="text-xs text-charcoal-600">
                    If document review, tax computation, or MOA/AOA drafting has commenced, a nominal professional handling fee (up to 25% of the package fee) will be deducted to compensate for hours incurred, and the balance will be refunded.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <h4 className="text-sm font-bold text-navy-950">Case C: Statutory Government Portal Filings</h4>
                  <p className="text-xs text-charcoal-600">
                    Once a return, form, or incorporation petition has been successfully transmitted to the government portal (MCA, GSTN, CBDT, or IP India), professional fees are deemed fully earned and cannot be refunded.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">3. Government Statutory Fees & Stamp Duty</h2>
              <p>
                Statutory fees (e.g. MCA name reservation fees, RoC incorporation stamp duty, GST challans, trademark application fees) paid directly to the government treasury are <strong>strictly non-refundable</strong> once generated and processed by government gateways, as government departments do not entertain refund claims.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">4. Processing Timeline & Method</h2>
              <p>
                Approved refunds are processed to the original payment source (bank account, UPI, or credit card) within <strong>5 to 7 business days</strong> from the date of approval. You will receive a formal confirmation receipt via email and SMS.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">5. How to Request a Refund</h2>
              <p>
                To initiate a cancellation or refund inquiry, send an email to <a href="mailto:billing@webintax.com" className="text-brand-red-600 font-semibold underline">billing@webintax.com</a> quoting your Service Request ID and registered mobile number. Our Billing & Client Relations team will review your case within 24 business hours.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
