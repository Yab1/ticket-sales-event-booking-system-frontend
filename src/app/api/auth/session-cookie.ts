import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { env } from "@/env/server";
import {
  ACCESS_COOKIE,
  ACCESS_EXPIRES_COOKIE,
  REFRESH_COOKIE,
  readTokenExpiry,
} from "@/lib/auth/session";

function cookieBase(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function readAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE)?.value ?? null;
}

export async function readRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE)?.value ?? null;
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", cookieBase(0));
  response.cookies.set(REFRESH_COOKIE, "", cookieBase(0));
  response.cookies.set(ACCESS_EXPIRES_COOKIE, "", cookieBase(0));
  return response;
}

export function setAccessCookie(response: NextResponse, accessToken: string) {
  const expiresAt = readTokenExpiry(accessToken);
  if (!expiresAt) {
    return clearAuthCookies(response);
  }

  const maxAge = Math.max(expiresAt - Math.floor(Date.now() / 1000), 0);
  response.cookies.set(ACCESS_COOKIE, accessToken, cookieBase(maxAge));
  response.cookies.set(ACCESS_EXPIRES_COOKIE, String(expiresAt), {
    ...cookieBase(maxAge),
    httpOnly: false,
  });
  return response;
}

export function setRefreshCookie(response: NextResponse, refreshToken: string) {
  const expiresAt = readTokenExpiry(refreshToken);
  if (!expiresAt) {
    return clearAuthCookies(response);
  }

  const maxAge = Math.max(expiresAt - Math.floor(Date.now() / 1000), 0);
  response.cookies.set(REFRESH_COOKIE, refreshToken, cookieBase(maxAge));
  return response;
}

export function authResponse(
  response: NextResponse,
  tokens: { access: string; refresh: string }
) {
  setAccessCookie(response, tokens.access);
  setRefreshCookie(response, tokens.refresh);
  return response;
}
