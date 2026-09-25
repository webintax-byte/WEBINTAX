/**
 * Official Practice & Firm Contact Data for WEBINTAX
 * Extracted directly from official practice business cards and statutory filings.
 */

export interface PracticePartner {
  name: string;
  designation: string;
  qualifications: string;
  phone: string;
  cleanPhone: string;
  email: string;
  secondaryEmail: string;
  officeAddress: string;
  cardImage: string;
  specializations: string[];
}

export const WEBINTAX_OFFICIAL = {
  firmName: "WEBINTAX",
  legalTitle: "WEBINTAX Tax & Corporate Advisory Services",
  tagline: "SIMPLIFYING TAXES, MAXIMIZING SAVINGS",
  registeredOffice: "#31, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu, India",
  branchOffice: "#33, Vinayagapuram Road, Periya Allapuram, Vellore - 632 002, Tamil Nadu, India",
  primaryPhone: "+91 9087 632001",
  cleanPrimaryPhone: "919087632001",
  secondaryPhone: "+91 9345 632001",
  cleanSecondaryPhone: "919345632001",
  primaryEmail: "info@webintax.com",
  auditEmail: "Audit@webintax.com",
  websiteUrl: "https://www.webintax.com",
  websiteDomain: "www.webintax.com",
  googleMapsUrl: "https://maps.app.goo.gl/Ku1Qsjr813fKkTJ98",
  googleMapsFullUrl: "https://www.google.com/maps/place/Webintax/@12.8935966,79.1268916,17z/data=!4m7!3m6!1s0x3bad390032f17acd:0xfbfe04b4120e24fb!8m2!3d12.8935966!4d79.1268916!15sChB3ZWJpbnRheCB2ZWxsb3JlkgEPYWNjb3VudGluZ19maXJt4AEA!16s%2Fg%2F11xgwm3bn5",
  coordinates: {
    lat: 12.8935966,
    lng: 79.1268916,
    formatted: "12°53'36.9\"N 79°07'36.8\"E",
  },
  socialHandles: {
    facebook: "https://facebook.com/webintax",
    instagram: "https://instagram.com/webintax",
    linkedin: "https://linkedin.com/company/webintax",
    youtube: "https://youtube.com/@webintax",
    twitter: "https://x.com/webintax",
  },
  partners: [
    {
      name: "Yusuf Ahmed A",
      designation: "Tax Consultant | Co - Partner",
      qualifications: "Tax Consultant & Financial Advisor",
      phone: "+91 9345 632001",
      cleanPhone: "919345632001",
      email: "Yusufahmed@webintax.com",
      secondaryEmail: "Audit@webintax.com",
      officeAddress: "#33, Vinayagapuram Road, Periya Allapuram, Vellore - 02",
      cardImage: "/images/cards/yusuf-ahmed-card.jpg",
      specializations: [
        "Income Tax Filing",
        "GST Reg/Filing",
        "ROC Registration",
        "TDS Filing",
        "Society/Trust Registration",
        "IEC Registration",
        "Book keeping",
      ],
    },
    {
      name: "Praveen Vijayan",
      designation: "Business Consultant | Co - Partner",
      qualifications: "Business Consultant & Corporate Structuring",
      phone: "+91 96292 62608",
      cleanPhone: "919629262608",
      email: "praveen@webintax.com",
      secondaryEmail: "Audit@webintax.com",
      officeAddress: "#33, Vinayagapuram Road, Periya Allapuram, Vellore - 02",
      cardImage: "/images/cards/praveen-vijayan-card.jpg",
      specializations: [
        "Income Tax Filing",
        "GST Reg/Filing",
        "ROC Registration",
        "TDS Filing",
        "Society/Trust Registration",
        "IEC Registration",
        "Book keeping",
      ],
    },
    {
      name: "Aaqib Musthafa",
      designation: "Cost & Financial Consultant | Co - Partner",
      qualifications: "Cost & Financial Consultant",
      phone: "+91 6381 139 685",
      cleanPhone: "916381139685",
      email: "Aaqib@webintax.com",
      secondaryEmail: "Audit@webintax.com",
      officeAddress: "#33, Vinayagapuram Road, Periya Allapuram, Vellore - 02",
      cardImage: "/images/cards/aaqib-musthafa-card.jpg",
      specializations: [
        "Income Tax Filing",
        "GST Reg/Filing",
        "ROC Registration",
        "TDS Filing",
        "Society/Trust Registration",
        "IEC Registration",
        "Book keeping",
        "ESI & PF Reg / Filing",
      ],
    },
  ] as PracticePartner[],
  allServices: [
    "Income Tax Filing",
    "GST Registration / Filing",
    "ROC Registration",
    "TDS Filing",
    "Trademark / ISO Registration",
    "MSME Registration",
    "FSSAI Registration & Annual Filing",
    "IEC Registration",
    "LLP / Partnership Firm Registration",
    "Society / Trust / NGO Registration",
    "PAN / TAN Registration & Correction",
    "DSC Certificate",
    "ESI, PF & Payroll",
    "Financial Consultancy",
    "Book Keeping / Virtual Accounting",
    "Audit & Compliance",
    "CMA ( Project Report )",
    "Net worth / Project Report / Estimation",
  ],
};
