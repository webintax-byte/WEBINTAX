"use client";

import React from "react";
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  Receipt,
} from "lucide-react";


interface Invoice {
  id: string;
  invoiceNumber: string;
  serviceDescription: string;
  date: string;
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  status: "PAID" | "PENDING";
  paymentMethod: string;
}

const INVOICES: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV-2026-0841",
    serviceDescription: "Monthly Bookkeeping & GST Filing Retainer — Feb 2026",
    date: "28 Feb 2026",
    baseAmount: 7500,
    gstAmount: 1350,
    totalAmount: 8850,
    status: "PAID",
    paymentMethod: "Razorpay (UPI / NetBanking)",
  },
  {
    id: "inv-2",
    invoiceNumber: "INV-2026-0722",
    serviceDescription: "ITR-5 Advance Advisory, Computation & Audit Preparation",
    date: "15 Feb 2026",
    baseAmount: 12000,
    gstAmount: 2160,
    totalAmount: 14160,
    status: "PAID",
    paymentMethod: "NEFT / RTGS Direct Transfer",
  },
  {
    id: "inv-3",
    invoiceNumber: "INV-2026-0610",
    serviceDescription: "LLP Annual Compliance Package (Form 11 & Form 8 MCA Filing)",
    date: "10 Jan 2026",
    baseAmount: 9500,
    gstAmount: 1710,
    totalAmount: 11210,
    status: "PAID",
    paymentMethod: "Corporate Credit Card",
  },
  {
    id: "inv-4",
    invoiceNumber: "INV-2026-0902",
    serviceDescription: "Monthly Bookkeeping & GST Filing Retainer — Mar 2026",
    date: "15 Mar 2026",
    baseAmount: 7500,
    gstAmount: 1350,
    totalAmount: 8850,
    status: "PENDING",
    paymentMethod: "Due upon generation",
  },
];

export default function ClientInvoicesPage() {
  const totalPaid = INVOICES.filter((i) => i.status === "PAID").reduce((sum, i) => sum + i.totalAmount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">
            <CreditCard className="w-4 h-4 text-brand-red-600" />
            <span>Billing & Financial Records</span>
          </div>
          <h1 className="text-2xl font-black text-navy-950 tracking-tight">
            Tax Invoices & Payment Receipts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            All invoices include full GST Input Tax Credit (ITC) eligibility for TechCorp Solutions LLP (GSTIN: 27AABCT1332L1Z5).
          </p>
        </div>

        <div className="text-right bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Total Invoiced (FY25-26)
          </div>
          <div className="text-xl font-black text-navy-950 mt-0.5">
            ₹{totalPaid.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-navy-900" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-navy-950">
              Generated GST Tax Invoices
            </h2>
          </div>
          <span className="text-xs text-slate-500">18% GST (CGST 9% + SGST 9%) Breakdown</span>
        </div>

        <div className="divide-y divide-slate-100">
          {INVOICES.map((inv) => (
            <div
              key={inv.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-950 bg-slate-100 px-2 py-0.5 rounded">
                    {inv.invoiceNumber}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">• {inv.date}</span>
                  {inv.status === "PAID" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Paid
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3" />
                      Pending Payment
                    </span>
                  )}
                </div>

                <div className="text-sm font-bold text-navy-950 mt-1.5">
                  {inv.serviceDescription}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Mode: {inv.paymentMethod} • Base: ₹{inv.baseAmount.toLocaleString("en-IN")} + GST: ₹{inv.gstAmount.toLocaleString("en-IN")}
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="text-right">
                  <div className="text-base font-black text-navy-950">
                    ₹{inv.totalAmount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-brand-green-700 font-bold">100% ITC Eligible</div>
                </div>

                <button
                  type="button"
                  onClick={() => alert(`Downloading GST Invoice ${inv.invoiceNumber} with Digital CA Signature...`)}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-navy-900 transition-colors cursor-pointer"
                  title="Download Tax Invoice"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
