export type PaymentStatus = "pending" | "paid" | "partially_paid" | "refunded" | "failed";
export type InvoiceType = "tax_invoice" | "proforma_invoice" | "receipt_voucher";

export interface InvoiceItem {
  id: string;
  description: string;
  sacCode: string; // 998231 etc. for accounting/tax consultancy
  quantity: number;
  unitPrice: number;
  discount: number;
  taxableAmount: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  clientId: string;
  invoiceType: InvoiceType;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  totalTax: number;
  totalAmount: number;
  paidAmount: number;
  status: PaymentStatus;
  paymentGatewayRef?: string;
  currency: "INR";
  lineItems: InvoiceItem[];
  pdfStorageKey?: string;
  createdAt: string;
  updatedAt: string;
}
