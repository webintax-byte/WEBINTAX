import { ServiceItem } from "@/types/services";

export const ALL_SERVICES: ServiceItem[] = [
  // 1. BUSINESS REGISTRATION
  {
    id: "srv_pvt_ltd",
    slug: "private-limited-company-registration",
    title: "Private Limited Company Registration",
    shortDescription: "Incorporate your company with SPICe+ MCA approval, PAN, TAN, MOA, AOA, and 2 Director DINs.",
    category: "business_registration",
    tagline: "India's Most Popular Corporate Entity for Funded Startups",
    startingPrice: 6999,
    turnaroundTime: "5 - 7 Business Days",
    overview: "A Private Limited Company is the most recognized corporate legal structure in India, offering limited liability protection, high investor credibility, and perpetual succession. WEBINTAX handles the complete SPICe+ MCA process end-to-end with expert verification.",
    benefits: [
      "100% Limited Liability Protection for Founders",
      "Eligible for Seed, Angel & Venture Capital Funding",
      "Independent Legal Corporate Entity with Perpetual Succession",
      "Attract top talent with Employee Stock Option Plans (ESOPs)"
    ],
    eligibility: [
      "Minimum 2 Shareholders & 2 Directors",
      "At least one Director must be an Indian Resident",
      "Unique business name compliant with MCA guidelines",
      "Valid registered office address in India"
    ],
    documentsRequired: [
      "PAN Card & Aadhaar / Passport of all Directors",
      "Latest Bank Statement / Electricity Bill (less than 2 months old)",
      "Registered Office proof: Electricity bill & NOC from property owner",
      "Passport-size photographs and specimen signature"
    ],
    processSteps: [
      { step: 1, title: "Name Reservation (RUN)", description: "Unique name search and RUN/SPICe+ Part A approval by MCA." },
      { step: 2, title: "DSC & DIN Allocation", description: "Class-3 Digital Signature Certificates and Director Identification Numbers issued." },
      { step: 3, title: "SPICe+ Part B & Charter Drafting", description: "Drafting MoA, AoA, AGILE-PRO-S (EPFO, ESIC, Professional Tax, Bank Account)." },
      { step: 4, title: "Incorporation Certificate & PAN/TAN", description: "Receipt of COI with CIN, PAN, TAN, and corporate bank kit." }
    ],
    pricingTiers: [
      {
        id: "pvt_standard",
        name: "Standard Incorporation",
        price: 6999,
        originalPrice: 11999,
        turnaroundDays: 7,
        deliverables: ["2 Class-3 DSCs", "Name Approval", "MOA & AOA Drafting", "Certificate of Incorporation", "PAN & TAN Allocation", "Zero Balance Corporate Bank Account Setup"],
        isPopular: true
      },
      {
        id: "pvt_premium",
        name: "Startup Launchpad Kit",
        price: 13999,
        originalPrice: 21999,
        turnaroundDays: 5,
        deliverables: ["Everything in Standard", "GST Registration", "MSME / Udyam Certificate", "Startup India DPIIT Recognition", "Commencement of Business (INC-20A) Filing", "1-Year Share Certificate Generation"]
      }
    ],
    faqs: [
      { question: "What is the minimum capital required for a Private Limited Company?", answer: "There is no minimum paid-up capital requirement under the Companies Act, 2013. You can start with as low as ₹1,000." },
      { question: "Do directors need to visit a government office in person?", answer: "No, the entire process is 100% digital. WEBINTAX handles the complete SPICe+ MCA filing online." }
    ],
    iconName: "Building2",
    badge: "Most Popular",
    isActive: true
  },
  {
    id: "srv_llp",
    slug: "llp-registration",
    title: "Limited Liability Partnership (LLP)",
    shortDescription: "Ideal blend of partnership flexibility and corporate limited liability with lower compliance overhead.",
    category: "business_registration",
    tagline: "Low Maintenance & Minimal Statutory Audit Thresholds",
    startingPrice: 5499,
    turnaroundTime: "6 - 8 Business Days",
    overview: "LLP is the preferred structure for professional service firms, consultancies, and family businesses seeking corporate status without rigorous MCA board meeting compliance.",
    benefits: [
      "No mandatory audit until ₹40 Lakh turnover or ₹25 Lakh contribution",
      "No restriction on maximum number of partners",
      "Lower compliance costs compared to Private Limited"
    ],
    eligibility: ["Minimum 2 designated partners", "At least 1 resident Indian partner"],
    documentsRequired: ["PAN & ID proof of partners", "Proof of registered premises", "Partner agreement terms"],
    processSteps: [
      { step: 1, title: "DSC & DPIN", description: "Class-3 DSC for designated partners" },
      { step: 2, title: "Name Approval (RUN-LLP)", description: "MCA name reservation" },
      { step: 3, title: "FiLLiP Form Filing", description: "Incorporation submission with RoC" },
      { step: 4, title: "LLP Agreement (Form 3)", description: "Drafting and stamping within 30 days" }
    ],
    pricingTiers: [
      {
        id: "llp_essential",
        name: "Essential LLP",
        price: 5499,
        originalPrice: 8999,
        turnaroundDays: 7,
        deliverables: ["2 DSCs", "Name Approval", "LLP Incorporation Certificate", "PAN & TAN", "Standard LLP Agreement Drafting"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "Can an LLP be converted to a Private Limited Company later?", answer: "Yes, an LLP can be converted into a Private Limited Company under Section 366 of the Companies Act, 2013." }
    ],
    iconName: "Scale",
    badge: "Best for Consultancies",
    isActive: true
  },
  {
    id: "srv_opc",
    slug: "one-person-company-registration",
    title: "One Person Company (OPC)",
    shortDescription: "Form a corporate entity as a single entrepreneur with complete corporate protection and single shareholding.",
    category: "business_registration",
    tagline: "Solo Entrepreneurship with Corporate Identity",
    startingPrice: 5999,
    turnaroundTime: "5 - 7 Business Days",
    overview: "Enables single founders to enjoy limited liability without requiring a co-founder or second shareholder.",
    benefits: ["Single owner control", "Separate legal entity", "Easy loan eligibility over proprietorship"],
    eligibility: ["1 Indian citizen resident shareholder", "1 designated nominee"],
    documentsRequired: ["PAN, Aadhaar of Founder & Nominee", "Nominee consent form (INC-3)", "Registered address proof"],
    processSteps: [
      { step: 1, title: "DSC & Nominee Consent", description: "Digital signatures and nominee formalities" },
      { step: 2, title: "SPICe+ Filing", description: "MoA, AoA and single-member corporate charter" },
      { step: 3, title: "Incorporation & Bank Kit", description: "COI, PAN, TAN and current account" }
    ],
    pricingTiers: [
      {
        id: "opc_standard",
        name: "OPC Complete",
        price: 5999,
        originalPrice: 9999,
        turnaroundDays: 6,
        deliverables: ["1 DSC", "Name Approval", "MoA & AoA", "COI, PAN & TAN", "Nominee documentation"],
        isPopular: false
      }
    ],
    faqs: [
      { question: "Who can be a nominee in an OPC?", answer: "Any natural person who is an Indian citizen and resident can be nominated with prior written consent." }
    ],
    iconName: "UserCheck",
    isActive: true
  },

  // 2. TAX & GST
  {
    id: "srv_gst_registration",
    slug: "gst-registration-online",
    title: "GST Registration Online",
    shortDescription: "Obtain your 15-digit GSTIN with Aadhaar authentication and 100% accurate HSN/SAC code mapping.",
    category: "tax_and_gst",
    tagline: "Seamless GSTIN Generation in 3 - 5 Business Days",
    startingPrice: 1499,
    turnaroundTime: "3 - 5 Business Days",
    overview: "Mandatory for businesses with turnover exceeding ₹40 Lakhs (Goods) / ₹20 Lakhs (Services), interstate suppliers, e-commerce sellers, and voluntary registrations for input tax credit (ITC).",
    benefits: [
      "100% Eligible to claim Input Tax Credit (ITC)",
      "Sell legally across India and on Amazon, Flipkart, Blinkit",
      "Boost corporate buyer trust and tender participation eligibility"
    ],
    eligibility: ["Turnover > ₹40L/₹20L or interstate commerce or voluntary"],
    documentsRequired: ["PAN Card of business/applicant", "Aadhaar Card with linked mobile number", "Cancelled Cheque or Bank Statement", "Electricity Bill & Rent Agreement / NOC for premises"],
    processSteps: [
      { step: 1, title: "Application Drafting (REG-01)", description: "HSN/SAC mapping and documentation review by GST Expert" },
      { step: 2, title: "Aadhaar e-KYC Verification", description: "Instant OTP biometric authentication" },
      { step: 3, title: "ARN Generation & Officer Approval", description: "Tracking Application Reference Number through GST Portal" },
      { step: 4, title: "GSTIN Certificate Delivery", description: "Issuance of Form GST REG-06 with login credentials" }
    ],
    pricingTiers: [
      {
        id: "gst_reg_standard",
        name: "GST Registration Standard",
        price: 1499,
        originalPrice: 2999,
        turnaroundDays: 4,
        deliverables: ["HSN/SAC Mapping", "REG-01 Filing", "Aadhaar e-KYC Support", "ARN Tracking", "GST Certificate (REG-06)"],
        isPopular: true
      },
      {
        id: "gst_reg_plus_filing",
        name: "GST Starter + 3 Months Filing",
        price: 3999,
        originalPrice: 6999,
        turnaroundDays: 3,
        deliverables: ["Everything in Standard", "3 Months GSTR-1 & GSTR-3B Filings", "Input Tax Credit Reconciliation", "Dedicated GST Account Manager"]
      }
    ],
    faqs: [
      { question: "Is physical site verification mandatory for GST?", answer: "Normally, Aadhaar authentication bypasses physical verification. If opted out or flagged by risk algorithms, a site visit may be initiated." }
    ],
    iconName: "Receipt",
    badge: "Instant Filing",
    isActive: true
  },
  {
    id: "srv_gst_filing",
    slug: "gst-return-filing",
    title: "Monthly / Quarterly GST Return Filing",
    shortDescription: "Timely filing of GSTR-1, GSTR-3B, GSTR-9 annual returns with 2B ITC reconciliation to prevent notices.",
    category: "tax_and_gst",
    tagline: "Zero Late Fees, Accurate 2B Matching, Maximum ITC",
    startingPrice: 999,
    turnaroundTime: "Monthly Recurring",
    overview: "Avoid penal interest of 18% p.a. and late fee fines of up to ₹50/day. WEBINTAX provides automated invoice parsing and expert reconciliation between your purchase register and GSTR-2B.",
    benefits: [
      "Zero missed deadlines or late fee penalties",
      "Maximizes eligible Input Tax Credit without discrepancies",
      "Automated warning flags for non-compliant vendor GSTINs"
    ],
    eligibility: ["All active GSTIN holders (regular or composition)"],
    documentsRequired: ["Sales Invoices Summary", "Purchase Bills / Register", "Bank Statements for the month/quarter"],
    processSteps: [
      { step: 1, title: "Data Ingestion", description: "Upload sales and purchase register (Excel/Tally/Zoho)" },
      { step: 2, title: "GSTR-2B ITC Matching", description: "Systematic reconciliation of supplier invoices and ITC eligibility" },
      { step: 3, title: "Tax Challan & Client Approval", description: "Computation of net tax payable after ITC offset" },
      { step: 4, title: "GSTR-1 & 3B Submission", description: "Government portal acknowledgment generated" }
    ],
    pricingTiers: [
      {
        id: "gst_filing_monthly",
        name: "Monthly Filing (Up to 100 Invoices)",
        price: 999,
        originalPrice: 1999,
        billingPeriod: "monthly",
        turnaroundDays: 2,
        deliverables: ["GSTR-1 & GSTR-3B Monthly Filing", "GSTR-2B ITC Reconciliation", "Tax Payment Challan Support", "ARN Acknowledgments"],
        isPopular: true
      },
      {
        id: "gst_filing_annual_pack",
        name: "Annual GST Compliance Package",
        price: 9999,
        originalPrice: 18000,
        billingPeriod: "annual",
        turnaroundDays: 2,
        deliverables: ["12 Months GSTR-1 & 3B", "GSTR-9 Annual Return", "GSTR-9C Reconciliation", "Notice Reply Advisory Included"]
      }
    ],
    faqs: [
      { question: "What happens if a supplier does not upload their invoice in GSTR-1?", answer: "Under Rule 36(4), you cannot claim ITC for invoices not reflected in GSTR-2B. We provide automated vendor follow-up reports." }
    ],
    iconName: "FileCheck2",
    badge: "Essential",
    isActive: true
  },
  {
    id: "srv_itr_filing",
    slug: "income-tax-return-filing",
    title: "Income Tax Return (ITR) Filing",
    shortDescription: "Expert-assisted ITR-1 to ITR-7 filing for Salaried individuals, Freelancers, Capital Gains & Businesses.",
    category: "tax_and_gst",
    tagline: "Maximize Deductions under Old vs New Tax Regime",
    startingPrice: 999,
    turnaroundTime: "24 - 48 Hours",
    overview: "Accurate ITR filing verified against AIS, TIS, and Form 26AS by professional tax consultants. We optimize between the Old and New tax regimes to ensure maximum legitimate tax savings.",
    benefits: [
      "Comparison matrix between Old and New Tax Regime",
      "Seamless processing of Form 16, Capital Gains (crypto/stocks/property)",
      "Zero notice risk with expert-verified computation and e-verification"
    ],
    eligibility: ["Salaried, Professionals, Traders, Companies, NRIs"],
    documentsRequired: ["Form 16 / Form 16A", "Form 26AS & AIS / TIS", "Bank Account Statements", "Trading P&L reports (for stock/F&O traders)"],
    processSteps: [
      { step: 1, title: "Document & AIS Check", description: "Cross-verification with IT department database" },
      { step: 2, title: "Tax Computation", description: "Calculation of total income, deductions, and regime comparison" },
      { step: 3, title: "Consultant Review Call", description: "Review of computation and client approval" },
      { step: 4, title: "ITD E-Filing & ITR-V", description: "Submission on e-filing portal and ITR-V generation" }
    ],
    pricingTiers: [
      {
        id: "itr_salaried",
        name: "Salaried Individual (Single Form 16)",
        price: 999,
        originalPrice: 1999,
        turnaroundDays: 1,
        deliverables: ["Form 16 Analysis", "Old vs New Regime Optimization", "AIS / 26AS Matching", "ITR-1 / ITR-2 Filing", "ITR-V Acknowledgment"],
        isPopular: true
      },
      {
        id: "itr_capital_gains",
        name: "Capital Gains & Traders (Stocks/F&O/Crypto)",
        price: 2999,
        originalPrice: 5999,
        turnaroundDays: 2,
        deliverables: ["Broker P&L Ingestion (Zerodha/Groww/Angel)", "Foreign Assets & RSUs", "Loss Set-off & Carry Forward", "ITR-2 / ITR-3 Filing", "Expert Sign-off"]
      },
      {
        id: "itr_business_44ad",
        name: "Presumptive Taxation (44AD / 44ADA)",
        price: 3499,
        originalPrice: 6999,
        turnaroundDays: 2,
        deliverables: ["Presumptive Income Calculation", "Balance Sheet & P&L Drafting", "Advance Tax Guidance", "ITR-4 Filing"]
      }
    ],
    faqs: [
      { question: "Can I switch between Old and New Tax Regimes every year?", answer: "Salaried individuals can choose each year at the time of filing. Individuals with business/profession income have limited switching rights." }
    ],
    iconName: "FileSpreadsheet",
    badge: "Tax Season Special",
    isActive: true
  },
  {
    id: "srv_tax_audit",
    slug: "tax-audit-section-44ab",
    title: "Tax Audit u/s 44AB",
    shortDescription: "Statutory tax audit assistance and computation reconciliation with Form 3CA/3CB and Form 3CD.",
    category: "tax_and_gst",
    tagline: "Rigorous Tax Audit Support for Businesses with Turnover > ₹1 Crore",
    startingPrice: 14999,
    turnaroundTime: "7 - 10 Business Days",
    overview: "Mandatory statutory tax audit compliance under Section 44AB of the Income Tax Act for businesses exceeding statutory turnover thresholds, conducted with meticulous adherence to statutory audit standards.",
    benefits: ["Avoid penalties under Section 271B (0.5% of turnover)", "Full compliance with 44-point Form 3CD disclosures"],
    eligibility: ["Businesses with turnover > ₹1 Cr (or ₹10 Cr if cash transactions < 5%)", "Professionals with gross receipts > ₹50 Lakhs"],
    documentsRequired: ["Audited Financials", "Bank Statements", "TDS Returns", "Stock Register"],
    processSteps: [
      { step: 1, title: "Ledger Scrutiny", description: "Verification of vouching, expenses, and statutory dues" },
      { step: 2, title: "Form 3CD Preparation", description: "Drafting of 44 detailed audit clauses" },
      { step: 3, title: "Audit Review & Signing", description: "Verification and digital sign-off by statutory auditor" },
      { step: 4, title: "Portal Upload & Client Approval", description: "Acceptance by assessee on Income Tax Portal" }
    ],
    pricingTiers: [
      {
        id: "tax_audit_std",
        name: "Standard 44AB Audit",
        price: 14999,
        originalPrice: 24999,
        turnaroundDays: 10,
        deliverables: ["Books Examination", "Form 3CB-3CD Report", "TDS/GST Cross Reconciliation", "Digital Signature Upload"],
        isPopular: false
      }
    ],
    faqs: [
      { question: "What is the penalty for not completing tax audit on time?", answer: "Section 271B levies a penalty of 0.5% of total sales/turnover or ₹1,50,000, whichever is lower." }
    ],
    iconName: "FileSearch",
    isActive: true
  },

  // 3. CORPORATE MCA COMPLIANCE
  {
    id: "srv_mca_annual",
    slug: "mca-annual-compliance-roc",
    title: "MCA Annual RoC Compliance (AOC-4 & MGT-7)",
    shortDescription: "Mandatory annual filing with Ministry of Corporate Affairs, Board Reports, AGM notices, and DIR-3 KYC.",
    category: "corporate_mca",
    tagline: "Protect Company Status & Avoid ₹100/Day RoC Penalties",
    startingPrice: 7999,
    turnaroundTime: "5 - 7 Business Days",
    overview: "Every registered Private Limited Company and LLP must file financial statements (Form AOC-4) and Annual Returns (Form MGT-7/7A) with the Registrar of Companies every financial year.",
    benefits: [
      "Avoid heavy additional government fees of ₹100 per day of delay",
      "Prevent Director disqualification under Section 164(2)",
      "Maintains Active corporate status for banking and funding"
    ],
    eligibility: ["All Private Limited Companies, OPCs, and Section 8 entities"],
    documentsRequired: ["Audited Balance Sheet & P&L", "Director Details & Shareholding Pattern", "Board Meeting & AGM Minutes"],
    processSteps: [
      { step: 1, title: "Financials Review", description: "Review of Balance Sheet, P&L, and Notes to Accounts" },
      { step: 2, title: "Secretarial Drafting", description: "Drafting Board Report, AGM Notices, and Form MGT-7" },
      { step: 3, title: "Director KYC Verification", description: "Web-based or document DIR-3 KYC completion" },
      { step: 4, title: "RoC Form Upload", description: "Digital signing with Director & CS DSCs on V3 portal" }
    ],
    pricingTiers: [
      {
        id: "mca_annual_pack",
        name: "Annual RoC Compliance Bundle",
        price: 7999,
        originalPrice: 14999,
        turnaroundDays: 7,
        deliverables: ["Form AOC-4 (Financials)", "Form MGT-7/7A (Annual Return)", "Board Resolutions & Minutes", "DIR-3 KYC for 2 Directors", "RoC Challans"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "What is the consequence of non-filing of AOC-4 and MGT-7?", answer: "RoC charges ₹100 per day per form with no upper ceiling, and directors can face disqualification for 5 years." }
    ],
    iconName: "Briefcase",
    badge: "Mandatory",
    isActive: true
  },

  // 4. TRADEMARK & IP
  {
    id: "srv_trademark_reg",
    slug: "trademark-registration-online",
    title: "Trademark Registration Online",
    shortDescription: "Protect your brand name, logo, or slogan across 45 classes with preliminary search and TM symbol rights.",
    category: "trademark_and_ip",
    tagline: "Defend Your Brand Identity with TM and ® Symbols",
    startingPrice: 2499,
    turnaroundTime: "24 Hours for TM Application",
    overview: "Secure exclusive legal ownership of your brand name, logo, or tagline. Our IP attorneys conduct a deep search across the Trademark Registry to maximize grant probability and file Form TM-A.",
    benefits: [
      "Use the ™ symbol immediately after government filing",
      "Exclusive legal monopoly over brand name and logo across India",
      "Valid for 10 years and renewable indefinitely"
    ],
    eligibility: ["Startups, Individuals, Partnerships, Corporates"],
    documentsRequired: ["Brand Name / Logo artwork", "Applicant ID & Address proof", "User Affidavit (if brand is already in commercial use)", "Power of Attorney (Form TM-48)"],
    processSteps: [
      { step: 1, title: "Class & Conflict Search", description: "Thorough clearance search across all 45 classes" },
      { step: 2, title: "TM-48 & Documentation", description: "Drafting authorization and user date affidavits" },
      { step: 3, title: "Government E-Filing", description: "Form TM-A submission with Indian Patent & TM Office" },
      { step: 4, title: "TM Application Number", description: "Instant receipt allowing immediate legal use of ™ symbol" }
    ],
    pricingTiers: [
      {
        id: "tm_standard",
        name: "Individual / Startup Rate",
        price: 2499,
        originalPrice: 4999,
        turnaroundDays: 1,
        deliverables: ["Comprehensive Trademark Search", "Class Identification", "Form TM-A Drafting", "Filing with IP India Portal", "TM Application Number in 24h"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "What is the difference between ™ and ®?", answer: "™ can be used immediately upon filing Form TM-A. ® can only be used after the Trademark Office successfully issues the Registration Certificate." }
    ],
    iconName: "ShieldCheck",
    badge: "24-Hour TM Filing",
    isActive: true
  },

  // 5. ACCOUNTING & CFO
  {
    id: "srv_virtual_cfo",
    slug: "virtual-cfo-services",
    title: "Virtual CFO & Strategic Financial Advisory",
    shortDescription: "Strategic financial leadership for high-growth businesses: MIS reporting, cash flow forecasting, budget controls.",
    category: "accounting_and_cfo",
    tagline: "Executive Financial Leadership at a Fraction of Full-Time Cost",
    startingPrice: 19999,
    turnaroundTime: "Ongoing Retainer",
    overview: "Get senior financial consultant oversight for your financial strategy, investor reporting, unit economics, budget governance, and operational profitability.",
    benefits: [
      "Experienced Virtual CFO without executive salary commitments",
      "Monthly Board-ready MIS reports and KPI dashboards",
      "Working capital optimization and runway management"
    ],
    eligibility: ["Growing businesses with ARR > ₹1 Crore"],
    documentsRequired: ["Accounting software access", "Bank statements", "Existing financial models"],
    processSteps: [
      { step: 1, title: "Diagnostic Audit", description: "Review of chart of accounts and historical leakages" },
      { step: 2, title: "Financial Framework", description: "Setting up automated reporting and KPI trackers" },
      { step: 3, title: "Monthly Strategy Meets", description: "Review of variance analysis and cash forecasts" }
    ],
    pricingTiers: [
      {
        id: "cfo_growth",
        name: "Growth Plan",
        price: 19999,
        originalPrice: 35000,
        billingPeriod: "monthly",
        turnaroundDays: 3,
        deliverables: ["Monthly P&L / Balance Sheet Review", "Investor MIS Deck", "Cash Flow Forecasting", "Bi-weekly Advisory Calls", "Vendor & Payroll Audit"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "How does a Virtual CFO differ from a bookkeeper?", answer: "Bookkeepers record historical transactions; a Virtual CFO analyzes future trajectory, profitability, cash flow runways, and tax structures." }
    ],
    iconName: "TrendingUp",
    badge: "Fintech Leader",
    isActive: true
  },
  {
    id: "srv_cloud_bookkeeping",
    slug: "cloud-accounting-bookkeeping",
    title: "Cloud Bookkeeping & Payroll Management",
    shortDescription: "Accurate double-entry bookkeeping on Zoho Books, Tally Prime, or QuickBooks with monthly bank reconciliations.",
    category: "accounting_and_cfo",
    tagline: "Audit-Ready Books Every Single Day",
    startingPrice: 4999,
    turnaroundTime: "Monthly Retainer",
    overview: "Complete hands-off bookkeeping by experienced accountants. We record invoices, reconcile multi-currency bank accounts, process employee payroll, and deduct TDS/PF/ESI.",
    benefits: [
      "Real-time visibility into business income and expenditure",
      "100% bank and credit card statement reconciliations",
      "Automated payslips, TDS on salaries, and PF/ESIC compliances"
    ],
    eligibility: ["Any business wanting clean, transparent books"],
    documentsRequired: ["Sales & Purchase bills", "Bank statements", "Salary muster"],
    processSteps: [
      { step: 1, title: "Software Integration", description: "Setup or migration to Zoho Books/Tally Prime" },
      { step: 2, title: "Transaction Posting", description: "Recording sales, purchases, bank feeds, and journals" },
      { step: 3, title: "Reconciliation & Reports", description: "Monthly trial balance, ledger verification, and MIS" }
    ],
    pricingTiers: [
      {
        id: "bookkeeping_starter",
        name: "Starter (Up to 150 Transactions)",
        price: 4999,
        originalPrice: 7999,
        billingPeriod: "monthly",
        turnaroundDays: 5,
        deliverables: ["Zoho/Tally Ledger Management", "Monthly Bank Reconciliation", "Profit & Loss / Balance Sheet", "TDS Computation", "Monthly Review Call"],
        isPopular: false
      }
    ],
    faqs: [
      { question: "Which accounting software do you support?", answer: "We support Zoho Books, Tally Prime, QuickBooks, ClearTax, and custom ERP systems." }
    ],
    iconName: "Coins",
    isActive: true
  },

  // 6. LICENSES & CERTIFICATIONS
  {
    id: "srv_msme_udyam",
    slug: "msme-udyam-registration",
    title: "Udyam MSME Registration",
    shortDescription: "Get Government of India MSME Certificate for collateral-free bank loans, subsidies, and 45-day payment protection.",
    category: "licenses_and_certifications",
    tagline: "45-Day Buyer Payment Protection & Collateral-Free Loans",
    startingPrice: 999,
    turnaroundTime: "24 - 48 Hours",
    overview: "Udyam Registration is the official recognition under the Ministry of MSME. It unlocks vital statutory benefits like the 45-day payment rule under Section 43B(h) of the Income Tax Act, lower interest rates, and patent subsidies.",
    benefits: [
      "Strict legal protection against delayed buyer payments under Section 43B(h)",
      "Priority sector lending and lower interest rates from commercial banks",
      "50% government fee subsidy on Trademark and Patent filings"
    ],
    eligibility: ["Micro, Small, or Medium enterprises (Proprietors, LLPs, Companies)"],
    documentsRequired: ["Aadhaar Card linked to Mobile", "PAN Card of entity", "Investment and Turnover details"],
    processSteps: [
      { step: 1, title: "Data Verification", description: "Verification of PAN & Aadhaar on government database" },
      { step: 2, title: "Udyam Portal Submission", description: "NIC code selection and investment classification" },
      { step: 3, title: "Udyam Certificate Issuance", description: "Instant generation of QR-coded Government Certificate" }
    ],
    pricingTiers: [
      {
        id: "udyam_fast",
        name: "Express Udyam Certificate",
        price: 999,
        originalPrice: 1999,
        turnaroundDays: 1,
        deliverables: ["Classification Review", "Udyam Filing", "QR-coded Official Certificate", "45-Day Payment Rule Guide"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "Is there any renewal required for Udyam Registration?", answer: "No, Udyam Registration is a one-time process and does not expire." }
    ],
    iconName: "Award",
    badge: "High Benefit",
    isActive: true
  },
  {
    id: "srv_fssai",
    slug: "fssai-food-license",
    title: "FSSAI Food Safety License",
    shortDescription: "Basic registration, State, or Central Food Safety license for restaurants, food brands, and cloud kitchens.",
    category: "licenses_and_certifications",
    tagline: "Mandatory for Swiggy, Zomato & Packaged Foods",
    startingPrice: 1999,
    turnaroundTime: "5 - 7 Business Days",
    overview: "Every food business operator (FBO) involved in manufacturing, processing, storage, distribution, or sale of food products must mandatorily hold an FSSAI license or registration.",
    benefits: ["Mandatory to list on Zomato, Swiggy, Zepto, Blinkit", "Ensures hygiene compliance and legal consumer confidence"],
    eligibility: ["Restaurants, Cloud Kitchens, D2C Food Brands, Caterers"],
    documentsRequired: ["Photo ID of FBO", "Kitchen Layout & Blueprint", "Premises proof & NOC", "Water test report (if applicable)"],
    processSteps: [
      { step: 1, title: "Category Selection", description: "Basic (Turnover < 12L) vs State License assessment" },
      { step: 2, title: "FoSCoS Portal Filing", description: "Form A/B submission with product category mapping" },
      { step: 3, title: "14-Digit FSSAI License", description: "Official Certificate issuance" }
    ],
    pricingTiers: [
      {
        id: "fssai_basic",
        name: "FSSAI Basic Registration (1 Year)",
        price: 1999,
        originalPrice: 3499,
        turnaroundDays: 5,
        deliverables: ["FoSCoS Filing", "Product Categorization", "14-digit License Generation", "Display Notice Kit"],
        isPopular: true
      }
    ],
    faqs: [
      { question: "Can I sell food online without FSSAI?", answer: "No, e-commerce food aggregators strictly mandate a valid FSSAI license before onboarding." }
    ],
    iconName: "UtensilsCrossed",
    isActive: true
  }
];

export const SERVICE_CATEGORIES = [
  { id: "all", label: "All Services" },
  { id: "business_registration", label: "Business Setup", icon: "Building2" },
  { id: "tax_and_gst", label: "Tax & GST", icon: "Receipt" },
  { id: "corporate_mca", label: "Corporate Compliance", icon: "Briefcase" },
  { id: "trademark_and_ip", label: "Trademark & IP", icon: "ShieldCheck" },
  { id: "accounting_and_cfo", label: "Virtual CFO & Accounting", icon: "TrendingUp" },
  { id: "licenses_and_certifications", label: "Licenses & MSME", icon: "Award" },
] as const;
