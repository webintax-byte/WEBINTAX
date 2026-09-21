export interface MegaMenuItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
  icon: string;
}

export interface MegaMenuCategory {
  title: string;
  slug: string;
  items: MegaMenuItem[];
}

export const MAIN_NAVIGATION = [
  {
    label: "Services",
    href: "/services",
    isMegaMenu: true,
  },
  {
    label: "Calculators",
    href: "/#calculators",
    isMegaMenu: false,
  },
  {
    label: "How It Works",
    href: "/#how-it-works",
    isMegaMenu: false,
  },
  {
    label: "Why WEBINTAX",
    href: "/#why-us",
    isMegaMenu: false,
  },
  {
    label: "FAQs",
    href: "/#faqs",
    isMegaMenu: false,
  },
  {
    label: "Contact",
    href: "/contact",
    isMegaMenu: false,
  },
];

export const MEGA_MENU_CATEGORIES: MegaMenuCategory[] = [
  {
    title: "Business Setup & Startups",
    slug: "business_registration",
    items: [
      {
        title: "Private Limited Company",
        href: "/services#srv_pvt_ltd",
        description: "Incorporate with SPICe+ MCA, PAN, TAN, & Bank A/c",
        badge: "Fast Track",
        icon: "Building2",
      },
      {
        title: "Limited Liability Partnership (LLP)",
        href: "/services#srv_llp",
        description: "Low compliance partner entity with limited liability",
        icon: "Scale",
      },
      {
        title: "One Person Company (OPC)",
        href: "/services#srv_opc",
        description: "Solo entrepreneur corporate incorporation",
        icon: "UserCheck",
      },
      {
        title: "Startup India DPIIT Recognition",
        href: "/services#startup_india",
        description: "Tax holidays under 80-IAC and Angel Tax exemption",
        badge: "Tax Exemption",
        icon: "Sparkles",
      },
    ],
  },
  {
    title: "GST & Indirect Taxes",
    slug: "tax_and_gst",
    items: [
      {
        title: "GST Registration Online",
        href: "/services#srv_gst_registration",
        description: "Aadhaar e-KYC verified 15-digit GSTIN generation",
        badge: "3-5 Days",
        icon: "Receipt",
      },
      {
        title: "Monthly GSTR-1 & 3B Filing",
        href: "/services#srv_gst_filing",
        description: "Accurate GSTR-2B ITC matching & zero delay penalties",
        icon: "FileCheck2",
      },
      {
        title: "GST Annual Return (GSTR-9/9C)",
        href: "/services#srv_gst_annual",
        description: "Annual audit reconciliation and tax liability certs",
        icon: "FolderCheck",
      },
      {
        title: "GST Notice Reply & Advisory",
        href: "/services#gst_notice",
        description: "Expert CA defense against DRC-01 and scrutiny",
        icon: "AlertCircle",
      },
    ],
  },
  {
    title: "Income Tax & Corporate Audits",
    slug: "income_tax",
    items: [
      {
        title: "ITR Filing for Individuals & Pros",
        href: "/services#srv_itr_filing",
        description: "Form 16, Capital Gains, Freelancers, 26AS matching",
        badge: "CA Verified",
        icon: "FileSpreadsheet",
      },
      {
        title: "Tax Audit u/s 44AB",
        href: "/services#srv_tax_audit",
        description: "Form 3CA/3CB-3CD statutory audit by practicing CA",
        icon: "FileSearch",
      },
      {
        title: "Advance Tax & TDS Compliance",
        href: "/services#tds_filing",
        description: "Quarterly 24Q, 26Q TDS returns and Form 16A generation",
        icon: "Calculator",
      },
      {
        title: "Virtual CFO & MIS Advisory",
        href: "/services#srv_virtual_cfo",
        description: "Senior strategic financial leadership on demand",
        badge: "Enterprise",
        icon: "TrendingUp",
      },
    ],
  },
  {
    title: "MCA, Trademarks & Licenses",
    slug: "mca_and_licenses",
    items: [
      {
        title: "MCA Annual Filing (AOC-4 & MGT-7)",
        href: "/services#srv_mca_annual",
        description: "Annual RoC compliance, Director KYC & minutes",
        badge: "Mandatory",
        icon: "Briefcase",
      },
      {
        title: "Trademark Registration",
        href: "/services#srv_trademark_reg",
        description: "24-hr Form TM-A filing across 45 goods & service classes",
        badge: "™ in 24h",
        icon: "ShieldCheck",
      },
      {
        title: "Udyam MSME Certificate",
        href: "/services#srv_msme_udyam",
        description: "Section 43B(h) 45-day payment protection & subsidies",
        icon: "Award",
      },
      {
        title: "FSSAI Food License",
        href: "/services#srv_fssai",
        description: "Food safety registration for cloud kitchens & D2C",
        icon: "UtensilsCrossed",
      },
    ],
  },
];
