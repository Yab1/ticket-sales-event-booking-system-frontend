import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE, readToken } from "@/lib/auth/session";

const publicPaths = new Set([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/checkout",
  "/bookings",
  "/admin",
]);

const publicPrefixes = [
  "/events",
  "/organizer",
  "/tickets",
  "/bookings",
  "/pos",
  "/scan",
  "/payouts",
  "/admin",
  "/checkout",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth") || pathname.startsWith("/api/health")) {
    return NextResponse.next();
  }

  const access = readToken(request.cookies.get(ACCESS_COOKIE)?.value, "access");
  const refresh = readToken(
    request.cookies.get(REFRESH_COOKIE)?.value,
    "refresh"
  );
  const isPublic =
    publicPaths.has(pathname) ||
    publicPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (!access && refresh && !isPublic) {
    const refreshUrl = new URL("/api/auth/refresh", request.url);
    refreshUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(refreshUrl);
  }

  if (!access && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
