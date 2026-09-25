export interface IndustryItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  keyCompliances: string[];
  recommendedServices: string[];
  icon: string;
}

export const INDUSTRIES_DATA: IndustryItem[] = [
  {
    id: "ecommerce-d2c",
    name: "E-Commerce & D2C Brands",
    tagline: "High-Volume Multi-State GST, Marketplace TCS & Inventory Reconciliation",
    description: "Multi-state GST registration, Amazon/Flipkart TCS credit reconciliations, GSTR-8 returns, and automated inventory accounting across Shopify and marketplace warehouses.",
    keyCompliances: [
      "Principal Place of Business (PPOB) & Additional Place of Business (APOB) across state warehouses",
      "Marketplace TCS (Tax Collected at Source) ledger offset",
      "E-Invoicing and automated E-Way Bill generation",
      "D2C Brand Trademark Class 3, 5, 25, 35 protection",
    ],
    recommendedServices: ["GST Registration Multi-State", "Monthly GSTR-1/3B", "Trademark ™ Registration", "Virtual CFO"],
    icon: "ShoppingBag",
  },
  {
    id: "it-saas",
    name: "IT, SaaS & Software Services",
    tagline: "Software Export LUT, 80-IAC Tax Holidays, FEMA FDI & Transfer Pricing",
    description: "Structuring software export revenues with zero-rated GST LUT, claiming 3-year Section 80-IAC tax holidays, and managing FEMA FC-GPR filings for US/Singapore flip structures.",
    keyCompliances: [
      "GST Letter of Undertaking (LUT) for zero-rated export of services",
      "Startup India DPIIT recognition and Section 80-IAC tax holiday application",
      "FEMA FIRMS and FLA (Foreign Liabilities and Assets) annual reporting",
      "Transfer pricing documentation (Form 3CEB) for cross-border captive units",
    ],
    recommendedServices: ["Startup India DPIIT", "Export GST LUT & Refund", "Transfer Pricing", "Virtual CFO"],
    icon: "Code",
  },
  {
    id: "healthcare-pharma",
    name: "Healthcare, Clinics & Diagnostics",
    tagline: "Medical Device Approvals, Tax Exemption Distinctions & Institutional Bookkeeping",
    description: "Navigating the fine line between exempt clinical health services and taxable pharmaceutical sales, clinical establishment registrations, and equipment depreciation schedules.",
    keyCompliances: [
      "Separation of exempt healthcare services vs taxable cosmetic/pharmacy sales",
      "Medical device licensing and CDSCO regulatory documentation",
      "Accelerated depreciation schedules on diagnostic medical machinery",
      "TDS deduction on doctor retainers under Section 194J vs salary 192",
    ],
    recommendedServices: ["Tax Audit u/s 44AB", "TDS Compliance", "Private Limited Setup", "Cloud Bookkeeping"],
    icon: "HeartPulse",
  },
  {
    id: "manufacturing-export",
    name: "Manufacturing & Export Houses",
    tagline: "Factory Approvals, RoDTEP Incentives, Duty Drawback & Section 43B(h) Audit",
    description: "Factory license compliances, RoDTEP export incentive claims, Section 43B(h) vendor payment audits, and heavy machinery depreciation under the Income Tax Act.",
    keyCompliances: [
      "Section 43B(h) vendor payment audit to prevent expense disallowance",
      "RoDTEP (Remission of Duties and Taxes on Exported Products) filings",
      "GST input tax credit refund on inverted duty structure and physical exports",
      "Statutory manufacturing stock audit and Form 3CD physical verification",
    ],
    recommendedServices: ["Statutory Tax Audit", "GST Refund on Export", "Udyam MSME Certificate", "IEC Registration"],
    icon: "Factory",
  },
  {
    id: "real-estate-construction",
    name: "Real Estate & Infrastructure",
    tagline: "RERA Registration, Joint Development Agreements (JDA) & Section 54 Planning",
    description: "Project RERA compliances, Joint Development Agreement capital gains structuring, 5% residential vs 12% commercial GST rates, and contractor TDS management.",
    keyCompliances: [
      "Quarterly RERA project progress and escrow bank account audit certificates",
      "JDA taxation timing under Section 45(5A) of Income Tax Act",
      "Contractor and subcontractor TDS deductions under Section 194C",
      "Input Tax Credit disallowance rules on immovable commercial construction",
    ],
    recommendedServices: ["Tax Audit u/s 44AB", "Net Worth Certificate", "MCA Annual RoC", "TDS Returns"],
    icon: "Building",
  },
  {
    id: "retail-hospitality",
    name: "Retail, Food & Hospitality",
    tagline: "FSSAI Central/State Licenses, Composition GST & Point-of-Sale Integration",
    description: "State and Central FSSAI food licensing for cloud kitchens, restaurant chains, and packaged food manufacturers, paired with daily POS register reconciliation.",
    keyCompliances: [
      "FSSAI Food Safety State/Central license issuance and hygiene audit records",
      "5% GST without ITC for standalone restaurants vs 18% hotel GST",
      "Municipal trade licenses, health trade NOCs, and fire safety clearances",
      "Section 44ADA / 44AD presumptive taxation analysis for retail partners",
    ],
    recommendedServices: ["FSSAI Food License", "GST Registration", "Trademark Registration", "Monthly Bookkeeping"],
    icon: "Utensils",
  },
];
