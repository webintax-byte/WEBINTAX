import { Invoice } from "@/types/billing";

export interface IBillingService {
  getInvoiceById(invoiceId: string): Promise<Invoice | null>;
  getClientInvoices(clientId: string): Promise<Invoice[]>;
  calculateGstBreakdown(taxableAmount: number, isInterState: boolean): {
    cgst: number;
    sgst: number;
    igst: number;
    totalTax: number;
    grandTotal: number;
  };
  markInvoicePaid(invoiceId: string, paymentRef: string): Promise<boolean>;
}

export class BillingService implements IBillingService {
  calculateGstBreakdown(taxableAmount: number, isInterState: boolean) {
    const rate = 0.18; // 18% standard GST for professional / legal / accounting services
    if (isInterState) {
      const igst = taxableAmount * rate;
      return {
        cgst: 0,
        sgst: 0,
        igst,
        totalTax: igst,
        grandTotal: taxableAmount + igst,
      };
    } else {
      const cgst = (taxableAmount * rate) / 2;
      const sgst = (taxableAmount * rate) / 2;
      return {
        cgst,
        sgst,
        igst: 0,
        totalTax: cgst + sgst,
        grandTotal: taxableAmount + cgst + sgst,
      };
    }
  }

  async getInvoiceById(_invoiceId: string): Promise<Invoice | null> {
    return null;
  }

  async getClientInvoices(_clientId: string): Promise<Invoice[]> {
    return [];
  }

  async markInvoicePaid(_invoiceId: string, _paymentRef: string): Promise<boolean> {
    return true;
  }
}

export const billingService = new BillingService();
