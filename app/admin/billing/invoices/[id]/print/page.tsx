"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import InvoicePdfTemplate from "@/components/billing/invoice-pdf-template";
import { RefreshCw, ArrowLeft } from "lucide-react";

export default function AdminInvoicePrintPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInvoice() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/billing/invoices/${params.id}`);
        const data = await res.json();
        if (data.success && data.invoice) {
          setInvoice(data.invoice);
        }
      } catch (err) {
        console.error("Failed to load invoice for printing", err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) {
      loadInvoice();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center text-slate-500">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-slate-800 mb-2" />
          <p className="text-sm font-medium">Generating official tax invoice PDF...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center text-slate-500">
          <p className="text-sm font-bold text-red-600 mb-3">Invoice not found or unauthorized.</p>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto mb-4 print:hidden">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Invoices
        </button>
      </div>
      <InvoicePdfTemplate invoice={invoice} />
    </div>
  );
}
