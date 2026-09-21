export interface BusinessSolution {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  targetAudience: string;
  overview: string;
  keyChallengesAddressed: string[];
  deliverables: string[];
  pricingStartingFrom: string;
  idealFor: string[];
  badge?: string;
}

export const BUSINESS_SOLUTIONS: BusinessSolution[] = [
  {
    id: "early-stage-startups",
    slug: "startups",
    title: "Early-Stage Startup Launchpad",
    subtitle: "Complete Zero-to-One Legal, Incorporation & Founder Tax Framework",
    targetAudience: "Tech founders, D2C innovators, and first-time entrepreneurs building venture-backable entities.",
    overview: "From reserving a compliant corporate name with the MCA to drafting founder vesting agreements and unlocking Startup India (DPIIT) tax exemptions, our startup package gives you a bulletproof corporate foundation ready for angel, seed, and VC investment.",
    keyChallengesAddressed: [
      "Navigating complex MCA SPICe+ digital registration without legal errors",
      "Structuring founder equity, vesting schedules, and ESOP pools",
      "Securing Section 80-IAC tax holiday and Angel Tax exemptions",
      "Opening zero-balance corporate bank accounts and obtaining GST registration",
    ],
    deliverables: [
      "Private Limited Company Incorporation (2 DSCs, 2 DINs, COI, PAN, TAN)",
      "Digital MoA and AoA custom drafted for investor rights",
      "Startup India (DPIIT) Recognition filing",
      "GST Registration & Udyam MSME Certificate",
      "Founder Restrictive Covenants & IP Assignment Agreement",
      "Dedicated CA Account Manager on WhatsApp",
    ],
    pricingStartingFrom: "₹12,999 (All-Inclusive Professional Package)",
    idealFor: ["Bootstrapped Founders", "Incubator & Accelerator Cohorts", "Tech & SaaS Ventures", "D2C Brands"],
    badge: "Most Popular",
  },
  {
    id: "growing-smes",
    slug: "smes",
    title: "Growing SME Compliance Suite",
    subtitle: "Hands-Off Monthly Accounting, GST Reconciliations & Statutory Filings",
    targetAudience: "Established trading houses, manufacturing units, agencies, and regional retail businesses.",
    overview: "Managing multi-state GST filings, vendor TDS, and monthly payroll while avoiding Section 43B(h) penalties is taxing for scaling businesses. Our SME suite replaces fragmented local accounting with a dedicated CA team and real-time cloud bookkeeping.",
    keyChallengesAddressed: [
      "Input Tax Credit leakages caused by non-compliant suppliers in GSTR-2B",
      "Section 43B(h) compliance for vendor payments within 45 days",
      "Quarterly TDS return reconciliation (Form 24Q & 26Q) and Form 16A generation",
      "Advance tax computation to avoid steep interest under Section 234B & 234C",
    ],
    deliverables: [
      "Monthly GSTR-1, GSTR-3B filings with 2B matching guarantee",
      "Cloud Bookkeeping & Bank Ledger reconciliations",
      "Quarterly TDS Returns & Salary Form 16 generation",
      "Advance Tax liability calculation every quarter",
      "Annual MCA Financials & RoC filing (AOC-4 & MGT-7)",
      "Direct phone access to Lead Chartered Accountant",
    ],
    pricingStartingFrom: "₹4,999 / month (Billed Quarterly)",
    idealFor: ["Manufacturing Units", "Marketing & Tech Agencies", "Wholesale Distributors", "Multi-Store Retailers"],
  },
  {
    id: "high-net-worth",
    slug: "hnis",
    title: "HNI & Executive Tax Advisory",
    subtitle: "Bespoke Wealth Structuring, Capital Gains Optimization & Global Asset Reporting",
    targetAudience: "C-suite executives, angel investors, family business owners, and tech leaders with complex assets.",
    overview: "For individuals with multiple income streams—such as domestic equities, overseas RSUs, commercial real estate, private equity exits, and family trusts—standard tax filing is inadequate. Our senior partners handle confidential, multi-jurisdictional tax optimization.",
    keyChallengesAddressed: [
      "Optimizing long-term vs short-term capital gains on unlisted shares, ESOPs, and real estate",
      "Schedule FA (Foreign Assets) reporting to prevent severe Black Money Act penalties",
      "Double Tax Avoidance Agreement (DTAA) treaty relief and Foreign Tax Credit (Form 67)",
      "Family private trust formation for intergenerational wealth succession",
    ],
    deliverables: [
      "Confidential 1-on-1 consultation with Senior Partner (FCA)",
      "Complex ITR-2 / ITR-3 Filing with detailed computation working papers",
      "Foreign Asset & Global Dividend reporting in Schedule FA",
      "Capital gains reinvestment advisory under Section 54, 54EC, and 54F",
      "Advance tax scheduling and quarterly portfolio review",
    ],
    pricingStartingFrom: "₹14,999 / year (Custom Quotes for Multi-Entity Portfolios)",
    idealFor: ["Startup Founders with Liquidity Events", "Corporate Executives with RSUs", "Angel Investors & Family Offices"],
  },
  {
    id: "enterprise-corporate",
    slug: "enterprise",
    title: "Enterprise & Fractional CFO Advisory",
    subtitle: "Senior Strategic Financial Leadership, Due Diligence & Statutory Audits",
    targetAudience: "Series A+ funded enterprises, mid-market corporates, and multi-entity conglomerates.",
    overview: "Scale your financial leadership without the full-time C-suite overhead. Our Virtual CFO division provides boardroom-level financial strategy, investor MIS reporting, transfer pricing documentation, and comprehensive internal audit defense.",
    keyChallengesAddressed: [
      "Lack of granular unit economics, cohort analytics, and cash burn visibility",
      "Preparation for institutional audit and Series B/C institutional diligence",
      "Cross-border transfer pricing documentation (Form 3CEB) and master file reporting",
      "Implementing internal financial controls (IFC) and statutory governance",
    ],
    deliverables: [
      "Dedicated Senior Finance Controller + Virtual CFO Partner",
      "Monthly Board MIS Pack, Budget vs Actuals & Cash Runway Forecasts",
      "Transfer Pricing Study & International Tax compliance",
      "Secretarial Audit & Comprehensive MCA Due Diligence Dossier",
      "Attendance at monthly leadership / finance committee reviews",
    ],
    pricingStartingFrom: "Custom Retainer (Starting at ₹29,999 / month)",
    idealFor: ["Venture-Backed Series A/B Companies", "FDI Subsidiaries", "Corporate Groups with Multi-State Branches"],
    badge: "Enterprise Grade",
  },
];
