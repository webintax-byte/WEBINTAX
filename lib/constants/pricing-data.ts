export interface PricingCategory {
  categoryName: string;
  categorySlug: string;
  description: string;
  packages: {
    serviceName: string;
    professionalFee: number;
    govtFeeEstimate: string;
    turnaround: string;
    deliverables: string[];
    isPopular?: boolean;
    slug: string;
  }[];
}

export const PRICING_DATA: PricingCategory[] = [
  {
    categoryName: "Business Incorporation & Legal",
    categorySlug: "incorporation",
    description: "Company setup, founder agreements, and essential corporate registrations.",
    packages: [
      {
        serviceName: "Private Limited Company Incorporation",
        professionalFee: 6999,
        govtFeeEstimate: "Free up to ₹15 Lakh nominal capital (+ state stamp duty)",
        turnaround: "5-7 Business Days",
        deliverables: ["2 Class-3 DSCs", "Name Approval (RUN)", "MOA & AOA Drafting", "Certificate of Incorporation", "PAN & TAN", "Zero Balance Bank Account"],
        isPopular: true,
        slug: "private-limited-company-registration",
      },
      {
        serviceName: "Limited Liability Partnership (LLP)",
        professionalFee: 5499,
        govtFeeEstimate: "Nominal RoC fee based on partner capital contribution",
        turnaround: "6-8 Business Days",
        deliverables: ["2 DSCs", "RUN-LLP Name Approval", "FiLLiP Incorporation", "LLP Agreement Drafting (Form 3)", "PAN & TAN"],
        slug: "llp-registration",
      },
      {
        serviceName: "One Person Company (OPC)",
        professionalFee: 5999,
        govtFeeEstimate: "State stamp duty and nominal MCA registration fees",
        turnaround: "5-7 Business Days",
        deliverables: ["1 DSC & 1 DIN", "Nominee Consent (INC-3)", "MOA & AOA Drafting", "Certificate of Incorporation", "PAN & TAN"],
        slug: "one-person-company-registration",
      },
      {
        serviceName: "Startup India (DPIIT) Recognition",
        professionalFee: 3999,
        govtFeeEstimate: "₹0 (Zero Government Fee)",
        turnaround: "3-5 Business Days",
        deliverables: ["Pitch Deck & Innovation Summary Review", "DPIIT Portal Application", "Tax Holiday (80-IAC) Documentation", "Angel Tax Exemption Advisory"],
        slug: "startup-india-recognition",
      },
    ],
  },
  {
    categoryName: "GST & Indirect Tax Compliance",
    categorySlug: "gst",
    description: "Monthly returns, e-way bills, audit reconciliations, and notice replies.",
    packages: [
      {
        serviceName: "GST Registration (New / Composition)",
        professionalFee: 1499,
        govtFeeEstimate: "₹0 (Zero Government Fee)",
        turnaround: "3-5 Business Days",
        deliverables: ["Aadhaar e-KYC Verification", "Principal Place of Business Documentation", "15-Digit GSTIN Generation", "HNS/SAC Code Mapping"],
        isPopular: true,
        slug: "gst-registration",
      },
      {
        serviceName: "Monthly GST Filing Retainer (GSTR-1 & 3B)",
        professionalFee: 1999,
        govtFeeEstimate: "₹0 (Late fee applicable only if delayed beyond due date)",
        turnaround: "Monthly Recurring",
        deliverables: ["GSTR-2B Input Tax Credit Reconciliation", "GSTR-1 Outward Invoices Filing", "GSTR-3B Tax Computation & Challan Creation", "Quarterly Advisory Check-in"],
        isPopular: true,
        slug: "gst-return-filing",
      },
      {
        serviceName: "GST Annual Return & Reconciliation (GSTR-9 & 9C)",
        professionalFee: 4999,
        govtFeeEstimate: "₹0 (Subject to statutory deadlines)",
        turnaround: "5-7 Business Days",
        deliverables: ["Audited Books vs GST Portal Reconciliation", "ITC Reversal Calculation under Rule 42/43", "GSTR-9 Filing", "Audit Certification (GSTR-9C if turnover > ₹5 Cr)"],
        slug: "gst-annual-return",
      },
      {
        serviceName: "GST Scrutiny & Notice Legal Reply (DRC-01 / ASMT-10)",
        professionalFee: 3999,
        govtFeeEstimate: "₹0 (Excludes statutory penalty/tax dues if upheld)",
        turnaround: "3-5 Business Days",
        deliverables: ["Notice Analysis by Senior GST Specialist", "Fact Finding & Re-Reconciliation Paper", "Formal Legal Reply Drafting in Form ASMT-11 / DRC-06", "1 Hearing Representation Assistance"],
        slug: "gst-notice-reply",
      },
    ],
  },
  {
    categoryName: "Income Tax & Corporate Audit",
    categorySlug: "income-tax",
    description: "Salaried, professional, capital gains, and corporate statutory audit filings.",
    packages: [
      {
        serviceName: "Individual ITR Filing (Salary, House Property & Deductions)",
        professionalFee: 999,
        govtFeeEstimate: "₹0 (Subject to tax liability after TDS/Advance tax)",
        turnaround: "24-48 Hours",
        deliverables: ["Form 16 & AIS / 26AS Reconciliation", "Old vs New Tax Regime Optimization", "ITR-1 / ITR-2 Filing & e-Verification", "Filing Acknowledgement Receipt"],
        isPopular: true,
        slug: "income-tax-return-filing",
      },
      {
        serviceName: "HNI & Capital Gains Tax Return (Crypto, Equity & Real Estate)",
        professionalFee: 3499,
        govtFeeEstimate: "₹0 (Subject to net capital gains liability)",
        turnaround: "2-3 Business Days",
        deliverables: ["Capital Gains Schedule Generation (LTCG / STCG)", "Foreign Assets & RSUs (Schedule FA)", "Loss Set-off & Carry-Forward Optimization", "1-on-1 Consultation with Tax Specialist"],
        slug: "hni-capital-gains-tax-return",
      },
      {
        serviceName: "Tax Audit u/s 44AB (Form 3CA / 3CD)",
        professionalFee: 14999,
        govtFeeEstimate: "₹0 (Statutory filing with CBDT)",
        turnaround: "7-10 Business Days",
        deliverables: ["Review of Books of Accounts & Vouching", "Form 3CD Annexures & 44AB Compliance Check", "Depreciation & TDS Audit", "Signed Tax Audit Report on e-Filing Portal"],
        slug: "tax-audit-section-44ab",
      },
      {
        serviceName: "Quarterly TDS Returns (Form 24Q & 26Q)",
        professionalFee: 2499,
        govtFeeEstimate: "₹0 (Excludes NSDL upload charges ~₹40-₹150)",
        turnaround: "3 Business Days",
        deliverables: ["FVU Generation & Challan Validation", "Form 24Q (Salary) or 26Q (Vendors) Filing", "TRACES Conso File Download", "Form 16 / 16A Generation for All Deductees"],
        slug: "tds-return-filing",
      },
    ],
  },
  {
    categoryName: "MCA Compliance & Intellectual Property",
    categorySlug: "mca-ip",
    description: "RoC annual secretarial compliance, trademark registrations, and government certifications.",
    packages: [
      {
        serviceName: "MCA Annual Compliance Package (AOC-4 & MGT-7)",
        professionalFee: 7999,
        govtFeeEstimate: "MCA filing fees based on authorized share capital (~₹800 - ₹2,400)",
        turnaround: "5-7 Business Days",
        deliverables: ["Director Report Drafting & Minutes Preparation", "Form AOC-4 (Financial Statements)", "Form MGT-7 / 7A (Annual Return)", "DIR-3 KYC for 2 Directors"],
        isPopular: true,
        slug: "mca-annual-compliance",
      },
      {
        serviceName: "Trademark (™) Registration",
        professionalFee: 2499,
        govtFeeEstimate: "₹4,500 for Individual/Startup; ₹9,000 for Standard Corporate",
        turnaround: "24 Hours for Application Number",
        deliverables: ["Comprehensive Trademark Search Report across 45 classes", "Drafting Form TM-A with User Affidavit", "Filing on IP India Portal", "Instant ™ Symbol Usage Right"],
        isPopular: true,
        slug: "trademark-registration",
      },
      {
        serviceName: "Director DIR-3 KYC (Annual Web / Form)",
        professionalFee: 799,
        govtFeeEstimate: "₹0 before Sep 30; ₹5,000 late fee per DIN post Sep 30",
        turnaround: "Same Day",
        deliverables: ["Mobile & Email OTP Verification", "Web-based KYC Submission on MCA V3", "Instant SRN Generation"],
        slug: "dir-3-kyc-filing",
      },
      {
        serviceName: "Udyam MSME Registration Certificate",
        professionalFee: 999,
        govtFeeEstimate: "₹0 (Free Govt Scheme)",
        turnaround: "24-48 Hours",
        deliverables: ["Aadhaar & PAN Linked Registration", "NIC Code Activity Classification", "Official MSME Udyam Certificate", "Guidance on Section 43B(h) Protection"],
        slug: "udyam-msme-registration",
      },
    ],
  },
];
