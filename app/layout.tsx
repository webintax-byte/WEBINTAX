import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://webintax.com"),
  title: "WEBINTAX — Simplifying Taxes, Maximizing Savings | CA, GST & Business Registration",
  description:
    "India's premier digital tax, accounting, GST, company incorporation, and MCA corporate compliance platform. Every filing handled by certified Chartered Accountants with bank-grade cloud security.",
  keywords: [
    "Private Limited Company Registration",
    "GST Registration Online",
    "GST Return Filing",
    "Income Tax Return ITR",
    "Chartered Accountant India",
    "MCA Annual Compliance",
    "Trademark Registration",
    "Virtual CFO Services",
    "Tax Savings Calculator",
  ],
  authors: [{ name: "WEBINTAX Advisory Technologies" }],
  openGraph: {
    title: "WEBINTAX — Simplifying Taxes, Maximizing Savings",
    description:
      "End-to-end digital compliance for startups and growing businesses in India. Fast-track company incorporation, GST, and ITR filings with certified CAs.",
    type: "website",
    locale: "en_IN",
  },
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
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-white text-charcoal-900 antialiased selection:bg-brand-red-100 selection:text-brand-red-900">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
