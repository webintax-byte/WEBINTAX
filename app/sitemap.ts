import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://webintax.com";
  const lastModified = new Date();

  const publicRoutes = [
    "",
    "/about",
    "/services",
    "/pricing",
    "/business-solutions",
    "/book-consultation",
    "/contact",
    "/faq",
    "/blog",
    "/team",
    "/resources",
    "/privacy-policy",
    "/refund-policy",
    "/terms",
  ];

  const statutoryServices = [
    "private-limited-company-registration",
    "limited-liability-partnership-llp",
    "gst-registration-and-filing",
    "income-tax-return-filing-itr",
    "trademark-registration",
    "statutory-audit-and-tax-audit",
    "virtual-cfo-services",
    "accounts-payable-management",
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [
    ...publicRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified,
      changeFrequency: route === "" ? ("daily" as const) : ("weekly" as const),
      priority: route === "" ? 1.0 : 0.8,
    })),
    ...statutoryServices.map((slug) => ({
      url: `${baseUrl}/services/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  return sitemapEntries;
}
