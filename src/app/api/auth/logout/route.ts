import { NextResponse } from "next/server";

import { clearAuthCookies, readRefreshToken } from "@/app/api/auth/session-cookie";
import { callBackend, upstreamFailure } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";

export async function POST() {
  const refresh = await readRefreshToken();
  const upstream = refresh
    ? await callBackend(backendEndpoints.logout, {
        body: { refresh },
      })
    : null;

  if (upstream && !upstream.ok) {
    return upstreamFailure(upstream);
  }

  return clearAuthCookies(NextResponse.json({ ok: true }));
}
