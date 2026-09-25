import React from "react";
import { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { getCategories, getAllServices } from "@/lib/services/service-catalogue";
import { ServicesDirectory } from "@/components/services/services-directory";

export const metadata: Metadata = {
  title: "Service Catalogue — WEBINTAX | Taxation, GST, Business Registration, Accounting & Compliance",
  description:
    "Explore WEBINTAX's full statutory catalogue of 48+ services across Taxation, GST, Company Registration, Accounting, MCA Compliance, and Certifications managed by professional tax and business consultants.",
};

export const revalidate = 0; // Fresh database-driven service catalogue

export default async function ServicesPage() {
  const [categories, services] = await Promise.all([
    getCategories(),
    getAllServices({ activeOnly: true }),
  ]);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Breadcrumbs items={[{ label: "Services" }]} />

        {/* Page Header */}
        <div className="py-6 text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="navy" size="md">
            Practice Catalogue • 48+ Professional Offerings
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy-950 tracking-tight">
            Tax, Legal & Compliance Solutions for Modern Enterprises
          </h1>
          <p className="text-sm sm:text-base text-charcoal-600">
            Database-backed statutory advisory with guaranteed SLAs, transparent professional fees, and direct consultation with senior tax and business consultants.
          </p>
        </div>

        {/* Interactive Services Directory */}
        <ServicesDirectory categories={categories} services={services} />
      </div>
    </div>
  );
}
