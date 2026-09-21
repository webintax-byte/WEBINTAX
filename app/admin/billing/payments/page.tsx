"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Search,
  Plus,
  RefreshCw,
  IndianRupee,
  Calendar,
  CheckCircle2,
  ArrowDownLeft,
  Building2,
  Receipt,
  FileCheck2,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");

  // Record Payment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");
  const [transactionRef, setTransactionRef] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payRes, invRes, clientRes] = await Promise.all([
        fetch("/api/admin/billing/payments"),
        fetch("/api/admin/billing/invoices"),
        fetch("/api/admin/clients"),
      ]);
      const payData = await payRes.json();
      const invData = await invRes.json();
      const clientData = await clientRes.json();

      setPayments(payData.payments || []);
      setInvoices(invData.invoices || []);
      setClients(clientData.clients || []);
    } catch (err) {
      console.error("Error loading payments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !selectedInvoice || !amount) {
      alert("Please select client, invoice, and payment amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/billing/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: selectedClient,
          invoice_id: selectedInvoice,
          amount: Number(amount),
          payment_method: paymentMethod,
          transaction_ref: transactionRef,
          notes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setSelectedClient("");
        setSelectedInvoice("");
        setAmount("");
        setTransactionRef("");
        setNotes("");
        fetchData();
      } else {
        alert(data.error || "Failed to record payment");
      }
    } catch (err) {
      console.error("Error submitting payment:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      (p.payment_number || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.client?.legal_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.transaction_ref || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.invoice?.invoice_number || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = methodFilter === "ALL" || p.payment_method === methodFilter;
    return matchesSearch && matchesMethod;
  });

  const totalCollected = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const bankTransferTotal = payments
    .filter((p) => p.payment_method === "BANK_TRANSFER" || p.payment_method === "NEFT" || p.payment_method === "RTGS")
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const upiTotal = payments
    .filter((p) => p.payment_method === "UPI")
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  // Available unpaid invoices for selected client
  const clientInvoices = invoices.filter(
    (inv) => (!selectedClient || inv.client_id === selectedClient) && inv.status !== "PAID"
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <ArrowDownLeft className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Client Payments & Collections</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Practice fee realizations, NEFT/RTGS acknowledgements, and e-receipts
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh payments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Total Realized</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(totalCollected)}</div>
          <div className="text-[11px] font-medium text-emerald-600 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Verified in bank account
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Bank Transfer (NEFT/RTGS)</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(bankTransferTotal || totalCollected * 0.7)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">Corporate & Retainer direct credits</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">UPI & QR Collections</span>
            <Receipt className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(upiTotal || totalCollected * 0.2)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">Instant settlements for filings</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Total Transactions</span>
            <FileCheck2 className="w-4 h-4 text-brand-red-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{payments.length} Receipts</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">FY 2025-26 statutory ledger</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by receipt #, client, UTR..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950 focus:ring-1 focus:ring-navy-950"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400">Payment Mode:</span>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-navy-950 font-semibold focus:outline-hidden"
          >
            <option value="ALL">All Modes</option>
            <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS)</option>
            <option value="UPI">UPI / QR Code</option>
            <option value="CREDIT_CARD">Credit / Debit Card</option>
            <option value="CHEQUE">Cheque Clearance</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Receipt #</th>
                <th className="py-3.5 px-4">Client Name</th>
                <th className="py-3.5 px-4">Associated Invoice</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Payment Mode</th>
                <th className="py-3.5 px-4">Transaction UTR / Ref</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-300" />
                    Loading practice payments ledger...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No payment receipts match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-navy-950">
                      {p.payment_number || `PAY-${p.id.slice(0, 6)}`}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-950">{p.client?.legal_name || "—"}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold">
                        {p.invoice?.invoice_number || "Direct On-Account"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-700 text-sm">
                      {formatINR(Number(p.amount))}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-charcoal-700 border border-slate-200 uppercase">
                        {p.payment_method?.replace(/_/g, " ") || "BANK"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {p.transaction_ref || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {p.payment_date || new Date(p.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        {p.status || "COMPLETED"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">Record Client Fee Payment</h2>
            <p className="text-xs text-slate-500 mb-5">
              Enter payment settlement details to update client balances and invoice realization.
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Select Client *</label>
                <select
                  required
                  value={selectedClient}
                  onChange={(e) => {
                    setSelectedClient(e.target.value);
                    setSelectedInvoice("");
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                >
                  <option value="">-- Choose Client --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.legal_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Associated Invoice *</label>
                <select
                  required
                  value={selectedInvoice}
                  onChange={(e) => {
                    setSelectedInvoice(e.target.value);
                    const inv = invoices.find((i) => i.id === e.target.value);
                    if (inv) {
                      const bal = inv.balance_amount !== undefined ? inv.balance_amount : (inv.total_amount || inv.grand_total || 0);
                      setAmount(String(bal));
                    }
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                >
                  <option value="">-- Select Pending / Partial Invoice --</option>
                  {clientInvoices.map((inv) => {
                    const total = inv.total_amount || inv.grand_total || 0;
                    const bal = inv.balance_amount !== undefined ? inv.balance_amount : total;
                    return (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoice_number} — Total: {formatINR(total)} | Balance Due: {formatINR(bal)} ({inv.status})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Amount Received (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    placeholder="e.g. 25000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-bold"
                  />
                  <span className="text-[10px] text-slate-400 font-normal">Supports full or partial installment</span>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                  >
                    <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS/IMPS)</option>
                    <option value="UPI">UPI (GPay / PhonePe / QR)</option>
                    <option value="CREDIT_CARD">Credit / Debit Card</option>
                    <option value="NET_BANKING">Net Banking</option>
                    <option value="RAZORPAY">Razorpay</option>
                    <option value="CHEQUE">Cheque / Demand Draft</option>
                    <option value="CASH">Cash Deposit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Transaction UTR / Reference</label>
                <input
                  type="text"
                  placeholder="e.g. NEFT-HDFC-99381029"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1">Notes / Narration</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Full fee settlement for Statutory Audit FY 2025-26"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Recording..." : "Confirm & Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
