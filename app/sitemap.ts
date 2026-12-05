import { MetadataRoute } from "next";
import { getAllServices } from "@/lib/services/service-catalogue";
import { BLOG_POSTS } from "@/lib/constants/blog-data";
import { TEAM_MEMBERS } from "@/lib/constants/team-data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.webintax.com";
  const lastModified = new Date();

  const publicRoutes = [
    "",
    "/about",
    "/services",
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

  const fallbackServiceSlugs = [
    "private-limited-company-registration",
    "gst-registration-online",
    "income-tax-return-filing",
    "trademark-registration-online",
    "mca-annual-compliance-roc",
    "msme-udyam-registration",
  ];

  let serviceSlugs: string[] = fallbackServiceSlugs;
  try {
    const services = await getAllServices();
    if (services.length > 0) {
      serviceSlugs = services.map((s) => s.slug);
    }
  } catch {
    // Fallback to static service slugs if database is unreachable at build time
  }

  return [
    ...publicRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified,
      changeFrequency: route === "" ? ("daily" as const) : ("weekly" as const),
      priority: route === "" ? 1.0 : 0.8,
    })),
    ...serviceSlugs.map((slug) => ({
      url: `${baseUrl}/services/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...BLOG_POSTS.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedDate),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...TEAM_MEMBERS.map((member) => ({
      url: `${baseUrl}/team/${member.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
