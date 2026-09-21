"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import InvoicePdfTemplate from "@/components/billing/invoice-pdf-template";
import { RefreshCw, ArrowLeft } from "lucide-react";

export default function ClientInvoicePrintPage() {
  const params = useParams();
  const router = useRouter();
  const [invoice, setInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInvoice() {
      try {
        setLoading(true);
        // Client can fetch from /api/client/invoices
        const res = await fetch(`/api/client/invoices`);
        const data = await res.json();
        if (data.success && data.invoices) {
          const found = data.invoices.find((inv: any) => inv.id === params.id);
          if (found) {
            setInvoice(found);
          }
        }
      } catch (err) {
        console.error("Failed to load client invoice for printing", err);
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
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-emerald-600 mb-2" />
          <p className="text-sm font-medium">Preparing official tax invoice PDF...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center text-slate-500">
          <p className="text-sm font-bold text-red-600 mb-3">Tax Invoice not found.</p>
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
          <ArrowLeft className="w-4 h-4" /> Back to My Invoices
        </button>
      </div>
      <InvoicePdfTemplate invoice={invoice} />
    </div>
  );
}
