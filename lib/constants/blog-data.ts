export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: "Income Tax" | "GST" | "MCA & Startup" | "Corporate Law" | "Accounting";
  author: {
    name: string;
    role: string;
  };
  publishedDate: string;
  readTime: string;
  tags: string[];
  content: string[];
  keyTakeaways: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "new-vs-old-tax-regime-2025-26",
    title: "New vs Old Tax Regime FY 2025-26: Complete Comparison & Breakeven Analysis",
    summary: "Detailed breakdown of tax slabs, deductions under 80C, 80D, HRA, standard deduction adjustments, and how to choose the right regime for your salary level.",
    category: "Income Tax",
    author: {
      name: "Rahul Sharma",
      role: "Senior Consultant — Direct Tax",
    },
    publishedDate: "January 15, 2026",
    readTime: "7 min read",
    tags: ["Income Tax", "ITR Filing", "Section 87A", "Old vs New Regime"],
    keyTakeaways: [
      "New Tax Regime remains the default regime with a standard deduction of ₹75,000 for salaried employees.",
      "Income up to ₹7,75,000 incurs zero effective income tax under the New Regime due to rebate under Section 87A.",
      "If your total eligible deductions (80C, 80D, HRA, home loan interest) exceed ₹4.25 Lakhs, the Old Regime may still yield higher tax savings.",
      "Salaried individuals can switch regimes each financial year, whereas business owners can only switch back once in a lifetime.",
    ],
    content: [
      "Choosing between the Old and New Tax Regimes continues to be one of the most critical personal finance decisions for Indian taxpayers. With the revised tax slabs and the enhanced standard deduction, the New Tax Regime offers substantially lower marginal tax rates but excludes almost all exemptions.",
      "Under the New Tax Regime, tax slabs are structured progressively starting from ₹3,00,000. Coupled with Section 87A rebate, an individual earning up to ₹7,75,000 enjoys zero net tax liability. For professionals and salaried individuals who do not have large home loan interest payments or Section 80C commitments, the New Regime is computationally simpler and leaves more disposable monthly cash flow.",
      "However, taxpayers paying substantial house rent (claiming HRA under Section 10(13A)), servicing a self-occupied home loan interest of up to ₹2,00,000 under Section 24(b), and maximizing Section 80C and 80D limits must calculate their breakeven deduction threshold before filing.",
      "WEBINTAX provides an automated regime comparison calculator to simulate your exact tax liability under both methods before submitting Form 16.",
    ],
  },
  {
    id: "blog-2",
    slug: "spice-plus-company-incorporation-guide",
    title: "Step-by-Step Guide to Private Limited Company Incorporation under SPICe+",
    summary: "Everything you need to know about MCA's SPICe+ Part A and Part B portal, RUN name approval, DIN allocation, AGILE-PRO-S requirements, and INC-20A commencement.",
    category: "MCA & Startup",
    author: {
      name: "Priya Venkatesh",
      role: "Consultant — Corporate Compliance",
    },
    publishedDate: "February 2, 2026",
    readTime: "9 min read",
    tags: ["Company Incorporation", "SPICe+", "MCA Portal", "Startup Registration"],
    keyTakeaways: [
      "The entire incorporation process is 100% digital through the Ministry of Corporate Affairs (MCA) V3 portal.",
      "SPICe+ Part A handles name reservation, while Part B integrates incorporation, DIN, PAN, TAN, EPFO, ESIC, Professional Tax, and Corporate Bank Account.",
      "Founders must obtain Class-3 Digital Signature Certificates (DSC) with encryption tokens before filing.",
      "Within 180 days of incorporation, the company must file Form INC-20A (Commencement of Business) after depositing initial share capital.",
    ],
    content: [
      "The Ministry of Corporate Affairs has consolidated company registration into a single, integrated digital window: SPICe+ (SPICe Plus). What previously required multiple separate filings across disparate government departments is now completed in two streamlined steps.",
      "Step 1: Part A (Name Reservation). Founders propose up to two distinct company names. The MCA checks the Central Registration Centre (CRC) trademark database to ensure no conflicting registered marks exist under the proposed classes of activity.",
      "Step 2: Part B (Incorporation Dossier). This includes the digital drafting of Memorandum of Association (e-MoA / INC-33) and Articles of Association (e-AoA / INC-34), Director Declarations (INC-9), and the mandatory AGILE-PRO-S form which simultaneously provisions GSTIN, ESIC, EPFO, and a zero-balance current bank account.",
      "Upon approval by the Registrar of Companies (RoC), a digitally signed Certificate of Incorporation (CoI) is issued featuring the 21-digit Corporate Identity Number (CIN).",
    ],
  },
  {
    id: "blog-3",
    slug: "section-43bh-msme-45-day-payment-rule-guide",
    title: "Section 43B(h) of Income Tax Act: The 45-Day Payment Rule for MSMEs Explained",
    summary: "How Section 43B(h) impacts businesses purchasing goods and services from micro and small enterprises, and why overdue invoices get disallowed as taxable income.",
    category: "Income Tax",
    author: {
      name: "Rahul Sharma",
      role: "Senior Consultant — Direct Tax",
    },
    publishedDate: "January 28, 2026",
    readTime: "6 min read",
    tags: ["Section 43B(h)", "MSME", "Tax Audit", "Working Capital"],
    keyTakeaways: [
      "Section 43B(h) disallows deduction of expenses payable to Micro and Small Enterprises if payment is delayed beyond the agreed timeline or 45 days.",
      "Applicable only to enterprises registered as 'Micro' or 'Small' under the MSMED Act; Medium enterprises are excluded.",
      "Applies strictly to manufacturers and service providers; wholesale and retail traders registered under Udyam are not covered.",
      "Unpaid amounts are added back to the buyer's taxable profits in the relevant financial year, creating significant unexpected tax liability.",
    ],
    content: [
      "Introduced via the Finance Act, Section 43B(h) has transformed commercial payment discipline between buyers and micro/small suppliers across India. It stipulates that any sum payable by an assessee to a micro or small enterprise beyond the time limit specified in Section 15 of the MSMED Act shall be allowed as a deduction only in the previous year in which such sum is actually paid.",
      "Under Section 15 of the MSMED Act, if there is a written agreement, the payment term cannot exceed 45 days. In the absence of a written agreement, the statutory payment window is capped at just 15 days from the date of acceptance of goods or services.",
      "If a company fails to pay a micro/small supplier by March 31 of the financial year and the credit window has lapsed, the invoice amount will be added back to net taxable income. For companies in the 25% or 30% tax bracket, this results in substantial tax outflows on funds they still owe to vendors.",
    ],
  },
  {
    id: "blog-4",
    slug: "gst-notice-drc-01-legal-reply-guide",
    title: "Common GST Notice Triggers (DRC-01 / ASMT-10) and How to Draft a Legal Defense",
    summary: "Anatomy of GST scrutiny notices, mismatch between GSTR-1 and GSTR-3B, GSTR-2B vs 3B ITC variances, and how tax consultants draft rebuttal submissions.",
    category: "GST",
    author: {
      name: "Ananya Iyer",
      role: "Lead — Indirect Tax",
    },
    publishedDate: "February 10, 2026",
    readTime: "8 min read",
    tags: ["GST Notice", "DRC-01", "ASMT-10", "Input Tax Credit"],
    keyTakeaways: [
      "Form ASMT-10 is a scrutiny notice pointing out discrepancies, while Form DRC-01 is a formal Show Cause Notice proposing tax demand with interest and penalty.",
      "The top three triggers are: GSTR-1 vs GSTR-3B turnover variances, excess ITC claimed over GSTR-2B, and cancellations of supplier GSTINs retrospectively.",
      "Taxpayers must respond within the statutory timeframe (usually 30 days) to prevent ex-parte recovery orders.",
      "Supporting documentation such as tax invoices, e-way bills, bank payment proofs, and vendor confirmations are crucial to defend legitimate ITC claims.",
    ],
    content: [
      "The Goods and Services Tax Network (GSTN) deploys automated analytics and machine learning routines to flag differences across taxpayer returns. When data diverges between inward and outward returns, the jurisdictional tax officer issues automated or manual notices.",
      "The progression typically begins with Form ASMT-10 under Section 61. At this stage, the officer requests an explanation for identified variances. If the taxpayer provides a comprehensive reconciliation within 30 days in Form ASMT-11, the proceedings are often dropped with no adverse orders.",
      "However, ignoring ASMT-10 prompts the issuance of Form DRC-01 under Section 73 (non-fraudulent cases) or Section 74 (allegations of suppression or willful misstatement). Once DRC-01 is issued, penalties can escalate from 10% to 100% of the disputed tax amount.",
      "WEBINTAX's GST litigation desk assists businesses in conducting line-by-line invoice reconciliations, drafting factual defenses, and representing clients before adjudicating officers.",
    ],
  },
  {
    id: "blog-5",
    slug: "annual-mca-compliance-calendar-pvt-ltd",
    title: "Annual MCA Compliance Calendar 2026 for Private Limited Companies",
    summary: "Critical statutory filing deadlines for Indian private limited companies: DIR-3 KYC, DPT-3, MSME-1, Form AOC-4, and Form MGT-7 with late fee schedules.",
    category: "Corporate Law",
    author: {
      name: "Priya Venkatesh",
      role: "Consultant — Corporate Compliance",
    },
    publishedDate: "January 5, 2026",
    readTime: "5 min read",
    tags: ["MCA Compliance", "RoC Filings", "DIR-3 KYC", "AOC-4", "MGT-7"],
    keyTakeaways: [
      "Late filing fees for MCA forms AOC-4 and MGT-7 are ₹100 per day of delay with no upper monetary cap.",
      "All directors holding a DIN must complete web-based or e-form DIR-3 KYC before September 30 annually.",
      "Form DPT-3 for outstanding loans and deposits must be filed by June 30.",
      "Failure to hold the mandatory Annual General Meeting (AGM) within 6 months of financial year close leads to director disqualification.",
    ],
    content: [
      "Maintaining corporate standing for a Private Limited Company in India requires strict adherence to statutory filing deadlines established by the Companies Act, 2013 and administered by the Ministry of Corporate Affairs (MCA).",
      "Unlike proprietorships, companies are independent legal entities subject to ongoing regulatory disclosures regardless of turnover or whether commercial activity took place during the year.",
      "Key Annual Milestones:\n1. June 30: Form DPT-3 (Return of Deposits & Transactions Not Considered Deposits)\n2. September 30: Annual General Meeting (AGM) & Web-DIR-3 KYC for all directors\n3. October 30 (30 days from AGM): Form AOC-4 (Financial Statements, Balance Sheet & P&L)\n4. November 29 (60 days from AGM): Form MGT-7 / MGT-7A (Annual Return of Capital and Shareholders)",
      "With daily penalties running at ₹100 per form without ceiling, delay in compliance can accumulate tens of thousands in statutory costs. WEBINTAX provides an automated corporate secretary retainer to ensure all RoC filings are completed ahead of schedule.",
    ],
  },
];
