import { HeroSection } from "@/components/public/hero-section";
import { TrustMetrics } from "@/components/public/trust-metrics";
import { ServiceCatalog } from "@/components/public/service-catalog";
import { WhyChooseUs } from "@/components/public/why-choose-us";
import { WorkflowSteps } from "@/components/public/workflow-steps";
import { BusinessSolutionsSection } from "@/components/public/business-solutions-section";
import { IndustriesSection } from "@/components/public/industries-section";
import { TeamSection } from "@/components/public/team-section";
import { ClientReviews } from "@/components/public/client-reviews";
import { ResourcesSection } from "@/components/public/resources-section";
import { FAQSection } from "@/components/public/faq-section";
import { CTABanner } from "@/components/public/cta-banner";
import { HomeContactSection } from "@/components/public/home-contact-section";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "WEBINTAX — Simplifying Taxes, Maximizing Savings | Tax, GST, Company Registration & CFO",
  description:
    "Professional taxation, GST, accounting, compliance and business consultancy solutions for individuals and businesses in India. Managed by certified Chartered Accountants & CS professionals.",
  keywords: [
    "Chartered Accountant",
    "Private Limited Company Incorporation",
    "GST Registration",
    "ITR Filing",
    "Income Tax Audit",
    "MCA RoC Compliance",
    "Trademark Registration",
    "Virtual CFO",
  ],
  openGraph: {
    title: "WEBINTAX — Simplifying Taxes, Maximizing Savings",
    description:
      "Professional taxation, GST, accounting, compliance and business consultancy solutions for individuals and businesses.",
    type: "website",
  },
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero */}
      <HeroSection />

      {/* 2. Trust/service highlights */}
      <TrustMetrics />

      {/* 3. Services */}
      <ServiceCatalog />

      {/* 4. Why WEBINTAX */}
      <WhyChooseUs />

      {/* 5. How it works */}
      <WorkflowSteps />

      {/* 6. Business solutions */}
      <BusinessSolutionsSection />

      {/* 7. Industries */}
      <IndustriesSection />

      {/* 8. Team */}
      <TeamSection />

      {/* 9. Testimonials */}
      <ClientReviews />

      {/* 10. Resources */}
      <ResourcesSection />

      {/* 11. FAQ */}
      <FAQSection />

      {/* 12. Consultation CTA */}
      <CTABanner />

      {/* 13. Contact */}
      <HomeContactSection />

      {/* 14. Footer is rendered in layout.tsx */}
    </div>
  );
}
