export type ServiceCategory = 
  | "business_registration"
  | "tax_and_gst"
  | "corporate_mca"
  | "trademark_and_ip"
  | "accounting_and_cfo"
  | "licenses_and_certifications";

export interface ServicePricingTier {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  billingPeriod?: "one_time" | "monthly" | "quarterly" | "annual";
  turnaroundDays: number;
  deliverables: string[];
  isPopular?: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  category: ServiceCategory;
  tagline?: string;
  startingPrice: number;
  turnaroundTime: string;
  overview: string;
  benefits: string[];
  eligibility: string[];
  documentsRequired: string[];
  processSteps: {
    step: number;
    title: string;
    description: string;
  }[];
  pricingTiers: ServicePricingTier[];
  faqs: {
    question: string;
    answer: string;
  }[];
  iconName: string;
  badge?: string;
  isActive: boolean;
}
