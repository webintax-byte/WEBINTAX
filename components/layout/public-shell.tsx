"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Routes that should NOT render the public marketing AnnouncementBar, Header, or Footer
  const isStandaloneOrPortal =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client-portal") ||
    pathname.startsWith("/client") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (isStandaloneOrPortal) {
    return <main className="flex-1 w-full min-h-screen">{children}</main>;
  }

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
