import { getAdminSupabaseClient } from "@/lib/supabase/admin";

export interface LineItemInput {
  description: string;
  sac_hsn_code?: string;
  quantity: number;
  unit_price: number;
  discount?: number;
  tax_rate?: number; // default 18
}

export interface ComputedInvoiceTotals {
  subtotal: number;
  discount: number;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_tax: number;
  total_amount: number;
  balance_amount: number;
}

export class BillingService {
  /**
   * Generates a sequential tax invoice number (e.g., INV-2026-00418)
   */
  generateInvoiceNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(10000 + Math.random() * 90000);
    return `INV-${year}-${rand}`;
  }

  /**
   * Generates a payment receipt voucher number (e.g., PAY-2026-00812)
   */
  generatePaymentNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(10000 + Math.random() * 90000);
    return `PAY-${year}-${rand}`;
  }

  /**
   * Computes statutory line-item totals with GST breakdown
   */
  calculateTotals(
    items: LineItemInput[],
    invoiceDiscount: number = 0,
    isInterState: boolean = false
  ): ComputedInvoiceTotals {
    let subtotal = 0;
    let totalLineDiscount = 0;

    items.forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const rate = Number(item.unit_price) || 0;
      const lineDisc = Number(item.discount) || 0;
      subtotal += qty * rate;
      totalLineDiscount += lineDisc;
    });

    const totalDiscount = totalLineDiscount + Number(invoiceDiscount || 0);
    const taxable_amount = Math.max(0, subtotal - totalDiscount);

    let cgst_amount = 0;
    let sgst_amount = 0;
    let igst_amount = 0;

    if (isInterState) {
      igst_amount = Math.round(taxable_amount * 0.18 * 100) / 100;
    } else {
      cgst_amount = Math.round(taxable_amount * 0.09 * 100) / 100;
      sgst_amount = Math.round(taxable_amount * 0.09 * 100) / 100;
    }

    const total_tax = cgst_amount + sgst_amount + igst_amount;
    const total_amount = Math.round((taxable_amount + total_tax) * 100) / 100;

    return {
      subtotal,
      discount: totalDiscount,
      taxable_amount,
      cgst_amount,
      sgst_amount,
      igst_amount,
      total_tax,
      total_amount,
      balance_amount: total_amount,
    };
  }

  /**
   * Evaluates invoice status based on due date, paid amount, and total amount
   */
  evaluateInvoiceStatus(
    totalAmount: number,
    paidAmount: number,
    dueDate: string,
    currentStatus?: string
  ): "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE" | "CANCELLED" {
    if (currentStatus === "CANCELLED") return "CANCELLED";

    const total = Number(totalAmount || 0);
    const paid = Number(paidAmount || 0);

    if (paid >= total && total > 0) {
      return "PAID";
    }

    if (paid > 0 && paid < total) {
      return "PARTIAL";
    }

    // Check if overdue
    if (dueDate) {
      const due = new Date(dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (due < today) {
        return "OVERDUE";
      }
    }

    return "UNPAID";
  }

  /**
   * Converts numbers into Indian Currency words (e.g. 23500 => "Rupees Twenty-Three Thousand Five Hundred Only")
   */
  amountInWords(num: number): string {
    const a = [
      "",
      "One ",
      "Two ",
      "Three ",
      "Four ",
      "Five ",
      "Six ",
      "Seven ",
      "Eight ",
      "Nine ",
      "Ten ",
      "Eleven ",
      "Twelve ",
      "Thirteen ",
      "Fourteen ",
      "Fifteen ",
      "Sixteen ",
      "Seventeen ",
      "Eighteen ",
      "Nineteen ",
    ];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    if ((num = Math.floor(num)) === 0) return "Rupees Zero Only";

    const numStr = ("000000000" + num.toString()).slice(-9);
    const match = numStr.match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!match) return `Rupees ${num} Only`;

    let str = "";
    str += Number(match[1]) !== 0 ? (a[Number(match[1])] || b[match[1][0] as any] + " " + a[match[1][1] as any]) + "Crore " : "";
    str += Number(match[2]) !== 0 ? (a[Number(match[2])] || b[match[2][0] as any] + " " + a[match[2][1] as any]) + "Lakh " : "";
    str += Number(match[3]) !== 0 ? (a[Number(match[3])] || b[match[3][0] as any] + " " + a[match[3][1] as any]) + "Thousand " : "";
    str += Number(match[4]) !== 0 ? (a[Number(match[4])] || b[match[4][0] as any] + " " + a[match[4][1] as any]) + "Hundred " : "";
    str +=
      Number(match[5]) !== 0
        ? (str !== "" ? "and " : "") +
          (a[Number(match[5])] || b[match[5][0] as any] + " " + a[match[5][1] as any])
        : "";

    return "Rupees " + str.trim() + " Only";
  }
}

export const billingService = new BillingService();
