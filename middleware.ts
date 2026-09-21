import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const STAFF_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Session refresh via @supabase/ssr (handles cookie persistence across refreshes & restarts)
  const { supabaseResponse, user } = await updateSession(request);

  // 2. Handle backward-compatible /client/* redirects to /client-portal/*
  if (pathname === "/client" || pathname === "/client/dashboard") {
    const url = request.nextUrl.clone();
    url.pathname = "/client-portal";
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/client/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/client/, "/client-portal");
    return NextResponse.redirect(url);
  }

  // 3. Handle /admin/login specifically
  if (pathname === "/admin/login") {
    if (user) {
      if (user.role && STAFF_ROLES.includes(user.role)) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/dashboard";
        return NextResponse.redirect(url);
      } else {
        // Authenticated client trying to view admin login -> redirect to client portal
        const url = request.nextUrl.clone();
        url.pathname = "/client-portal";
        return NextResponse.redirect(url);
      }
    }
    return supabaseResponse;
  }

  // 4. Protect /admin/* (requires authorized staff/admin role)
  if (pathname.startsWith("/admin")) {
    if (!user) {
      // Unauthorized user: redirect to /admin/login with callback
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    if (!user.role || !STAFF_ROLES.includes(user.role)) {
      // Authenticated user without staff/admin permission -> /403
      const url = request.nextUrl.clone();
      url.pathname = "/403";
      url.searchParams.set("from", pathname);
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  // 5. Protect /client-portal/* (requires CLIENT authentication)
  if (pathname.startsWith("/client-portal")) {
    if (!user) {
      // Unauthorized user: redirect to /login with callback
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    if (user.role !== "CLIENT") {
      // Authenticated user without CLIENT permission -> /403
      const url = request.nextUrl.clone();
      url.pathname = "/403";
      url.searchParams.set("from", pathname);
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  // 6. Redirect authenticated users away from public /login & /register
  if (pathname === "/login" || pathname === "/register") {
    if (user) {
      const url = request.nextUrl.clone();
      if (user.role && STAFF_ROLES.includes(user.role)) {
        url.pathname = "/admin/dashboard";
      } else {
        url.pathname = "/client-portal";
      }
      return NextResponse.redirect(url);
    }
  }

  // 7. Inject Statutory & Enterprise HTTP Security Headers
  supabaseResponse.headers.set("X-Content-Type-Options", "nosniff");
  supabaseResponse.headers.set("X-Frame-Options", "DENY");
  supabaseResponse.headers.set("X-XSS-Protection", "1; mode=block");
  supabaseResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  supabaseResponse.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  supabaseResponse.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains; preload"
  );

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/media assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
