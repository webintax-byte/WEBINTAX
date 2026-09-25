"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft, LogOut, Home, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
      router.refresh();
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-[radial-gradient(#002B49_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      <div className="max-w-md w-full text-center space-y-6 relative z-10 bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50">
        {/* Shield Icon */}
        <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-brand-red-600 shadow-xs">
          <ShieldAlert className="w-8 h-8" />
        </div>

        {/* Text */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
            HTTP 403 • FORBIDDEN
          </span>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight">
            Access Denied
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
            You are authenticated, but your account role does not have the required permissions to access this protected area.
          </p>
        </div>

        {/* Security Notice */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs text-charcoal-600 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-navy-900 shrink-0 mt-0.5" />
          <span>
            WEBINTAX uses strict server-side role verification. Client accounts cannot access internal staff administration, and staff accounts must access through the dedicated Staff Portal.
          </span>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-2">
          <Link href="/client-portal" className="block">
            <Button variant="primary-navy" size="md" className="w-full gap-2 justify-center">
              <ArrowLeft className="w-4 h-4" />
              <span>Go to Client Portal</span>
            </Button>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-300 text-xs font-bold text-charcoal-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-slate-500" />
            <span>Sign In with a Different Account</span>
          </button>

          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-950 transition-colors pt-2">
            <Home className="w-3.5 h-3.5" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
