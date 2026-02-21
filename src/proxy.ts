import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "@/i18n/config";

// Create the i18n middleware
const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;

  // Debug logging
  console.log("[Proxy] pathname:", pathname, "isLoggedIn:", isLoggedIn, "role:", userRole);

  // Skip i18n for admin routes, API routes, and static files
  const isAdminRoute = pathname.startsWith("/admin");
  const isApiRoute = pathname.startsWith("/api");
  const isStaticFile = pathname.includes(".");
  const isNextInternal = pathname.startsWith("/_next");

  // Admin routes protection (no i18n prefix)
  if (isAdminRoute) {
    const isAdminLoginPage = pathname === "/admin/login";
    const isAdminApi = pathname.startsWith("/api/admin");

    // Handle admin API routes
    if (isAdminApi) {
      if (!isLoggedIn) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (userRole !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.next();
    }

    // Allow access to admin login page
    if (isAdminLoginPage) {
      if (isLoggedIn && userRole === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return NextResponse.next();
    }

    // Require authentication for other admin routes
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }

    // Require ADMIN role
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  }

  // Skip i18n for API routes and static files
  if (isApiRoute || isStaticFile || isNextInternal) {
    return NextResponse.next();
  }

  // Apply i18n middleware for all other routes
  const response = intlMiddleware(req);

  // Get the locale from the path (after i18n middleware)
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  const locale = pathnameLocale || defaultLocale;

  // Handle customer account routes (with locale prefix)
  const isAccountRoute = pathname.match(new RegExp(`^/(${locales.join("|")})?/?account`));
  if (isAccountRoute) {
    if (!isLoggedIn) {
      const loginUrl = new URL(`/${locale}/login`, req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect logged-in users away from auth pages
  const isCustomerLoginPage = pathname.match(new RegExp(`^/(${locales.join("|")})?/?login$`));
  const isCustomerRegisterPage = pathname.match(new RegExp(`^/(${locales.join("|")})?/?register$`));

  if (isCustomerLoginPage || isCustomerRegisterPage) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL(`/${locale}/account`, req.url));
    }
  }

  return response;
});

export const config = {
  matcher: [
    // Match all pathnames except static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
