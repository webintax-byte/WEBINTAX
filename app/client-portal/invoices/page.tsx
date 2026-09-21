"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  Receipt,
  IndianRupee,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  X,
  Printer,
  Eye,
  AlertTriangle,
  QrCode,
  Smartphone,
  Building,
  Check,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import Link from "next/link";
import InvoicePdfTemplate from "@/components/billing/invoice-pdf-template";

export default function ClientInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Pay Modal State
  const [payingInvoice, setPayingInvoice] = useState<any | null>(null);
  const [customPayAmount, setCustomPayAmount] = useState("");
  const [isPartialChoice, setIsPartialChoice] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [isProcessing, setIsProcessing] = useState(false);

  // View / PDF Modal State
  const [viewingInvoice, setViewingInvoice] = useState<any | null>(null);
  const [pdfPreviewInvoice, setPdfPreviewInvoice] = useState<any | null>(null);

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

  const openPayModal = (inv: any) => {
    setPayingInvoice(inv);
    const balance = Number(
      inv.balance_amount !== undefined ? inv.balance_amount : (inv.total_amount || inv.grand_total || 0) - (inv.paid_amount || 0)
    );
    setCustomPayAmount(String(balance > 0 ? balance : inv.total_amount || inv.grand_total));
    setIsPartialChoice(false);
  };

  const handlePayOnline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;

    setIsProcessing(true);
    try {
      const res = await fetch("/api/client/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoice_id: payingInvoice.id,
          payment_method: paymentMethod,
          amount: Number(customPayAmount),
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || "Payment successful! Verified tax receipt generated.");
        setPayingInvoice(null);
        fetchInvoices();
      } else {
        alert(data.error || "Payment processing failed");
      }
    } catch (err) {
      console.error("Error paying invoice:", err);
      alert("An error occurred during payment.");
    } finally {
      setIsProcessing(false);
    }
  };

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
                  const isFullyPaid = inv.status === "PAID" || balance <= 0;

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

                          {/* Pay Online */}
                          {!isFullyPaid && (
                            <button
                              onClick={() => openPayModal(inv)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm transition-all cursor-pointer whitespace-nowrap"
                            >
                              Pay Online
                            </button>
                          )}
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
                <p className="text-xs text-slate-500">Issued by WEBINTAX Chartered Accountants</p>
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
                  <h4 className="font-bold text-slate-900 mb-2">Remittance Receipts</h4>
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

      {/* PAY ONLINE MODAL (Supporting Full or Partial Settlement) */}
      {payingInvoice && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-navy-950">Pay Tax Invoice Online</h3>
                <p className="text-xs text-slate-500 font-mono">{payingInvoice.invoice_number}</p>
              </div>
              <button
                onClick={() => setPayingInvoice(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePayOnline} className="space-y-4 text-xs font-semibold">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Invoice Total:</span>
                  <span className="font-bold text-navy-950">
                    {formatINR(payingInvoice.total_amount || payingInvoice.grand_total)}
                  </span>
                </div>
                {Number(payingInvoice.paid_amount || 0) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Paid to Date:</span>
                    <span>- {formatINR(payingInvoice.paid_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-200 font-black text-sm">
                  <span>Balance Due:</span>
                  <span className="text-emerald-700">
                    {formatINR(
                      payingInvoice.balance_amount !== undefined
                        ? payingInvoice.balance_amount
                        : (payingInvoice.total_amount || payingInvoice.grand_total) - (payingInvoice.paid_amount || 0)
                    )}
                  </span>
                </div>
              </div>

              {/* Amount Option: Full vs Custom Partial */}
              <div>
                <label className="block text-slate-700 mb-1.5">Payment Option</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPartialChoice(false);
                      const bal = Number(
                        payingInvoice.balance_amount !== undefined
                          ? payingInvoice.balance_amount
                          : (payingInvoice.total_amount || payingInvoice.grand_total) - (payingInvoice.paid_amount || 0)
                      );
                      setCustomPayAmount(String(bal > 0 ? bal : payingInvoice.total_amount));
                    }}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                      !isPartialChoice
                        ? "bg-navy-950 text-white border-navy-950"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    Full Balance
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPartialChoice(true)}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${
                      isPartialChoice
                        ? "bg-navy-950 text-white border-navy-950"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    Partial Installment
                  </button>
                </div>

                {isPartialChoice && (
                  <div>
                    <label className="block text-slate-600 mb-1">Enter Installment Amount (₹) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={customPayAmount}
                      onChange={(e) => setCustomPayAmount(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 font-bold text-navy-950"
                    />
                  </div>
                )}
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-slate-700 mb-1.5">Select Instant Settlement Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "UPI", label: "UPI / QR", icon: Smartphone },
                    { id: "NET_BANKING", label: "NetBanking", icon: Building },
                    { id: "CREDIT_CARD", label: "Cards", icon: CreditCard },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                          paymentMethod === m.id
                            ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[10px] font-bold">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Simulated UPI QR / Bank verification box */}
              {paymentMethod === "UPI" && (
                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-emerald-200 shrink-0">
                    <QrCode className="w-8 h-8 text-emerald-700" />
                  </div>
                  <div className="text-[11px] text-slate-600">
                    <p className="font-bold text-emerald-950">VPA: webintax@hdfcbank</p>
                    <p className="text-[10px] text-slate-500">Scan via BHIM, GPay, PhonePe, or Paytm for instant receipt generation.</p>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayingInvoice(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || !customPayAmount || Number(customPayAmount) <= 0}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md disabled:opacity-50"
                >
                  {isProcessing
                    ? "Confirming Remittance..."
                    : `Settle ₹${Number(customPayAmount || 0).toLocaleString("en-IN")}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
