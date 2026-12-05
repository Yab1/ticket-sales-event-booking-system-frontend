import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  readRefreshToken,
} from "@/app/api/auth/session-cookie";
import { callBackend } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";

export async function POST() {
  const refresh = await readRefreshToken();

  // Best-effort blacklist. Already-revoked refresh tokens must not block logout.
  if (refresh) {
    try {
      await callBackend(backendEndpoints.logout, {
        body: { refresh },
      });
    } catch {
      // Session cookies are cleared either way.
    }
  }

  return clearAuthCookies(NextResponse.json({ ok: true }));
}
