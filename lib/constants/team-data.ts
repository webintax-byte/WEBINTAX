export interface TeamMember {
  id: string;
  slug: string;
  name: string;
  designation: string;
  qualifications: string[];
  membershipNumber?: string;
  specialization: string;
  bio: string;
  practiceAreas: string[];
  experienceHighlights: string[];
  phone: string;
  email: string;
  secondaryEmail?: string;
  cardImage?: string;
  linkedin?: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "yusuf-ahmed-a",
    slug: "yusuf-ahmed-a",
    name: "Yusuf Ahmed A",
    designation: "Tax Consultant | Co-Partner",
    qualifications: ["Tax Consultant", "Corporate Financial Advisor"],
    specialization: "Income Tax, GST Law & Statutory Filings, ROC Compliance & Trust Documentation",
    bio: "Yusuf Ahmed A is Co-Partner and Senior Tax Consultant at WEBINTAX. With extensive experience across corporate tax compliance, GST, and statutory e-filings, Yusuf oversees compliance architecture, tax optimization strategies, and trust/NGO statutory registrations for growing businesses and enterprises.",
    practiceAreas: [
      "Income Tax Filing & Assessment Support",
      "GST Registration & Recurring Monthly Filing",
      "ROC Registration & Secretarial Filings",
      "TDS Filing & 26AS/AIS Reconciliation",
      "Society / Trust / NGO Statutory Registration",
      "IEC (Import Export Code) Registration",
      "Corporate Bookkeeping & Accounting Support",
    ],
    experienceHighlights: [
      "Lead tax consultant advising businesses across Tamil Nadu on GST & Income Tax compliance",
      "Assisted hundreds of successful ROC company and LLP registrations",
      "Specialist in Trust and NGO statutory formation and 12A/80G compliance filings",
    ],
    phone: "+91 9345 632001",
    email: "Yusufahmed@webintax.com",
    secondaryEmail: "Audit@webintax.com",
    cardImage: "/images/cards/yusuf-ahmed-card.jpg",
    linkedin: "https://linkedin.com/company/webintax",
  },
  {
    id: "praveen-vijayan",
    slug: "praveen-vijayan",
    name: "Praveen Vijayan",
    designation: "Business Consultant | Co-Partner",
    qualifications: ["Business Consultant", "Corporate Structuring Specialist"],
    specialization: "Corporate Taxation, ROC Filings, GST Compliance, Trade Licensing & Financial Books",
    bio: "Praveen Vijayan is Co-Partner and Business Consultant at WEBINTAX. Praveen guides entrepreneurs through the lifecycle of company registration, statutory licensing, input tax credit realization, and complete business bookkeeping. He leads client engagement for partnership firms, private limited entities, and commercial traders.",
    practiceAreas: [
      "Income Tax Filing & Advance Tax Planning",
      "GST Registration, Amendment & E-way Bill",
      "ROC Annual Compliance (AOC-4 & MGT-7)",
      "TDS Filing & Quarterly Returns",
      "Society & Trust Deed Registrations",
      "IEC Registration & Foreign Trade Advisory",
      "Bookkeeping & Management Accounting",
    ],
    experienceHighlights: [
      "Extensive track record in seamless business entity incorporations and GST filing support",
      "Direct advisor for corporate retail, manufacturing, and service businesses",
      "Handles prompt resolution of statutory tax notices and TDS discrepancies",
    ],
    phone: "+91 96292 62608",
    email: "praveen@webintax.com",
    secondaryEmail: "Audit@webintax.com",
    cardImage: "/images/cards/praveen-vijayan-card.jpg",
    linkedin: "https://linkedin.com/company/webintax",
  },
  {
    id: "aaqib-musthafa",
    slug: "aaqib-musthafa",
    name: "Aaqib Musthafa",
    designation: "Cost & Financial Consultant | Co-Partner",
    qualifications: ["Cost Consultant", "Financial Advisor", "Payroll & Labor Compliance Specialist"],
    specialization: "Financial Consultancy, ESI & PF Payroll, Project CMA Reports & Net Worth Estimation",
    bio: "Aaqib Musthafa is Co-Partner and Financial Consultant at WEBINTAX. Aaqib specializes in financial modeling, industrial project appraisal reports (CMA reports for bank loan financing), net worth estimation, and corporate labor statutory compliances including ESI, PF, and enterprise payroll.",
    practiceAreas: [
      "CMA (Project Report) for Bank Financing & Loans",
      "Net Worth Statement & Project Cost Estimation",
      "ESI & PF Registration, Monthly E-Returns & Labor Compliance",
      "Financial Consultancy & Cost Planning",
      "Income Tax & Corporate GST Filings",
      "TDS Filing & Quarterly Compliance",
      "Corporate Bookkeeping & Virtual Accounting",
    ],
    experienceHighlights: [
      "Formulated detailed CMA project reports securing financing for MSME and commercial business units",
      "Heads labor statutory compliance, payroll structuring, and ESI/PF registration desk",
      "Provides high-impact financial planning and cost controller support for businesses",
    ],
    phone: "+91 6381 139 685",
    email: "Aaqib@webintax.com",
    secondaryEmail: "Audit@webintax.com",
    cardImage: "/images/cards/aaqib-musthafa-card.jpg",
    linkedin: "https://linkedin.com/company/webintax",
  },
];
