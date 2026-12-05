import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PublicShell } from "@/components/layout/public-shell";
import { WEBINTAX_OFFICIAL } from "@/lib/constants/practice-info";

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
    "Webintax",
    "WEBINTAX",
    "Webintax Vellore",
    "Webintax Periya Allapuram",
    "Tax Consultant in Vellore",
    "Private Limited Company Registration",
    "GST Registration Online",
    "GST Return Filing",
    "Income Tax Return ITR",
    "Tax Consultant India",
    "Business Consultancy",
    "MCA Annual Compliance",
    "Trademark Registration",
    "Virtual CFO Services",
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
        alternateName: ["Webintax", "WEBINTAX Vellore", WEBINTAX_OFFICIAL.legalTitle],
        url: siteUrl,
        logo: `${siteUrl}/images/webintax-logo.png`,
        email: WEBINTAX_OFFICIAL.primaryEmail,
        telephone: WEBINTAX_OFFICIAL.primaryPhone,
        sameAs: [
          WEBINTAX_OFFICIAL.socialHandles.linkedin,
          WEBINTAX_OFFICIAL.socialHandles.instagram,
          WEBINTAX_OFFICIAL.socialHandles.facebook,
          WEBINTAX_OFFICIAL.socialHandles.youtube,
          WEBINTAX_OFFICIAL.socialHandles.twitter,
        ],
        areaServed: "IN",
      },
      {
        "@type": "AccountingService",
        "@id": `${siteUrl}/#localbusiness`,
        name: "WEBINTAX",
        alternateName: "Webintax",
        url: siteUrl,
        image: `${siteUrl}/images/webintax-logo.png`,
        telephone: WEBINTAX_OFFICIAL.primaryPhone,
        email: WEBINTAX_OFFICIAL.primaryEmail,
        description:
          "Digital tax, GST, company incorporation, MCA compliance, and business advisory platform in Vellore, Tamil Nadu & across India.",
        address: {
          "@type": "PostalAddress",
          streetAddress: "#31, Vinayagapuram Road, Periya Allapuram",
          addressLocality: "Vellore",
          addressRegion: "Tamil Nadu",
          postalCode: "632002",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: WEBINTAX_OFFICIAL.coordinates.lat,
          longitude: WEBINTAX_OFFICIAL.coordinates.lng,
        },
        hasMap: WEBINTAX_OFFICIAL.googleMapsUrl,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "09:30",
            closes: "19:00",
          },
        ],
        areaServed: [
          { "@type": "City", name: "Vellore" },
          { "@type": "State", name: "Tamil Nadu" },
          { "@type": "Country", name: "India" },
        ],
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
