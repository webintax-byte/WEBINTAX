export interface FAQItem {
  id: string;
  category: "all" | "general" | "tax_gst" | "business_setup" | "documents_security";
  question: string;
  answer: string;
}

export const FAQ_DATA: FAQItem[] = [
  {
    id: "faq_1",
    category: "general",
    question: "How does WEBINTAX differ from generic automated tax filing sites?",
    answer: "Unlike automated bot platforms that merely pass raw inputs through software scripts, WEBINTAX combines modern cloud automation with dedicated Chartered Accountants (CAs) and Company Secretaries (CSs). Every single return, audit, and MCA filing is manually verified and signed off by a qualified professional with zero risk of inadvertent omissions."
  },
  {
    id: "faq_2",
    category: "tax_gst",
    question: "Should I choose the New Tax Regime or the Old Tax Regime for my ITR?",
    answer: "The New Tax Regime offers lower slab rates without exemptions, while the Old Tax Regime allows extensive deductions (Section 80C, 80D, HRA, home loan interest u/s 24). WEBINTAX provides a proprietary dual-regime comparison algorithm and CA review that simulates both computations and recommends the choice that maximizes your net take-home savings."
  },
  {
    id: "faq_3",
    category: "tax_gst",
    question: "What should I do if I receive a GST notice (e.g. Form DRC-01 or ASMT-10)?",
    answer: "Do not panic, but do not ignore it. GST notices carry strict statutory response windows (typically 15 to 30 days). Our specialized GST Litigation & Advisory team reviews the departmental discrepancy (e.g. GSTR-3B vs GSTR-2B or GSTR-1 differences), drafts a point-by-point legal rebuttal backed by judicial precedents, and files the reply on the GST portal."
  },
  {
    id: "faq_4",
    category: "business_setup",
    question: "Can I register a Private Limited Company with my residential address?",
    answer: "Yes, absolutely. The Ministry of Corporate Affairs (MCA) permits any residential address (owned or rented) to be used as the registered office of the company, provided you submit an electricity bill (less than 2 months old) and a No Objection Certificate (NOC) from the property owner."
  },
  {
    id: "faq_5",
    category: "business_setup",
    question: "What is the INC-20A Commencement of Business certificate?",
    answer: "Within 180 days of company incorporation, the directors must deposit the subscribed share capital into the company's bank account and file Form INC-20A with the RoC, verified by a practicing CA/CS. Failure to file attracts heavy director penalties and prevents the company from commencing business or exercising borrowing powers."
  },
  {
    id: "faq_6",
    category: "documents_security",
    question: "How does WEBINTAX ensure the security and privacy of my confidential financial documents?",
    answer: "We treat financial data with bank-grade security protocols. All uploads are encrypted in transit via TLS 1.3 and at rest using AES-256 in private Cloudflare R2 vaults. Documents are never stored on public URLs, and access is strictly governed by role-based permissions (RLS) with short-lived pre-signed cryptographic tokens."
  },
  {
    id: "faq_7",
    category: "documents_security",
    question: "Will I have 24/7 access to my past filings, challans, and certificates?",
    answer: "Yes! Every WEBINTAX client receives a secure, unified Client Portal with an organized Digital Vault where all filed ITR acknowledgments, GST challans, RoC receipts, and certificates are permanently archived and accessible anytime."
  }
];
