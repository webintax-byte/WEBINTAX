import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PublicShell } from "@/components/layout/public-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://www.webintax.com"),
  title: {
    default: "WEBINTAX — Simplifying Taxes, Maximizing Savings | Tax & Business Consultancy",
    template: "%s | WEBINTAX",
  },
  description:
    "India's premier digital tax, accounting, GST, company incorporation, and MCA business compliance platform. Every filing handled by professional tax consultants with bank-grade cloud security.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  keywords: [
    "Private Limited Company Registration",
    "GST Registration Online",
    "GST Return Filing",
    "Income Tax Return ITR",
    "Tax Consultant India",
    "Business Consultancy",
    "MCA Annual Compliance",
    "Trademark Registration",
    "Virtual CFO Services",
    "Tax Savings Calculator",
  ],
  authors: [{ name: "WEBINTAX Advisory Technologies" }],
  icons: {
    icon: [{ url: "/webintax-icon.svg?v=2", type: "image/svg+xml" }],
    shortcut: ["/webintax-icon.svg?v=2"],
    apple: ["/webintax-icon.svg?v=2"],
  },
  openGraph: {
    title: "WEBINTAX — Simplifying Taxes, Maximizing Savings",
    description:
      "End-to-end digital compliance for startups and growing businesses in India. Fast-track company incorporation, GST, and ITR filings with professional tax and business consultants.",
    url: "/",
    siteName: "WEBINTAX",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/webintax-logo.png",
        width: 760,
        height: 200,
        alt: "WEBINTAX — Tax & Business Consultancy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WEBINTAX — Simplifying Taxes, Maximizing Savings",
    description:
      "End-to-end digital tax, GST, company registration, and MCA compliance for Indian businesses.",
    images: ["/images/webintax-logo.png"],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#0B1E3F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.webintax.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "WEBINTAX",
        url: siteUrl,
        logo: `${siteUrl}/images/webintax-logo.png`,
        email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "advisory@webintax.com",
        telephone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 800-WEBINTAX",
        areaServed: "IN",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        name: "WEBINTAX Tax & Business Consultancy",
        url: siteUrl,
        image: `${siteUrl}/images/webintax-logo.png`,
        description:
          "Digital tax, GST, company incorporation, MCA compliance, and business advisory platform across India.",
        areaServed: { "@type": "Country", name: "India" },
        serviceType: [
          "Tax Consultancy",
          "GST Registration & Filing",
          "Company Incorporation",
          "MCA Annual Compliance",
          "Trademark Registration",
          "Accounting & Virtual CFO",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "WEBINTAX",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-white text-charcoal-900 antialiased selection:bg-brand-red-100 selection:text-brand-red-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
