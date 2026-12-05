import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  readRefreshToken,
  setAccessCookie,
} from "@/app/api/auth/session-cookie";
import { callBackend, upstreamFailure } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

export async function POST() {
  const refresh = await readRefreshToken();
  if (!refresh) {
    return clearAuthCookies(
      NextResponse.json({ message: "Session expired" }, { status: 401 })
    );
  }

  const upstream = await callBackend(backendEndpoints.refresh, {
    body: { refresh },
  });
  if (!upstream) {
    return clearAuthCookies(
      NextResponse.json(
        { message: "API_URL is not configured" },
        { status: 500 }
      )
    );
  }
  if (!upstream.ok) {
    return clearAuthCookies(await upstreamFailure(upstream));
  }

  const tokens = (await upstream.json()) as { result: { access: string } };
  return setAccessCookie(NextResponse.json({ ok: true }), tokens.result.access);
}

export async function GET(request: Request) {
  const nextPath = safeNextPath(new URL(request.url).searchParams.get("next"));
  const refresh = await readRefreshToken();

  if (!refresh) {
    return clearAuthCookies(
      NextResponse.redirect(new URL("/login", request.url))
    );
  }

  const upstream = await callBackend(backendEndpoints.refresh, {
    body: { refresh },
  });
  if (!upstream) {
    return clearAuthCookies(
      NextResponse.redirect(new URL("/login", request.url))
    );
  }
  if (!upstream.ok) {
    return clearAuthCookies(
      NextResponse.redirect(new URL("/login", request.url))
    );
  }

  const tokens = (await upstream.json()) as { result: { access: string } };
  return setAccessCookie(
    NextResponse.redirect(new URL(nextPath, request.url)),
    tokens.result.access
  );
}
