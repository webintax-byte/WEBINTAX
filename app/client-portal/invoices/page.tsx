"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  Receipt,
  IndianRupee,
  RefreshCw,
  X,
  Printer,
  Eye,
  AlertTriangle,
  MessageSquare,
  Phone,
  Mail,
  Check,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import Link from "next/link";

export default function ClientInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // View Modal State
  const [viewingInvoice, setViewingInvoice] = useState<any | null>(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/client/invoices");
      const data = await res.json();
      setInvoices(data.invoices || []);
    } catch (err) {
      console.error("Error loading client invoices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const totalOutstanding = invoices
    .filter((inv) => inv.status !== "PAID")
    .reduce((acc, inv) => {
      const bal = Number(
        inv.balance_amount !== undefined ? inv.balance_amount : (inv.total_amount || inv.grand_total || 0) - (inv.paid_amount || 0)
      );
      return acc + Math.max(0, bal);
    }, 0);

  const totalPaid = invoices.reduce(
    (acc, inv) => acc + Number(inv.paid_amount || (inv.status === "PAID" ? inv.total_amount || inv.grand_total : 0)),
    0
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Check className="w-3 h-3" /> PAID
          </span>
        );
      case "PARTIAL":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3 h-3" /> PARTIAL
          </span>
        );
      case "OVERDUE":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 animate-pulse">
            <AlertTriangle className="w-3 h-3" /> OVERDUE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" /> UNPAID
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <CreditCard className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Tax Invoices & Fee Notes</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Statutory GST e-invoices, itemized practice fee breakdowns, and instant settlement
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/client-portal/payments"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
          >
            <Receipt className="w-4 h-4 text-slate-500" />
            Payment Receipts History
          </Link>
          <button
            onClick={fetchInvoices}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh invoices"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Outstanding Balance</span>
            <IndianRupee className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(totalOutstanding)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">Pending statutory realization</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Total Settled to Date</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{formatINR(totalPaid)}</div>
          <div className="text-[11px] font-medium text-emerald-600 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            18% GST Input Tax Credit Eligible
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Total Invoices</span>
            <Clock className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{invoices.length} Bills</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">FY 2025-26 official tax invoices</div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Service Description</th>
                <th className="py-3.5 px-3 text-right">Taxable Subtotal</th>
                <th className="py-3.5 px-3 text-right">18% GST</th>
                <th className="py-3.5 px-3 text-right">Total Payable</th>
                <th className="py-3.5 px-3 text-right">Balance Due</th>
                <th className="py-3.5 px-3 text-center">Due Date</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-300" />
                    Loading billing ledger...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No invoices generated yet.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const total = Number(inv.total_amount || inv.grand_total || 0);
                  const paid = Number(inv.paid_amount || (inv.status === "PAID" ? total : 0));
                  const balance = Number(inv.balance_amount !== undefined ? inv.balance_amount : total - paid);
                  const sub = Number(inv.subtotal || inv.taxable_amount || total * 0.82);
                  const gst = Number(inv.total_tax || total * 0.18);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-navy-950">
                        {inv.invoice_number}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-navy-950">
                          {inv.notes || "Chartered Accountancy & Tax Advisory Mandate"}
                        </div>
                        {inv.items && inv.items.length > 0 && (
                          <div className="text-[10px] text-slate-400">
                            {inv.items.length} line item{inv.items.length > 1 ? "s" : ""}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-right text-slate-600">{formatINR(sub)}</td>
                      <td className="py-3.5 px-3 text-right text-slate-600">{formatINR(gst)}</td>
                      <td className="py-3.5 px-3 text-right font-black text-navy-950 text-sm">
                        {formatINR(total)}
                      </td>
                      <td className={`py-3.5 px-3 text-right font-bold ${balance > 0 ? "text-amber-700" : "text-slate-400"}`}>
                        {formatINR(Math.max(0, balance))}
                      </td>
                      <td className="py-3.5 px-3 text-center text-slate-500 whitespace-nowrap">
                        {inv.due_date || "Immediate"}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        {getStatusBadge(inv.status)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Modal */}
                          <button
                            onClick={() => setViewingInvoice(inv)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                            title="View Itemized Breakdown"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Print / Download Official PDF */}
                          <Link
                            href={`/client-portal/invoices/${inv.id}/print`}
                            target="_blank"
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-emerald-700 transition-colors cursor-pointer"
                            title="Download / Print Official PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </Link>

                          {/* View Details / Settle */}
                          <button
                            onClick={() => setViewingInvoice(inv)}
                            className="px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-[11px] shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                          >
                            View Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW DETAILS MODAL */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-navy-950 text-base">
                    {viewingInvoice.invoice_number}
                  </span>
                  {getStatusBadge(viewingInvoice.status)}
                </div>
                <p className="text-xs text-slate-500">Issued by WEBINTAX Tax & Business Consultancy</p>
              </div>
              <button
                onClick={() => setViewingInvoice(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Invoice Date</span>
                  <span className="font-medium text-slate-900">{viewingInvoice.invoice_date}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Due Date</span>
                  <span className="font-medium text-slate-900">{viewingInvoice.due_date}</span>
                </div>
              </div>

              {/* Payment Summary Box */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Payment Summary</span>
                  {getStatusBadge(viewingInvoice.status)}
                </div>
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-200/80 text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 block font-medium">Invoice Amount</span>
                    <span className="font-bold text-navy-950 text-xs">
                      {formatINR(viewingInvoice.total_amount || viewingInvoice.grand_total)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-medium">Amount Paid</span>
                    <span className="font-bold text-emerald-700 text-xs">
                      {formatINR(viewingInvoice.paid_amount || 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block font-medium">Balance Due</span>
                    <span className="font-bold text-navy-950 text-xs">
                      {formatINR(
                        viewingInvoice.balance_amount !== undefined
                          ? viewingInvoice.balance_amount
                          : (viewingInvoice.total_amount || viewingInvoice.grand_total || 0) - (viewingInvoice.paid_amount || 0)
                      )}
                    </span>
                  </div>
                </div>

                {viewingInvoice.status !== "PAID" && (
                  <>
                    <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200/70 text-amber-900 text-xs">
                      <p className="font-bold">
                        To make a payment or discuss your invoice, please contact WEBINTAX.
                      </p>
                      <p className="text-[11px] text-amber-800/90 mt-0.5">
                        Payment is handled manually. Please contact WEBINTAX directly to arrange settlement.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-xs transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Contact WEBINTAX
                      </Link>
                      <a
                        href={`https://wa.me/919087632001?text=${encodeURIComponent(
                          `Hi WEBINTAX, I would like to arrange payment for Invoice ${viewingInvoice.invoice_number}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        WhatsApp WEBINTAX
                      </a>
                      <a
                        href="tel:+919087632001"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors border border-slate-200"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call WEBINTAX
                      </a>
                    </div>
                  </>
                )}
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">Itemized Services</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                        <th className="py-2 px-3">Service</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(viewingInvoice.items || []).length === 0 ? (
                        <tr>
                          <td className="py-2.5 px-3 font-medium">
                            {viewingInvoice.notes || "Professional Advisory & Tax Retainer"}
                          </td>
                          <td className="py-2.5 px-2 text-center">1</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                            {formatINR(viewingInvoice.total_amount || viewingInvoice.grand_total)}
                          </td>
                        </tr>
                      ) : (
                        viewingInvoice.items.map((it: any, i: number) => (
                          <tr key={it.id || i}>
                            <td className="py-2.5 px-3 font-medium">{it.description}</td>
                            <td className="py-2.5 px-2 text-center">{it.quantity || 1}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                              {formatINR(it.total_amount)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment History */}
              {viewingInvoice.payments && viewingInvoice.payments.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-2">Remittance Receipts (Recorded Manually)</h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                          <th className="py-2 px-3">Receipt #</th>
                          <th className="py-2 px-2">Method</th>
                          <th className="py-2 px-3 text-right">Paid</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {viewingInvoice.payments.map((p: any) => (
                          <tr key={p.id}>
                            <td className="py-2 px-3 font-mono font-bold">{p.payment_number}</td>
                            <td className="py-2 px-2">{p.payment_method}</td>
                            <td className="py-2 px-3 text-right font-bold text-emerald-700">
                              {formatINR(p.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                href={`/client-portal/invoices/${viewingInvoice.id}/print`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                <Printer className="w-3.5 h-3.5" /> Official PDF Print View
              </Link>
              <button
                onClick={() => setViewingInvoice(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
