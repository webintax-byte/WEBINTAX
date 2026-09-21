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
  AlertTriangle,
  FileText,
  Send,
  Printer,
  Eye,
  Trash2,
  Edit,
  DollarSign,
  X,
  Building2,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Check,
  Clock,
  Ban,
  Receipt,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import Link from "next/link";
import InvoicePdfTemplate from "@/components/billing/invoice-pdf-template";

interface LineItemState {
  description: string;
  sac_hsn_code: string;
  quantity: number;
  unit_price: number;
  discount: number;
  tax_rate: number;
}

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [stats, setStats] = useState({
    totalBilled: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    totalOverdue: 0,
  });

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Active / Selected invoice
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  // Form states for Create / Edit
  const [formClientId, setFormClientId] = useState("");
  const [formInvoiceDate, setFormInvoiceDate] = useState("");
  const [formDueDate, setFormDueDate] = useState("");
  const [formDiscount, setFormDiscount] = useState("0");
  const [formNotes, setFormNotes] = useState("");
  const [formTerms, setFormTerms] = useState("");
  const [lineItems, setLineItems] = useState<LineItemState[]>([
    {
      description: "Statutory Tax Advisory & Return Preparation Mandate",
      sac_hsn_code: "998231",
      quantity: 1,
      unit_price: 25000,
      discount: 0,
      tax_rate: 18,
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Record Payment Modal State
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState("");
  const [payMethod, setPayMethod] = useState("BANK_TRANSFER");
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [isRecordingPay, setIsRecordingPay] = useState(false);

  // Toast message
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, clientRes] = await Promise.all([
        fetch(`/api/admin/billing/invoices?status=${statusFilter}&search=${encodeURIComponent(searchTerm)}`),
        fetch("/api/admin/clients"),
      ]);
      const invData = await invRes.json();
      const clientData = await clientRes.json();

      if (invData.success) {
        setInvoices(invData.invoices || []);
        if (invData.stats) {
          setStats(invData.stats);
        }
      }
      setClients(clientData.clients || []);
    } catch (err) {
      console.error("Error loading invoices:", err);
      showToast("Failed to load invoice records.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  // Handle Search on enter or debounce
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  // Line item manipulation
  const handleAddLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        description: "",
        sac_hsn_code: "998231",
        quantity: 1,
        unit_price: 5000,
        discount: 0,
        tax_rate: 18,
      },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index: number, field: keyof LineItemState, value: any) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  // Computed Totals for Create/Edit Modal
  const modalSubtotal = lineItems.reduce(
    (acc, it) => acc + (Number(it.quantity) || 1) * (Number(it.unit_price) || 0),
    0
  );
  const modalLineDisc = lineItems.reduce((acc, it) => acc + (Number(it.discount) || 0), 0);
  const modalTotalDisc = modalLineDisc + (Number(formDiscount) || 0);
  const modalTaxable = Math.max(0, modalSubtotal - modalTotalDisc);
  const modalTax = Math.round(modalTaxable * 0.18 * 100) / 100;
  const modalGrandTotal = Math.round((modalTaxable + modalTax) * 100) / 100;

  // Open Create Modal
  const openCreateModal = () => {
    setFormClientId(clients[0]?.id || "");
    setFormInvoiceDate(new Date().toISOString().slice(0, 10));
    setFormDueDate(new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10));
    setFormDiscount("0");
    setFormNotes("Payment due within 15 days of invoice date. Thank you for choosing WEBINTAX.");
    setFormTerms("1. Statutory fees subject to CGST/SGST Rule 46.\n2. Interest applicable on delayed settlement.");
    setLineItems([
      {
        description: "GST Compliance & Annual Filing Advisory Retainer",
        sac_hsn_code: "998231",
        quantity: 1,
        unit_price: 25000,
        discount: 0,
        tax_rate: 18,
      },
    ]);
    setIsCreateOpen(true);
  };

  // Submit Create Invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientId) {
      showToast("Please select a client.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/billing/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: formClientId,
          invoice_date: formInvoiceDate,
          due_date: formDueDate,
          discount: Number(formDiscount) || 0,
          items: lineItems,
          notes: formNotes,
          terms: formTerms,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Tax invoice created successfully.");
        setIsCreateOpen(false);
        fetchData();
      } else {
        showToast(data.error || "Failed to create invoice.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("An unexpected error occurred.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (inv: any) => {
    setSelectedInvoice(inv);
    setFormDueDate(inv.due_date || "");
    setFormDiscount(inv.discount ? String(inv.discount) : "0");
    setFormNotes(inv.notes || "");
    setFormTerms(inv.terms || "");
    if (inv.items && inv.items.length > 0) {
      setLineItems(
        inv.items.map((it: any) => ({
          description: it.description,
          sac_hsn_code: it.sac_hsn_code || "998231",
          quantity: it.quantity || 1,
          unit_price: it.unit_price || 0,
          discount: it.discount || 0,
          tax_rate: 18,
        }))
      );
    } else {
      setLineItems([
        {
          description: inv.notes || "Professional Legal & CA Fees",
          sac_hsn_code: "998231",
          quantity: 1,
          unit_price: Number(inv.subtotal) || 10000,
          discount: Number(inv.discount) || 0,
          tax_rate: 18,
        },
      ]);
    }
    setIsEditOpen(true);
  };

  // Submit Edit Invoice
  const handleUpdateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/billing/invoices/${selectedInvoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          due_date: formDueDate,
          discount: Number(formDiscount) || 0,
          notes: formNotes,
          terms: formTerms,
          items: lineItems,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast("Invoice updated successfully.");
        setIsEditOpen(false);
        fetchData();
      } else {
        showToast(data.error || "Failed to update invoice.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error updating invoice.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mark Paid Action
  const handleMarkPaid = async (inv: any) => {
    if (!confirm(`Mark invoice ${inv.invoice_number} as PAID? This will record a full payment settlement.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/billing/invoices/${inv.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mark_paid: true }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Invoice ${inv.invoice_number} marked as PAID.`);
        fetchData();
      } else {
        showToast(data.error || "Failed to mark paid", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error updating invoice.", "error");
    }
  };

  // Send Invoice Action
  const handleSendInvoice = async (inv: any) => {
    try {
      const res = await fetch(`/api/admin/billing/invoices/${inv.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "EMAIL" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Invoice ${inv.invoice_number} dispatched to client!`);
      } else {
        showToast(data.error || "Failed to send invoice.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error sending invoice.", "error");
    }
  };

  // Cancel Invoice Action
  const handleCancelInvoice = async (inv: any) => {
    if (!confirm(`Are you sure you want to cancel invoice ${inv.invoice_number}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/billing/invoices/${inv.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Invoice ${inv.invoice_number} has been cancelled.`);
        fetchData();
      } else {
        showToast(data.error || "Failed to cancel invoice.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error cancelling invoice.", "error");
    }
  };

  // Open Record Payment Modal
  const openPaymentModal = (inv: any) => {
    setSelectedInvoice(inv);
    const remaining = Number(inv.balance_amount !== undefined ? inv.balance_amount : (inv.total_amount || 0) - (inv.paid_amount || 0));
    setPayAmount(String(remaining > 0 ? remaining : inv.total_amount));
    setPayDate(new Date().toISOString().slice(0, 10));
    setPayMethod("BANK_TRANSFER");
    setPayRef(`NEFT-${Date.now().toString().slice(-6)}`);
    setPayNotes(remaining > 0 ? "Bank Transfer Settlement" : "Full Payment");
    setIsPaymentOpen(true);
  };

  // Submit Payment Record
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsRecordingPay(true);
    try {
      const res = await fetch("/api/admin/billing/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoice_id: selectedInvoice.id,
          client_id: selectedInvoice.client_id,
          amount: Number(payAmount),
          payment_date: payDate,
          payment_method: payMethod,
          transaction_ref: payRef,
          notes: payNotes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Payment recorded successfully.");
        setIsPaymentOpen(false);
        fetchData();
      } else {
        showToast(data.error || "Failed to record payment.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error recording payment.", "error");
    } finally {
      setIsRecordingPay(false);
    }
  };

  // View Modal
  const openViewModal = (inv: any) => {
    setSelectedInvoice(inv);
    setIsViewOpen(true);
  };

  // PDF Preview Modal
  const openPdfModal = (inv: any) => {
    setSelectedInvoice(inv);
    setIsPdfModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Check className="w-3 h-3" /> PAID
          </span>
        );
      case "PARTIAL":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3 h-3" /> PARTIAL
          </span>
        );
      case "OVERDUE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-red-50 text-red-700 border border-red-200 animate-pulse">
            <AlertTriangle className="w-3 h-3" /> OVERDUE
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 text-slate-600 border border-slate-300">
            <Ban className="w-3 h-3" /> CANCELLED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" /> UNPAID
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl text-xs font-bold flex items-center gap-2.5 border transition-all ${
            toast.type === "success"
              ? "bg-emerald-950 text-emerald-200 border-emerald-700"
              : "bg-red-950 text-red-200 border-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-navy-950 via-slate-900 to-emerald-950 p-6 sm:p-8 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            Statutory Practice Billing & Fee Notes
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Client Tax Invoices
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
            Issue Rule 46 GST tax invoices, record partial & full payments, track overdue balances, and generate professional PDFs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Refresh Invoices"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tax Invoice</span>
          </button>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Total Billed</span>
            <Receipt className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(stats.totalBilled)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-0.5">All issued fee notes</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Collected</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{formatINR(stats.totalPaid)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-0.5">Settled client funds</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Outstanding</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">{formatINR(stats.totalOutstanding)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-0.5">Unpaid & partial balance</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Overdue Balance</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-black text-red-600">{formatINR(stats.totalOverdue)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-0.5">Past statutory due date</div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {(["ALL", "UNPAID", "PARTIAL", "PAID", "OVERDUE", "CANCELLED"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-navy-950 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search invoice #, client, GSTIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </form>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/90 text-navy-950 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-3">Client Entity</th>
                <th className="py-3.5 px-3">Invoice Date</th>
                <th className="py-3.5 px-3">Due Date</th>
                <th className="py-3.5 px-3 text-right">Subtotal</th>
                <th className="py-3.5 px-3 text-right">GST (18%)</th>
                <th className="py-3.5 px-3 text-right">Total</th>
                <th className="py-3.5 px-3 text-right">Paid</th>
                <th className="py-3.5 px-3 text-right">Balance</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-14 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    Loading billing invoices & statutory ledgers...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-14 text-center text-slate-400">
                    <CreditCard className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    No invoices found matching current filter. Click &ldquo;Create Tax Invoice&rdquo; to issue a bill.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const total = Number(inv.total_amount || 0);
                  const paid = Number(inv.paid_amount || 0);
                  const balance = Number(inv.balance_amount !== undefined ? inv.balance_amount : total - paid);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-navy-950">
                        {inv.invoice_number}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-navy-950 max-w-xs truncate">
                          {inv.client?.legal_name || "Client Entity"}
                        </div>
                        {inv.client?.gstin && (
                          <div className="text-[10px] text-slate-400 font-mono">
                            GSTIN: {inv.client.gstin}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{inv.invoice_date}</td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{inv.due_date}</td>
                      <td className="py-3.5 px-3 text-right text-slate-600">{formatINR(inv.subtotal || 0)}</td>
                      <td className="py-3.5 px-3 text-right text-slate-600">{formatINR(inv.total_tax || 0)}</td>
                      <td className="py-3.5 px-3 text-right font-black text-navy-950">{formatINR(total)}</td>
                      <td className="py-3.5 px-3 text-right text-emerald-700 font-semibold">{formatINR(paid)}</td>
                      <td className={`py-3.5 px-3 text-right font-bold ${balance > 0 ? "text-amber-700" : "text-slate-400"}`}>
                        {formatINR(balance)}
                      </td>
                      <td className="py-3.5 px-3 text-center">{getStatusBadge(inv.status)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Button */}
                          <button
                            onClick={() => openViewModal(inv)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-navy-950 hover:bg-slate-100 cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Print / Download PDF */}
                          <button
                            onClick={() => openPdfModal(inv)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                            title="Download / Print PDF"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Record Payment */}
                          {inv.status !== "PAID" && inv.status !== "CANCELLED" && (
                            <button
                              onClick={() => openPaymentModal(inv)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] font-bold cursor-pointer"
                              title="Record Full or Partial Payment"
                            >
                              <DollarSign className="w-3 h-3" />
                              <span>Pay</span>
                            </button>
                          )}

                          {/* Quick Mark Paid */}
                          {inv.status !== "PAID" && inv.status !== "CANCELLED" && (
                            <button
                              onClick={() => handleMarkPaid(inv)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                              title="Quick Mark Paid"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Send Notification */}
                          <button
                            onClick={() => handleSendInvoice(inv)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                            title="Send to Client (Email/WhatsApp)"
                          >
                            <Send className="w-4 h-4" />
                          </button>

                          {/* Edit Button */}
                          {inv.status !== "PAID" && inv.status !== "CANCELLED" && (
                            <button
                              onClick={() => openEditModal(inv)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                              title="Edit Invoice"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}

                          {/* Cancel Button */}
                          {inv.status !== "CANCELLED" && inv.status !== "PAID" && (
                            <button
                              onClick={() => handleCancelInvoice(inv)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Cancel Invoice"
                            >
                              <Trash2 className="w-4 h-4" />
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

      {/* CREATE INVOICE MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-600 text-white rounded-xl">
                  <Plus className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-extrabold text-navy-950 text-base">Generate GST Tax Invoice</h3>
                  <p className="text-xs text-slate-500">Multi-item professional Chartered Accountancy billing</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* Client & Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Client Entity *</label>
                  <select
                    value={formClientId}
                    onChange={(e) => setFormClientId(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  >
                    <option value="">-- Choose Client --</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.legal_name} {c.gstin ? `(${c.gstin})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Invoice Date</label>
                  <input
                    type="date"
                    value={formInvoiceDate}
                    onChange={(e) => setFormInvoiceDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Due Date *</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold text-slate-800 text-sm">Invoice Line Items</label>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Line Item
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                        <th className="py-2.5 px-3">Service Description</th>
                        <th className="py-2.5 px-2 w-24">SAC Code</th>
                        <th className="py-2.5 px-2 w-16 text-center">Qty</th>
                        <th className="py-2.5 px-2 w-28 text-right">Rate (₹)</th>
                        <th className="py-2.5 px-2 w-28 text-right">Discount</th>
                        <th className="py-2.5 px-3 w-28 text-right">Total (₹)</th>
                        <th className="py-2.5 px-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {lineItems.map((item, idx) => {
                        const lineTotal = (item.quantity || 1) * (item.unit_price || 0) - (item.discount || 0);
                        return (
                          <tr key={idx}>
                            <td className="p-2">
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) => handleLineItemChange(idx, "description", e.target.value)}
                                placeholder="Service description..."
                                required
                                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={item.sac_hsn_code}
                                onChange={(e) => handleLineItemChange(idx, "sac_hsn_code", e.target.value)}
                                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-center"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleLineItemChange(idx, "quantity", Number(e.target.value))}
                                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center"
                              />
                            </td>
                            <td className="p-2 text-right">
                              <input
                                type="number"
                                value={item.unit_price}
                                onChange={(e) => handleLineItemChange(idx, "unit_price", Number(e.target.value))}
                                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right font-semibold"
                              />
                            </td>
                            <td className="p-2 text-right">
                              <input
                                type="number"
                                value={item.discount}
                                onChange={(e) => handleLineItemChange(idx, "discount", Number(e.target.value))}
                                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-right"
                              />
                            </td>
                            <td className="p-2 text-right font-black text-slate-900">
                              {formatINR(Math.max(0, lineTotal))}
                            </td>
                            <td className="p-2 text-center">
                              {lineItems.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveLineItem(idx)}
                                  className="text-slate-400 hover:text-red-600"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals Preview & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Additional Overall Discount (₹)</label>
                    <input
                      type="number"
                      value={formDiscount}
                      onChange={(e) => setFormDiscount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Notes to Client</label>
                    <textarea
                      rows={2}
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-slate-900">{formatINR(modalSubtotal)}</span>
                  </div>
                  {modalTotalDisc > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Total Discount:</span>
                      <span className="font-semibold">- {formatINR(modalTotalDisc)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Amount:</span>
                    <span className="font-semibold text-slate-900">{formatINR(modalTaxable)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18% Statutory Rate):</span>
                    <span className="font-semibold text-slate-900">{formatINR(modalTax)}</span>
                  </div>
                  <div className="pt-2 border-t-2 border-slate-300 flex justify-between items-center text-sm font-black text-navy-950">
                    <span>Grand Total:</span>
                    <span className="text-base text-emerald-700">{formatINR(modalGrandTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? "Generating..." : "Create & Issue Tax Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT INVOICE MODAL */}
      {isEditOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-navy-900" />
                <h3 className="font-extrabold text-navy-950 text-base">
                  Edit Invoice {selectedInvoice.invoice_number}
                </h3>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateInvoice} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Overall Discount (₹)</label>
                  <input
                    type="number"
                    value={formDiscount}
                    onChange={(e) => setFormDiscount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-navy-950 hover:bg-slate-800 text-white font-bold shadow-md"
                >
                  {isSubmitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW INVOICE MODAL */}
      {isViewOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-navy-950 text-base">
                    {selectedInvoice.invoice_number}
                  </span>
                  {getStatusBadge(selectedInvoice.status)}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Client: {selectedInvoice.client?.legal_name}
                </p>
              </div>
              <button
                onClick={() => setIsViewOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Amount</span>
                  <span className="text-base font-black text-navy-950">
                    {formatINR(selectedInvoice.total_amount || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Paid to Date</span>
                  <span className="text-base font-black text-emerald-600">
                    {formatINR(selectedInvoice.paid_amount || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Balance Remaining</span>
                  <span className="text-base font-black text-amber-600">
                    {formatINR(selectedInvoice.balance_amount || 0)}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Itemized Services</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 font-bold uppercase text-[10px] text-slate-700">
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2 text-right">Rate</th>
                        <th className="py-2 px-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(selectedInvoice.items || []).map((it: any, i: number) => (
                        <tr key={it.id || i}>
                          <td className="py-2.5 px-3 font-medium">{it.description}</td>
                          <td className="py-2.5 px-2 text-center">{it.quantity || 1}</td>
                          <td className="py-2.5 px-2 text-right">{formatINR(it.unit_price || 0)}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                            {formatINR(it.total_amount || 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment History Ledger */}
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Payment Remittance History</h4>
                {(!selectedInvoice.payments || selectedInvoice.payments.length === 0) ? (
                  <p className="text-slate-400 italic">No payments recorded for this invoice yet.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 font-bold uppercase text-[10px] text-slate-700">
                          <th className="py-2 px-3">Receipt #</th>
                          <th className="py-2 px-2">Date</th>
                          <th className="py-2 px-2">Method</th>
                          <th className="py-2 px-2">Reference</th>
                          <th className="py-2 px-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedInvoice.payments.map((p: any) => (
                          <tr key={p.id}>
                            <td className="py-2.5 px-3 font-mono font-bold text-navy-950">
                              {p.payment_number}
                            </td>
                            <td className="py-2.5 px-2">{p.payment_date}</td>
                            <td className="py-2.5 px-2 font-medium">{p.payment_method}</td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500">
                              {p.transaction_ref}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                              {formatINR(p.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => {
                  setIsViewOpen(false);
                  openPdfModal(selectedInvoice);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-700"
              >
                <Printer className="w-3.5 h-3.5" /> Printable PDF
              </button>

              <button
                onClick={() => setIsViewOpen(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL (Supporting Partial & Full) */}
      {isPaymentOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-extrabold text-navy-950 text-base">Record Payment</h3>
                  <p className="text-xs text-slate-500">{selectedInvoice.invoice_number}</p>
                </div>
              </div>
              <button
                onClick={() => setIsPaymentOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-800">Remaining Balance</span>
                  <p className="text-base font-black text-amber-900">
                    {formatINR(selectedInvoice.balance_amount || selectedInvoice.total_amount)}
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-amber-800">
                  Full or Partial Payment
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-navy-950"
                />
                {Number(payAmount) < Number(selectedInvoice.balance_amount || selectedInvoice.total_amount) && (
                  <p className="text-[11px] text-blue-600 mt-1 font-semibold">
                    * Partial payment: Invoice status will update to PARTIAL with remaining balance ₹
                    {formatINR(
                      Math.max(
                        0,
                        (selectedInvoice.balance_amount || selectedInvoice.total_amount) - Number(payAmount)
                      )
                    )}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Date</label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Rail / Method</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS)</option>
                    <option value="UPI">UPI (GPay / PhonePe / QR)</option>
                    <option value="CREDIT_CARD">Credit / Debit Card</option>
                    <option value="NET_BANKING">Net Banking</option>
                    <option value="RAZORPAY">Razorpay</option>
                    <option value="CASH">Cash Deposit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Bank Ref / UTR #</label>
                <input
                  type="text"
                  required
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="e.g. UTR-HDFC-993812"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="e.g. Cleared via corporate current account"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRecordingPay || !payAmount || Number(payAmount) <= 0}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md disabled:opacity-50"
                >
                  {isRecordingPay ? "Recording..." : "Confirm & Settle Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {isPdfModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Invoice PDF Preview — {selectedInvoice.invoice_number}</span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={`/admin/billing/invoices/${selectedInvoice.id}/print`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  <Printer className="w-3.5 h-3.5" /> Fullscreen Print View
                </Link>
                <button
                  onClick={() => setIsPdfModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-slate-100">
              <InvoicePdfTemplate invoice={selectedInvoice} showActions={false} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
