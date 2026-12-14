import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * Proxy (Next.js middleware) protecting routes by role.
 *
 * Protected route groups:
 *  - /admin/*       → requires an authenticated ADMIN user
 *  - /account/*     → requires any signed-in user
 *  - /checkout      → requires any signed-in user
 *
 * API routes are additionally protected inside each handler
 * (defense in depth) — see src/lib/api-helpers.ts.
 */
export default auth((request) => {
  const { pathname } = request.nextUrl;
  const session = request.auth;
  const isLoggedIn = Boolean(session?.user);
  const role = session?.user?.role;

  const redirectToLogin = () => {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  };

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn || role !== "ADMIN") return redirectToLogin();
  }

  if (pathname.startsWith("/account") || pathname === "/checkout") {
    if (!isLoggedIn) return redirectToLogin();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout/:path*"],
};