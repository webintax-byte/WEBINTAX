import React from "react";
import Link from "next/link";
import { ShieldCheck, Phone, Mail, MapPin, Lock, CheckCircle2 } from "lucide-react";
import WebintaxLogo from "@/components/ui/webintax-logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white border-t border-navy-800">
      {/* Top Banner inside Footer */}
      <div className="border-b border-navy-900 bg-navy-900/60 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-navy-800 flex items-center justify-center text-brand-green-500 shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">ISO 27001 Certified</h4>
                <p className="text-xs text-slate-400">Bank-grade 256-bit encryption for all documents</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-navy-800 flex items-center justify-center text-brand-red-500 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Partner &amp; Consultant Led</h4>
                <p className="text-xs text-slate-400">Guided by Co-Partners &amp; Advisory Team</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-navy-800 flex items-center justify-center text-brand-green-500 shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Zero Hidden Costs</h4>
                <p className="text-xs text-slate-400">Transparent all-inclusive statutory pricing</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-navy-800 flex items-center justify-center text-brand-red-500 shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Direct Partner Helpline</h4>
                <p className="text-xs text-slate-400">
                  <a href="tel:+919087632001" className="hover:text-white transition-colors">+91 9087 632001</a>
                  {" / "}
                  <a href="tel:+919345632001" className="hover:text-white transition-colors">+91 9345 632001</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <WebintaxLogo size="md" variant="light" href="/" />

            <p className="text-sm text-slate-300 leading-relaxed pr-4">
              WEBINTAX is a premier digital taxation and corporate advisory firm providing Income Tax, GST, ROC Company Registration, ESI & PF Payroll, and CMA Financial Appraisals.
            </p>

            <div className="pt-2 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-green-400 shrink-0" />
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <a href="tel:+919087632001" className="hover:text-white font-semibold">
                    +91 9087 632001 (Primary)
                  </a>
                  <span className="hidden sm:inline text-slate-500">•</span>
                  <a href="tel:+919345632001" className="hover:text-white font-semibold">
                    +91 9345 632001 (Secondary)
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-red-400 shrink-0" />
                <span>info@webintax.com • Audit@webintax.com</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <a
                    href="https://maps.app.goo.gl/Ku1Qsjr813fKkTJ98"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-white transition-colors block"
                  >
                    #31 & #33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu
                  </a>
                  <a
                    href="https://maps.app.goo.gl/Ku1Qsjr813fKkTJ98"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 mt-0.5"
                  >
                    <span>View on Google Maps &rarr;</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Col 1: Business Setup */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-navy-800 pb-2">
              Business Setup
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/services#srv_pvt_ltd" className="hover:text-brand-red-400 transition-colors">
                  Private Limited Company
                </Link>
              </li>
              <li>
                <Link href="/services#srv_llp" className="hover:text-brand-red-400 transition-colors">
                  LLP Registration
                </Link>
              </li>
              <li>
                <Link href="/services#srv_opc" className="hover:text-brand-red-400 transition-colors">
                  One Person Company (OPC)
                </Link>
              </li>
              <li>
                <Link href="/services#section_8" className="hover:text-brand-red-400 transition-colors">
                  Section 8 NGO / Trust
                </Link>
              </li>
              <li>
                <Link href="/services#startup_india" className="hover:text-brand-red-400 transition-colors">
                  Startup India DPIIT
                </Link>
              </li>
              <li>
                <Link href="/services#subsidiary" className="hover:text-brand-red-400 transition-colors">
                  Foreign Subsidiary Setup
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Tax & GST */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-navy-800 pb-2">
              Tax & GST
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/services#srv_gst_registration" className="hover:text-brand-red-400 transition-colors">
                  GST Registration
                </Link>
              </li>
              <li>
                <Link href="/services#srv_gst_filing" className="hover:text-brand-red-400 transition-colors">
                  Monthly GSTR-1 & 3B
                </Link>
              </li>
              <li>
                <Link href="/services#srv_itr_filing" className="hover:text-brand-red-400 transition-colors">
                  Expert ITR Filing
                </Link>
              </li>
              <li>
                <Link href="/services#srv_tax_audit" className="hover:text-brand-red-400 transition-colors">
                  Tax Audit u/s 44AB
                </Link>
              </li>
              <li>
                <Link href="/services#tds_quarterly" className="hover:text-brand-red-400 transition-colors">
                  TDS Return (24Q / 26Q)
                </Link>
              </li>
              <li>
                <Link href="/services#gst_notice" className="hover:text-brand-red-400 transition-colors">
                  GST Notice Legal Reply
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: MCA & IP */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-navy-800 pb-2">
              MCA & Trademarks
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/services#srv_mca_annual" className="hover:text-brand-red-400 transition-colors">
                  MCA Annual RoC Filing
                </Link>
              </li>
              <li>
                <Link href="/services#dir3_kyc" className="hover:text-brand-red-400 transition-colors">
                  Director DIR-3 KYC
                </Link>
              </li>
              <li>
                <Link href="/services#srv_trademark_reg" className="hover:text-brand-red-400 transition-colors">
                  Trademark Registration
                </Link>
              </li>
              <li>
                <Link href="/services#tm_objection" className="hover:text-brand-red-400 transition-colors">
                  Trademark Hearing Reply
                </Link>
              </li>
              <li>
                <Link href="/services#srv_msme_udyam" className="hover:text-brand-red-400 transition-colors">
                  Udyam MSME Registration
                </Link>
              </li>
              <li>
                <Link href="/services#srv_fssai" className="hover:text-brand-red-400 transition-colors">
                  FSSAI Food License
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Advisory & CFO */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-navy-800 pb-2">
              Advisory & Portals
            </h5>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/services#srv_virtual_cfo" className="hover:text-brand-red-400 transition-colors">
                  Virtual CFO Retainer
                </Link>
              </li>
              <li>
                <Link href="/services#srv_cloud_bookkeeping" className="hover:text-brand-red-400 transition-colors">
                  Cloud Bookkeeping
                </Link>
              </li>
              <li>
                <Link href="/book-consultation" className="hover:text-brand-red-400 transition-colors">
                  Book Tax Consultation
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-red-400 transition-colors">
                  Client Vault Login
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-brand-red-400 transition-colors">
                  Staff &amp; Admin Login
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-brand-red-400 transition-colors">
                  Our Advisory Team &amp; Partners
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-brand-red-400 transition-colors">
                  Compliance Calendar 2026
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-brand-red-400 transition-colors">
                  Pricing Schedule
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-12 pt-6 border-t border-navy-900 text-[11px] text-slate-400 leading-relaxed space-y-2">
          <p>
            <strong>Regulatory Disclaimer:</strong> WEBINTAX is a professional tax and business consultancy platform assisting individuals, startups, and enterprises with income tax returns, GST compliance, company registration, payroll, accounting support, and corporate documentation.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 pt-6 border-t border-navy-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div>
            &copy; {new Date().getFullYear()} WEBINTAX Advisory Technologies Private Limited. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/about" className="hover:text-white transition-colors">
              About Us
            </Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/refund-policy" className="hover:text-white transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
