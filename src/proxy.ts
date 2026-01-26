import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;

  // Admin routes protection
  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminLoginPage = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");

  // Customer account routes protection
  const isAccountRoute = pathname.startsWith("/account");
  const isCustomerLoginPage = pathname === "/login";
  const isCustomerRegisterPage = pathname === "/register";

  // Handle admin routes
  if (isAdminRoute) {
    // Allow access to admin login page
    if (isAdminLoginPage) {
      // Redirect to admin dashboard if already logged in as admin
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

  // Handle customer account routes
  if (isAccountRoute) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Redirect logged-in users away from auth pages
  if (isCustomerLoginPage || isCustomerRegisterPage) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/account", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/account/:path*",
    "/login",
    "/register",
  ],
};
