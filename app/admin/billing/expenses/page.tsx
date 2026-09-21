"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Search,
  Plus,
  RefreshCw,
  IndianRupee,
  Calendar,
  Building2,
  Tag,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function AdminExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // New Expense Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [paidTo, setPaidTo] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");
  const [isReimbursable, setIsReimbursable] = useState(false);
  const [clientId, setClientId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [expRes, clientRes] = await Promise.all([
        fetch("/api/admin/billing/expenses"),
        fetch("/api/admin/clients"),
      ]);
      const expData = await expRes.json();
      const clientData = await clientRes.json();

      setExpenses(expData.expenses || []);
      setCategories(expData.categories || []);
      setClients(clientData.clients || []);
    } catch (err) {
      console.error("Error loading expenses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) {
      alert("Please fill in the expense title and amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/billing/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category_id: categoryId || undefined,
          paid_to: paidTo,
          payment_method: paymentMethod,
          is_reimbursable: isReimbursable,
          billable_to_client_id: isReimbursable && clientId ? clientId : null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        setTitle("");
        setAmount("");
        setPaidTo("");
        setIsReimbursable(false);
        setClientId("");
        fetchData();
      } else {
        alert(data.error || "Failed to record expense");
      }
    } catch (err) {
      console.error("Error creating expense:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch =
      (exp.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.paid_to || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.category?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === "ALL" || exp.category?.name === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const totalExpense = expenses.reduce((acc, exp) => acc + Number(exp.amount || 0), 0);
  const reimbursableTotal = expenses
    .filter((e) => e.is_reimbursable)
    .reduce((acc, exp) => acc + Number(exp.amount || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-brand-red-50 text-brand-red-600 border border-brand-red-100">
              <ArrowUpRight className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-black text-navy-950 tracking-tight">Practice Expenses & Disbursements</h1>
              <p className="text-xs text-charcoal-600 font-medium mt-0.5">
                Statutory filing fees, government challans, tech licenses, and client-recoverable outlays
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-charcoal-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh expenses"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Total Outflows</span>
            <IndianRupee className="w-4 h-4 text-brand-red-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(totalExpense)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">FY 2025-26 operational disbursements</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Client-Recoverable (Reimbursable)</span>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{formatINR(reimbursableTotal)}</div>
          <div className="text-[11px] font-medium text-emerald-600 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Billed back on client tax invoices
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">Firm Overhead Costs</span>
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-navy-950">{formatINR(totalExpense - reimbursableTotal)}</div>
          <div className="text-[11px] font-medium text-slate-500 mt-1">Direct office & compliance software</div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, vendor, category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-navy-950 focus:ring-1 focus:ring-navy-950"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-400">Expense Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-navy-950 font-semibold focus:outline-hidden"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Expense Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Paid To / Vendor</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Mode</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Recovery Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-300" />
                    Loading practice expenses...
                  </td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No expense records found.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-navy-950">{exp.title}</div>
                      {exp.client && (
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Assigned to: <span className="font-semibold text-navy-950">{exp.client.legal_name}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-charcoal-700 border border-slate-200">
                        <Tag className="w-2.5 h-2.5" />
                        {exp.category?.name || "General"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{exp.paid_to || "—"}</td>
                    <td className="py-3.5 px-4 font-black text-brand-red-600 text-sm">
                      {formatINR(Number(exp.amount))}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500 uppercase">
                      {exp.payment_method?.replace(/_/g, " ") || "BANK"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {exp.expense_date || new Date(exp.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {exp.is_reimbursable ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Reimbursable
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                          Firm Overhead
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h2 className="text-lg font-black text-navy-950 mb-1">Record Practice Expense</h2>
            <p className="text-xs text-slate-500 mb-5">
              Enter details for statutory challans, regulatory fees, or firm overheads.
            </p>

            <form onSubmit={handleCreateExpense} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-600 mb-1">Expense Title / Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MCA SPICe+ Name Reservation Fee"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 1500"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="">-- Choose Category --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Paid To / Vendor</label>
                  <input
                    type="text"
                    placeholder="e.g. MCA Portal / HDFC Challan"
                    value={paidTo}
                    onChange={(e) => setPaidTo(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-navy-950"
                  >
                    <option value="BANK_TRANSFER">Bank / Net Banking</option>
                    <option value="CREDIT_CARD">Corporate Credit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="CASH">Petty Cash</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-navy-950">
                  <input
                    type="checkbox"
                    checked={isReimbursable}
                    onChange={(e) => setIsReimbursable(e.target.checked)}
                    className="rounded text-brand-red-600"
                  />
                  <span>Reimbursable from Client (Billable Outlay)</span>
                </label>

                {isReimbursable && (
                  <div className="pt-2">
                    <label className="block text-slate-600 mb-1">Bill to Client:</label>
                    <select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 bg-white font-medium focus:outline-hidden focus:border-navy-950"
                    >
                      <option value="">-- Select Client --</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.legal_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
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
                  className="px-5 py-2.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Record Outflow"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
