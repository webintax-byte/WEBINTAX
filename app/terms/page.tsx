import React from "react";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";


export const metadata: Metadata = {
  title: "Terms of Service & Engagement Standards — WEBINTAX",
  description:
    "Terms of Service governing the use of the WEBINTAX platform and professional engagement for taxation, company registration, and accounting services.",
};

export default function TermsPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Terms of Service" }]} />

        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 my-6 shadow-sm space-y-8">
          <div className="space-y-3 border-b border-slate-200 pb-6">
            <Badge variant="navy" size="md">
              Legal Terms & Engagement Standards
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
              WEBINTAX Terms of Service
            </h1>
            <p className="text-xs text-slate-500">
              Effective Date: January 1, 2026 • Please read these terms carefully before engaging services on our platform.
            </p>
          </div>

          <div className="space-y-6 text-sm text-charcoal-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">1. Nature of the Platform & Regulatory Notice</h2>
              <p>
                WEBINTAX Advisory Technologies Private Limited (&ldquo;WEBINTAX&rdquo;) provides an enterprise technological infrastructure facilitating online regulatory filings, document aggregation, and compliance monitoring. Professional chartered accountancy, company secretarial, and legal advisory services are executed by independently enrolled and licensed professionals who hold active Certificates of Practice (COP) under the Chartered Accountants Act, 1949 and Company Secretaries Act, 1980.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">2. Client Representations & Warranties</h2>
              <p>
                When engaging WEBINTAX for company incorporation, tax computation, or GST filings, you represent and warrant that:
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm pl-2">
                <li>All documents, financial ledgers, bank statements, and identity proofs submitted are authentic, legally valid, and un-tampered.</li>
                <li>You have authorized WEBINTAX and assigned professionals to act on your behalf before government authorities including the Ministry of Corporate Affairs, Income Tax Department, and GSTN.</li>
                <li>You will provide timely OTP verifications (Aadhaar e-KYC, Director DIR-3 KYC, and DSC PINs) necessary to meet statutory deadlines.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">3. Fee Structure & Government Statutory Surcharges</h2>
              <p>
                WEBINTAX publishes fixed professional advisory fees for its standard packages. Unless explicitly bundled in an all-inclusive enterprise package, government statutory charges (such as RoC stamp duties, name reservation fees, PAN allocation fees, or trademark filing fees) are separate charges payable against official government challans.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">4. Limitation of Liability</h2>
              <p>
                While WEBINTAX exercises rigorous professional diligence and dual-CA scrutiny protocols:
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm pl-2">
                <li>WEBINTAX shall not be liable for penalties, interest, or rejections arising from false, incomplete, or delayed information provided by the client.</li>
                <li>WEBINTAX is not responsible for delays caused by government server outages (e.g. MCA V3 portal downtime or GSTN e-filing freezes).</li>
                <li>Total aggregate liability for any proven operational defect is strictly limited to the professional fee received for the specific service in question.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">5. Governing Law & Dispute Resolution</h2>
              <p>
                These Terms of Service are governed by the laws of India. Any dispute arising out of or in connection with this agreement shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
