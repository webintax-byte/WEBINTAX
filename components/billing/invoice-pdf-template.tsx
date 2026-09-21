"use client";

import React from "react";
import { formatINR } from "@/lib/utils";
import { billingService } from "@/lib/services/billing.service";
import { WebintaxLogo } from "@/components/ui/webintax-logo";
import { WEBINTAX_OFFICIAL } from "@/lib/constants/practice-info";
import { ShieldCheck, CheckCircle2, QrCode, Printer, Download } from "lucide-react";

export interface InvoicePdfProps {
  invoice: any;
  showActions?: boolean;
  onPrint?: () => void;
}

export default function InvoicePdfTemplate({ invoice, showActions = true, onPrint }: InvoicePdfProps) {
  if (!invoice) return null;

  const client = invoice.client || {};
  const items = invoice.items || [];
  const payments = invoice.payments || [];

  const subtotal = Number(invoice.subtotal || 0);
  const discount = Number(invoice.discount || 0);
  const taxable = Number(invoice.taxable_amount || subtotal - discount);
  const cgst = Number(invoice.cgst_amount || 0);
  const sgst = Number(invoice.sgst_amount || 0);
  const igst = Number(invoice.igst_amount || 0);
  const totalTax = Number(invoice.total_tax || cgst + sgst + igst);
  const grandTotal = Number(invoice.total_amount || 0);
  const paidAmount = Number(invoice.paid_amount || 0);
  const balanceAmount = Number(invoice.balance_amount !== undefined ? invoice.balance_amount : grandTotal - paidAmount);

  const amountWords = billingService.amountInWords(grandTotal);

  const isInterState = igst > 0;
  const status = invoice.status || "UNPAID";

  const handleNativePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-white text-slate-900 font-sans print:p-0 print:max-w-none">
      {/* Top Action Bar (Hidden during print) */}
      {showActions && (
        <div className="flex items-center justify-between p-4 bg-slate-900 text-white rounded-t-2xl print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            Official GST Tax Invoice • Rule 46 CGST Act
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleNativePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save as PDF
            </button>
          </div>
        </div>
      )}

      {/* Main Printable Document Container */}
      <div className="p-8 sm:p-10 border border-slate-300 print:border-none shadow-xl print:shadow-none bg-white rounded-b-2xl print:rounded-none">
        {/* Practice Header & Statutory Seal */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b-2 border-slate-900 pb-6 gap-6">
          <div>
            <div className="mb-2">
              <WebintaxLogo size="md" showTagline={true} />
            </div>
            <p className="text-xs font-bold text-slate-700 mt-2 uppercase tracking-wide">
              Auditors & Tax Consultants • Corporate Advisory
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed max-w-md mt-1">
              #31 & #33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu<br />
              State Code: <strong className="text-slate-900">33 (Tamil Nadu)</strong><br />
              Email: {WEBINTAX_OFFICIAL.primaryEmail} • {WEBINTAX_OFFICIAL.auditEmail}<br />
              Helpdesk: <strong className="text-slate-900">{WEBINTAX_OFFICIAL.primaryPhone}</strong> • Web: {WEBINTAX_OFFICIAL.websiteDomain}
            </p>
          </div>

          <div className="text-right flex flex-col items-end">
            <span className="text-xl font-black text-slate-900 uppercase tracking-tight">
              TAX INVOICE
            </span>
            <span className="text-[10px] text-slate-500 uppercase font-semibold">
              Original for Recipient
            </span>

            <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 text-left w-52 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice No:</span>
                <span className="font-mono font-bold text-slate-900">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span className="font-medium text-slate-900">{invoice.invoice_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due Date:</span>
                <span className="font-medium text-slate-900">{invoice.due_date}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span className="text-slate-500">Status:</span>
                <span
                  className={`font-black uppercase text-[10px] px-2 py-0.5 rounded ${
                    status === "PAID"
                      ? "bg-emerald-100 text-emerald-800"
                      : status === "PARTIAL"
                      ? "bg-blue-100 text-blue-800"
                      : status === "OVERDUE"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To & Statutory Recipient Section */}
        <div className="grid grid-cols-2 gap-6 my-6 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Billed To (Client / Entity):
            </span>
            <h4 className="text-sm font-black text-slate-950">
              {client.legal_name || "Client Entity Name"}
            </h4>
            {client.trade_name && (
              <p className="text-[11px] text-slate-600 font-medium">
                T/A: {client.trade_name}
              </p>
            )}
            <p className="text-slate-600 mt-1 leading-relaxed">
              {client.registered_address || "Registered Corporate Office Address"}<br />
              {client.city && `${client.city}, `}{client.state && `${client.state} `}{client.pincode && `- ${client.pincode}`}
            </p>
            <div className="mt-2 pt-2 border-t border-slate-200 space-y-0.5">
              <p><span className="text-slate-500">GSTIN:</span> <strong className="font-mono">{client.gstin || "URP (Unregistered)"}</strong></p>
              <p><span className="text-slate-500">PAN:</span> <strong className="font-mono">{client.pan || "N/A"}</strong></p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Authorized Contact & Place of Supply:
              </span>
              <p className="font-semibold text-slate-900">
                {client.primary_contact_name || "Authorized Director / Partner"}
              </p>
              <p className="text-slate-600 mt-0.5">{client.primary_contact_email || ""}</p>
              <p className="text-slate-600">{client.primary_contact_phone || ""}</p>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <p><span className="text-slate-500">Place of Supply:</span> <strong className="text-slate-900">{client.state || "Karnataka (29)"}</strong></p>
              <p><span className="text-slate-500">Nature of Supply:</span> <strong className="text-slate-900">{isInterState ? "Inter-State (IGST 18%)" : "Intra-State (CGST 9% + SGST 9%)"}</strong></p>
            </div>
          </div>
        </div>

        {/* Itemized Line Items Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden my-6">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold text-[10px] uppercase tracking-wider">
                <th className="py-2.5 px-3 text-center w-10">#</th>
                <th className="py-2.5 px-3">Service Description</th>
                <th className="py-2.5 px-2 text-center">SAC Code</th>
                <th className="py-2.5 px-2 text-center w-12">Qty</th>
                <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                {isInterState ? (
                  <th className="py-2.5 px-3 text-right">IGST (18%)</th>
                ) : (
                  <>
                    <th className="py-2.5 px-2 text-right">CGST (9%)</th>
                    <th className="py-2.5 px-2 text-right">SGST (9%)</th>
                  </>
                )}
                <th className="py-2.5 px-3 text-right">Total (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {items.length === 0 ? (
                <tr>
                  <td className="py-3 px-3 text-center">1</td>
                  <td className="py-3 px-3 font-medium">
                    {invoice.notes || "Professional Statutory Advisory & Tax Filing Retainer"}
                  </td>
                  <td className="py-3 px-2 text-center font-mono text-slate-600">998231</td>
                  <td className="py-3 px-2 text-center">1</td>
                  <td className="py-3 px-3 text-right">{formatINR(taxable)}</td>
                  <td className="py-3 px-3 text-right">{formatINR(taxable)}</td>
                  {isInterState ? (
                    <td className="py-3 px-3 text-right">{formatINR(igst)}</td>
                  ) : (
                    <>
                      <td className="py-3 px-2 text-right">{formatINR(cgst)}</td>
                      <td className="py-3 px-2 text-right">{formatINR(sgst)}</td>
                    </>
                  )}
                  <td className="py-3 px-3 text-right font-bold text-slate-950">{formatINR(grandTotal)}</td>
                </tr>
              ) : (
                items.map((it: any, idx: number) => (
                  <tr key={it.id || idx} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 text-center text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-3 font-medium text-slate-900">{it.description}</td>
                    <td className="py-3 px-2 text-center font-mono text-slate-600">{it.sac_hsn_code || "998231"}</td>
                    <td className="py-3 px-2 text-center">{it.quantity || 1}</td>
                    <td className="py-3 px-3 text-right">{formatINR(it.unit_price)}</td>
                    <td className="py-3 px-3 text-right">{formatINR(it.taxable_amount)}</td>
                    {isInterState ? (
                      <td className="py-3 px-3 text-right">{formatINR(it.igst_amount || it.taxable_amount * 0.18)}</td>
                    ) : (
                      <>
                        <td className="py-3 px-2 text-right">{formatINR(it.cgst_amount || it.taxable_amount * 0.09)}</td>
                        <td className="py-3 px-2 text-right">{formatINR(it.sgst_amount || it.taxable_amount * 0.09)}</td>
                      </>
                    )}
                    <td className="py-3 px-3 text-right font-bold text-slate-950">
                      {formatINR(it.total_amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Calculation Summary & Amount in Words */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 text-xs">
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-0.5">
                Amount Chargeable in Words:
              </span>
              <p className="font-bold text-slate-900 italic font-serif">
                {amountWords}
              </p>
            </div>

            {/* Bank Remittance Details */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                Bank Remittance Details (NEFT / RTGS / IMPS):
              </span>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                <span className="text-slate-500">Beneficiary:</span>
                <span className="font-semibold text-slate-900">WEBINTAX CONSULTANCY PVT LTD</span>
                <span className="text-slate-500">Bank Name:</span>
                <span className="font-semibold text-slate-900">HDFC Bank Limited</span>
                <span className="text-slate-500">Account No:</span>
                <span className="font-mono font-bold text-slate-950">50200088921045</span>
                <span className="text-slate-500">IFSC Code:</span>
                <span className="font-mono font-bold text-slate-950">HDFC0001234</span>
                <span className="text-slate-500">UPI ID:</span>
                <span className="font-mono font-semibold text-emerald-700">webintax@hdfcbank</span>
              </div>
            </div>
          </div>

          {/* Totals Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-medium text-slate-900">{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount / Concession:</span>
                <span className="font-medium">- {formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value:</span>
              <span className="font-medium text-slate-900">{formatINR(taxable)}</span>
            </div>

            {isInterState ? (
              <div className="flex justify-between text-slate-600">
                <span>Integrated GST (IGST 18%):</span>
                <span className="font-medium text-slate-900">{formatINR(igst)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Central GST (CGST 9%):</span>
                  <span className="font-medium text-slate-900">{formatINR(cgst)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>State GST (SGST 9%):</span>
                  <span className="font-medium text-slate-900">{formatINR(sgst)}</span>
                </div>
              </>
            )}

            <div className="pt-2 border-t-2 border-slate-300 flex justify-between items-center text-sm font-black text-slate-950">
              <span>Grand Total:</span>
              <span className="text-base text-navy-950">{formatINR(grandTotal)}</span>
            </div>

            {paidAmount > 0 && (
              <div className="pt-1 flex justify-between text-emerald-700 font-bold">
                <span>Paid to Date:</span>
                <span>- {formatINR(paidAmount)}</span>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 flex justify-between items-center font-bold">
              <span className="text-slate-700">Balance Due:</span>
              <span className={`text-sm ${balanceAmount > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                {formatINR(balanceAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Terms & Official Signatory Block */}
        <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-[10px] text-slate-500">
          <div>
            <h5 className="font-bold text-slate-700 uppercase tracking-wider mb-1">Terms & Conditions:</h5>
            <ol className="list-decimal pl-4 space-y-0.5 leading-relaxed">
              <li>Fees are payable within statutory period specified on invoice.</li>
              <li>TDS deducted (if applicable under Sec 194J) must be deposited with IT Dept.</li>
              <li>Goods & Services Tax is charged under SAC 998231 as per Indian GST Act.</li>
              <li>Interest @18% p.a. will be levied on delayed remittances beyond credit terms.</li>
            </ol>
          </div>

          <div className="text-right flex flex-col items-end justify-between">
            <div>
              <p className="font-bold text-slate-800 text-xs">For WEBINTAX Tax & Corporate Advisory</p>
              <p className="text-[10px] text-slate-500">Statutory Tax & Audit Practice</p>
            </div>

            {/* Digital Stamp Seal */}
            <div className="my-2 p-2 border border-emerald-500/40 rounded-lg bg-emerald-50/50 text-left w-52 shadow-2xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[10px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Digitally Signed & Verified
              </div>
              <p className="text-[9px] text-slate-600 mt-0.5">
                <strong>Yusuf Ahmed A</strong><br />
                Auditor | Co - Partner<br />
                WEBINTAX (#31 & #33, Vinayagapuram Rd, Vellore)<br />
                Date: {invoice.invoice_date}
              </p>
            </div>

            <p className="text-[9px] text-slate-400">
              This is an authentic computer-generated GST tax invoice issued by WEBINTAX.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
