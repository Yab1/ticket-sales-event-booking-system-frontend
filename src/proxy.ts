import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  readJwtPayload,
  tokenExpired,
} from "@/lib/auth/session";

const publicPaths = new Set(["/", "/login", "/register", "/forgot-password"]);

const publicPrefixes = ["/events", "/reset-password", "/organizer/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/ticketing") ||
    pathname.startsWith("/media/")
  ) {
    return NextResponse.next();
  }

  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const isPublic =
    publicPaths.has(pathname) ||
    publicPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  if ((!access || tokenExpired(access)) && refresh && !isPublic) {
    const refreshUrl = new URL("/api/auth/refresh", request.url);
    refreshUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(refreshUrl);
  }

  if ((!access || tokenExpired(access)) && !isPublic) {
    const loginUrl = new URL("/login", request.url);
    const next = `${pathname}${request.nextUrl.search}`;
    if (next !== "/login") {
      loginUrl.searchParams.set("next", next);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (access) {
    const roles = readJwtPayload(access)?.roles ?? [];

    if (
      pathname.startsWith("/admin") &&
      !roles.some((role) => role === "administrator" || role === "admin")
    ) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (
      pathname.startsWith("/organizer") &&
      pathname !== "/organizer/register" &&
      !roles.includes("organizer")
    ) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (pathname.startsWith("/pos") && !roles.includes("pos")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (pathname.startsWith("/scan") && !roles.includes("scanner")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (
      pathname.startsWith("/bookings") &&
      !roles.some(
        (role) =>
          role === "attendee" ||
          role === "organizer" ||
          role === "administrator" ||
          role === "admin"
      )
    ) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
