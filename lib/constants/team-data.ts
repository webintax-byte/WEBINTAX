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
    designation: "Auditor | Co - Partner",
    qualifications: ["Auditor", "Tax Consultant", "Corporate Financial Advisor"],
    membershipNumber: "WEBINTAX / AUDIT / 01",
    specialization: "Income Tax, GST Law & Statutory Filings, ROC Governance & Trust Registration",
    bio: "Yusuf Ahmed A is Co-Partner and Auditor at WEBINTAX. With deep experience across statutory audits, corporate compliance, and government portal e-filings, Yusuf oversees compliance architecture, tax optimization strategies, and trust/NGO statutory registrations for enterprise and growing business clients.",
    practiceAreas: [
      "Income Tax Filing & Scrutiny Defense",
      "GST Registration & Recurring Monthly Filing",
      "ROC Registration & Secretarial Governance",
      "TDS Filing & 26AS/AIS Reconciliation",
      "Society / Trust / NGO Statutory Registration",
      "IEC (Import Export Code) Registration",
      "Corporate Book Keeping & Accounting",
    ],
    experienceHighlights: [
      "Lead auditor advising businesses across Tamil Nadu on GST & Income Tax optimization",
      "Managed hundreds of successful ROC company and LLP registrations",
      "Specialist in Trust and NGO statutory formation and 12A/80G compliance",
    ],
    phone: "+91 89036 23148",
    email: "Yusufahmed@webintax.com",
    secondaryEmail: "Audit@webintax.com",
    cardImage: "/images/cards/yusuf-ahmed-card.jpg",
    linkedin: "https://linkedin.com/company/webintax",
  },
  {
    id: "praveen-vijayan",
    slug: "praveen-vijayan",
    name: "Praveen Vijayan",
    designation: "Auditor | Co - Partner",
    qualifications: ["Auditor", "Tax Consultant", "Business Structuring Specialist"],
    membershipNumber: "WEBINTAX / AUDIT / 02",
    specialization: "Corporate Taxation, ROC Filings, GST Audit, Trade Licensing & Financial Books",
    bio: "Praveen Vijayan is Co-Partner and Auditor at WEBINTAX. Praveen guides entrepreneurs through the lifecycle of company registration, statutory licensing, input tax credit realization, and complete business bookkeeping. He leads client engagement and statutory audits for partnership firms, private limited entities, and traders.",
    practiceAreas: [
      "Income Tax Filing & Advance Tax Planning",
      "GST Registration, Amendment & E-way Bill",
      "ROC Annual Compliance (AOC-4 & MGT-7)",
      "TDS Filing & Quarterly Returns",
      "Society & Trust Deed Registrations",
      "IEC Registration & Foreign Trade Advisory",
      "Book keeping & Management Accounting",
    ],
    experienceHighlights: [
      "Extensive track record in seamless business entity incorporations and GST audits",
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
    name: "Aaqib Musthafa CMA.,",
    designation: "Auditor | Co - Partner",
    qualifications: ["CMA (Cost and Management Accountant)", "Auditor", "Payroll & Labor Law Advisor"],
    membershipNumber: "WEBINTAX / CMA / 03",
    specialization: "Cost Audit, Financial Consultancy, ESI & PF Payroll, Project CMA Reports & Net Worth Estimation",
    bio: "Aaqib Musthafa is a qualified Cost and Management Accountant (CMA) and Co-Partner at WEBINTAX. Aaqib specializes in cost management, industrial project appraisal reports (CMA reports for bank loan financing), net worth certification, and statutory labor compliances including ESI, PF, and corporate payroll.",
    practiceAreas: [
      "CMA (Project Report) for Bank Financing & Loans",
      "Net worth Certification & Project Cost Estimation",
      "ESI & PF Registration, Monthly E-Returns & Labor Compliance",
      "Financial Consultancy & Fractional Cost Controller",
      "Income Tax & Corporate GST Filings",
      "TDS Filing & Quarterly Compliance",
      "Corporate Book Keeping & Virtual Accounting",
    ],
    experienceHighlights: [
      "Formulated detailed CMA project reports securing millions in MSME and corporate bank facilities",
      "Heads labor statutory compliance, payroll structuring, and ESI/PF registration desk",
      "Certified Cost and Management Accountant providing high-impact financial controller solutions",
    ],
    phone: "+91 6381 139 685",
    email: "Aaqib@webintax.com",
    secondaryEmail: "Audit@webintax.com",
    cardImage: "/images/cards/aaqib-musthafa-card.jpg",
    linkedin: "https://linkedin.com/company/webintax",
  },
];
