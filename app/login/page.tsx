"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  Building2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WebintaxLogo } from "@/components/ui/webintax-logo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/client-portal";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
          portalType: "client",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid email or password.");
      }

      // Route to destination or client portal
      const targetUrl = next.startsWith("/") ? next : data.redirectUrl || "/client-portal";
      router.push(targetUrl);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClient = () => {
    setEmail("client.techcorp@webintax.com");
    setPassword("ClientSecurePass@2026");
  };

  return (
    <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/60 rounded-2xl border border-slate-200 sm:px-10">
      {/* Portal Badge */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-navy-900" />
          <span className="text-xs font-bold uppercase tracking-wider text-navy-950">
            Client Vault Login
          </span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          256-Bit SSL
        </span>
      </div>

      {/* Demo Quick Fill */}
      <div className="mb-5 p-3 rounded-xl bg-gradient-to-r from-navy-50 to-slate-100 border border-navy-100/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-navy-950">
          <Sparkles className="w-3.5 h-3.5 text-brand-red-600" />
          <span>Quick Demo Fill:</span>
        </div>
        <button
          type="button"
          onClick={handleDemoClient}
          className="text-[10px] font-bold px-2.5 py-1 rounded bg-white text-navy-900 hover:bg-navy-50 border border-slate-200 transition-colors shadow-2xs cursor-pointer"
        >
          Fill Demo Client Credentials
        </button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-in fade-in-50">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Login Form */}
      <form className="space-y-4" onSubmit={handleLogin}>
        <div>
          <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-1.5">
            Registered Email Address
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
              placeholder="name@company.com"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-900 focus:border-navy-900 transition-all placeholder:text-slate-400 text-charcoal-900"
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
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <KeyRound className="w-4 h-4" />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-navy-900 focus:border-navy-900 transition-all placeholder:text-slate-400 text-charcoal-900"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary-navy"
          size="lg"
          disabled={loading}
          className="w-full justify-center gap-2 mt-2 shadow-md cursor-pointer"
        >
          {loading ? (
            <span>Verifying Credentials...</span>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Access Client Vault</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>

      {/* Footer Navigation */}
      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col items-center gap-3">
        <p className="text-xs text-charcoal-600">
          New to WEBINTAX?{" "}
          <Link href="/register" className="font-bold text-navy-950 hover:text-brand-red-600 transition-colors">
            Register Entity Account
          </Link>
        </p>

        <div className="pt-2 border-t border-slate-100 w-full text-center">
          <Link
            href="/admin/login"
            className="text-xs font-bold text-slate-500 hover:text-navy-900 transition-colors inline-flex items-center gap-1"
          >
            <span>Are you a Chartered Accountant or Staff member?</span>
            <span className="text-brand-red-600 underline">Staff Sign In</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-green-600" />
          <span>Encrypted Session Cookies • SOC-2 Certified Auth</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-[radial-gradient(#002B49_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex flex-col items-center mb-6">
          <WebintaxLogo size="lg" href="/" showTagline={true} />
          <span className="text-[10px] font-semibold text-charcoal-500 tracking-wider uppercase mt-2">
            SECURE CLIENT PORTAL
          </span>
          <p className="mt-3 text-xs sm:text-sm text-charcoal-600 text-center font-medium">
            Sign in to access your tax filings, encrypted documents, and advisory suite.
          </p>
        </div>

        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading sign in...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
