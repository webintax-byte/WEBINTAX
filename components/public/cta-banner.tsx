import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTABanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 py-16 lg:py-20 text-white">
      {/* Background glowing gradient accents */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-navy-800/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-brand-red-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-800/80 border border-navy-700 text-xs font-semibold text-brand-green-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>Transparent Pricing & Dedicated CA Verification</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
          Ready to Simplify Taxes and <br className="hidden sm:inline" />
          <span className="text-brand-red-500">Maximize Your Business Savings?</span>
        </h2>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Connect with our practicing Chartered Accountants and Company Secretaries today for prompt, compliant, and zero-penalty regulatory filings.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link href="/book-consultation">
            <Button
              variant="primary-red"
              size="xl"
              className="font-bold shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-transform"
            >
              <span>Book Free Consultation</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>

          <a
            href="https://wa.me/919087632001?text=Hello%20WEBINTAX%2C%20I%20would%20like%20to%20consult%20regarding%20tax%20and%20compliance%20services."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-lg transition-all"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
            <span>WhatsApp Us Directly</span>
          </a>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 border-t border-navy-800/80">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brand-green-400" />
            <span>Bank-Grade 256-Bit SSL Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-brand-green-400" />
            <span>Zero Hidden Surcharges Guaranteed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-brand-green-400" />
            <span>Qualified Chartered Accountants Network</span>
          </div>
        </div>
      </div>
    </section>
  );
}
