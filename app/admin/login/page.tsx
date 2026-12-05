"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldAlert,
  Mail,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Briefcase,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WebintaxLogo } from "@/components/ui/webintax-logo";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          portalType: "staff",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid staff credentials.");
      }

      const targetUrl = next.startsWith("/") ? next : data.redirectUrl || "/admin/dashboard";
      router.push(targetUrl);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white py-8 px-6 shadow-2xl shadow-navy-950/20 rounded-2xl border border-slate-200 sm:px-10">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-brand-red-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-navy-950">
            Staff Terminal
          </span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-red-950 text-brand-red-400 border border-brand-red-800 uppercase">
          Internal Only
        </span>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-in fade-in-50">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form */}
      <form className="space-y-4" onSubmit={handleLogin}>
        <div>
          <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
            Staff Corporate Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@webintax.com"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-red-600 focus:border-brand-red-600 transition-all placeholder:text-slate-400 text-charcoal-900"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-brand-red-600 hover:text-brand-red-700"
            >
              Reset?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-red-600 focus:border-brand-red-600 transition-all placeholder:text-slate-400 text-charcoal-900"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-charcoal-700 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary-red"
          size="lg"
          disabled={loading}
          className="w-full justify-center gap-2 mt-2 shadow-md cursor-pointer font-bold"
        >
          {loading ? (
            <span>Verifying Staff Credentials...</span>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Enter Admin Console</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>

      {/* Footer */}
      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col items-center gap-3">
        <p className="text-xs text-charcoal-500 text-center">
          Strict database-level audit active. Internal staff access is monitored and logged in compliance with data privacy standards.
        </p>

        <div className="pt-1 flex flex-col items-center gap-2">
          <Link
            href="/login"
            className="text-xs font-bold text-navy-950 hover:text-brand-red-600 transition-colors"
          >
            ← Looking for Client Portal Login?
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-navy-950 transition-colors inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md hover:bg-slate-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go back to Homepage</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-red-600" />
          <span>Server-Side Role Guard Active</span>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-[radial-gradient(#C8102E_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      {/* Top Left Go Back button */}
      <div className="absolute top-5 left-4 sm:top-6 sm:left-8 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-navy-900/90 hover:bg-navy-900 border border-navy-800 shadow-xs hover:shadow-md transition-all group backdrop-blur-xs"
        >
          <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 group-hover:text-brand-red-400 transition-all" />
          <span>Back to Website</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex flex-col items-center mb-6">
          <WebintaxLogo size="lg" variant="light" href="/" showTagline={true} />
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-2">
            MANAGEMENT TERMINAL
          </span>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldAlert className="w-4 h-4 text-brand-red-500" />
            <span>Authorized Consultants & Staff</span>
          </div>
        </div>

        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading terminal...</div>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
