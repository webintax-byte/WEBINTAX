import React from "react";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — WEBINTAX | Bank-Grade Data Security & Client Confidentiality",
  description:
    "WEBINTAX's formal privacy policy explaining how client financial records, PAN, and tax documents are protected using bank-grade AES-256 encryption.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 my-6 shadow-sm space-y-8">
          <div className="space-y-3 border-b border-slate-200 pb-6">
            <Badge variant="navy" size="md">
              Data Protection & Privacy
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
              WEBINTAX Privacy Policy
            </h1>
            <p className="text-xs text-slate-500">
              Last Updated: January 1, 2026 • Compliant with the Information Technology Act, 2000 and Digital Personal Data Protection Act (DPDP).
            </p>
          </div>

          <div className="space-y-6 text-sm text-charcoal-700 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">1. Commitment to Client Confidentiality</h2>
              <p>
                WEBINTAX Advisory Technologies Private Limited (&ldquo;WEBINTAX&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) operates an integrated technology and financial consultancy platform. We recognize the profoundly sensitive nature of corporate balance sheets, individual tax returns, PAN cards, bank statements, and personal identity records entrusted to us. We adhere to the strictest fiduciary confidentiality standards and statutory obligations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">2. Categories of Information We Collect</h2>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm pl-2">
                <li><strong>Identity Information:</strong> Full name, date of birth, PAN (Permanent Account Number), Aadhaar number (handled via UIDAI masked protocols), and Director Identification Number (DIN).</li>
                <li><strong>Business & Corporate Information:</strong> Company name, CIN, registered office address, GSTIN, MOA/AOA, and partner cap tables.</li>
                <li><strong>Financial & Tax Records:</strong> Bank statements, Form 16, Form 26AS, Annual Information Statement (AIS), balance sheets, P&L statements, and invoices.</li>
                <li><strong>Contact Information:</strong> Official email address, telephone numbers, and authorized director details.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">3. Storage Architecture & Bank-Grade Security</h2>
              <div className="p-4 rounded-xl bg-navy-50 border border-navy-200 flex items-start gap-3">
                <Lock className="w-5 h-5 text-brand-green-600 shrink-0 mt-0.5" />
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  <strong>Zero Document Binaries in Relational Database:</strong> All document binaries and financial statement PDFs are encrypted at rest using AES-256 standards in private Cloudflare R2 storage lockers. Files are accessible only through short-lived cryptographic pre-signed URLs generated strictly for authenticated users. All network transmissions are enforced over TLS 1.3 encryption.
                </p>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">4. Use of Information & Professional Privilege</h2>
              <p>
                Collected documents are utilized solely for the performance of statutory services requested by the client, including:
              </p>
              <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm pl-2">
                <li>Computation and filing of Income Tax Returns with the Central Board of Direct Taxes (CBDT).</li>
                <li>Filing of monthly and annual GST returns with the Goods and Services Tax Network (GSTN).</li>
                <li>Submission of corporate charter applications and annual RoC filings with the Ministry of Corporate Affairs (MCA).</li>
                <li>Drafting legal responses to regulatory scrutiny notices under the supervision of practicing Chartered Accountants and Company Secretaries.</li>
              </ul>
              <p className="font-semibold text-navy-950 pt-1">
                We strictly never sell, license, rent, or trade your personal or financial data to third-party marketing brokers or credit lead aggregators.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">5. Data Retention and Erasure Rights</h2>
              <p>
                In compliance with the Companies Act, 2013 and the Income Tax Act, 1961, statutory records and audit working papers are retained for the mandatory statutory period (up to 8 financial years). Upon written request following the lapse of statutory obligations, clients may request complete digital purging of archival working files from our storage vaults.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-navy-950">6. Grievance Officer & Contact</h2>
              <p>
                For data protection inquiries or to exercise your statutory rights under Indian data protection legislation, contact our designated Grievance Officer:
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p><strong>Grievance & Privacy Officer:</strong> Compliance Legal Directorate</p>
                <p><strong>Email:</strong> info@webintax.com • Audit@webintax.com</p>
                <p><strong>Address:</strong> #31 & #33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu</p>
                <p><strong>Phone:</strong> +91 9087 632001</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
