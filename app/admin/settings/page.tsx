"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Building2,
  CreditCard,
  Cloud,
  ShieldCheck,
  Save,
  RefreshCw,
  CheckCircle2,
  FileCheck,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>({
    firm_name: "",
    icai_firm_reg: "",
    gstin: "",
    pan: "",
    primary_email: "",
    compliance_email: "",
    phone: "",
    head_office: "",
    bank_name: "",
    bank_account_no: "",
    bank_ifsc: "",
    invoice_prefix: "INV-2026-",
    default_tax_rate: 18,
    currency: "INR (₹)",
    r2_storage_bucket: "webintax-documents-prod",
    r2_status: "CONNECTED",
    mfa_enforced: true,
    session_timeout_minutes: 60,
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 4000);
      } else {
        alert(data.error || "Failed to save settings");
      }
    } catch (err) {
      console.error("Error saving settings:", err);
      alert("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-navy-50 text-navy-950 border border-navy-100">
              <Settings className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Practice Configuration & Firm Settings</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Statutory registration details, GST invoicing defaults, banking, and Cloudflare R2 vaults
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {savedSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              Settings Saved
            </span>
          )}
          <button
            onClick={fetchSettings}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Reload settings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
          Loading practice parameters...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6 text-xs font-semibold">
          {/* Section 1: Firm Legal Identity */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-brand-red-600" />
              <h2 className="text-sm font-extrabold text-navy-950">Chartered Accountancy Practice Identity</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 mb-1">Firm Legal Name</label>
                <input
                  type="text"
                  value={settings.firm_name}
                  onChange={(e) => setSettings({ ...settings, firm_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">ICAI Firm Registration Number (FRN)</label>
                <input
                  type="text"
                  value={settings.icai_firm_reg}
                  onChange={(e) => setSettings({ ...settings, icai_firm_reg: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Firm GSTIN</label>
                <input
                  type="text"
                  value={settings.gstin}
                  onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Firm PAN</label>
                <input
                  type="text"
                  value={settings.pan}
                  onChange={(e) => setSettings({ ...settings, pan: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-slate-600 mb-1">Head Office Registered Address</label>
                <input
                  type="text"
                  value={settings.head_office}
                  onChange={(e) => setSettings({ ...settings, head_office: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Billing & Banking Credentials */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-navy-950">Invoicing & Banking Details for Client Remittance</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-600 mb-1">Primary Bank Name</label>
                <input
                  type="text"
                  value={settings.bank_name}
                  onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Current Account Number</label>
                <input
                  type="text"
                  value={settings.bank_account_no}
                  onChange={(e) => setSettings({ ...settings, bank_account_no: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Bank IFSC Code</label>
                <input
                  type="text"
                  value={settings.bank_ifsc}
                  onChange={(e) => setSettings({ ...settings, bank_ifsc: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Invoice Prefix</label>
                <input
                  type="text"
                  value={settings.invoice_prefix}
                  onChange={(e) => setSettings({ ...settings, invoice_prefix: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Default GST Rate (%)</label>
                <input
                  type="number"
                  value={settings.default_tax_rate}
                  onChange={(e) => setSettings({ ...settings, default_tax_rate: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Operating Currency</label>
                <input
                  type="text"
                  value={settings.currency}
                  disabled
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Cloudflare R2 Vault & Security */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Cloud className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-extrabold text-navy-950">Document Storage (Cloudflare R2) & Security Controls</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 mb-1">Encrypted R2 Bucket Name</label>
                <input
                  type="text"
                  value={settings.r2_storage_bucket}
                  onChange={(e) => setSettings({ ...settings, r2_storage_bucket: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Cloudflare R2 Connection Status</label>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <span className="font-mono text-emerald-800 text-xs font-bold">Encrypted Zero-Egress Storage</span>
                  <span className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    CONNECTED
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Save Bar */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving Configuration..." : "Save Practice Settings"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
