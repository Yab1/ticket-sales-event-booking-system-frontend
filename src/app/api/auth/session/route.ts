import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  readAccessToken,
  readRefreshToken,
  setAccessCookie,
} from "@/app/api/auth/session-cookie";
import { callBackend } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";
import { tokenExpired } from "@/lib/auth/session";
import { toSession } from "@/lib/auth/session-user";

export async function GET() {
  let access = await readAccessToken();
  const refresh = await readRefreshToken();

  if ((!access || tokenExpired(access)) && refresh) {
    const refreshed = await callBackend(backendEndpoints.refresh, {
      body: { refresh },
    });

    if (refreshed?.ok) {
      const refreshedBody = (await refreshed.json()) as {
        result: { access: string };
      };
      access = refreshedBody.result.access;
    }
  }

  if (!access) {
    return clearAuthCookies(
      NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    );
  }

  const me = await callBackend(backendEndpoints.me, {
    method: "GET",
    headers: { Authorization: `Bearer ${access}` },
  });
  if (!me?.ok) {
    return clearAuthCookies(
      NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    );
  }

  const payload = (await me.json()) as {
    result: {
      user: {
        id: string;
        username: string;
        email: string;
        phone_number: number | null;
        is_active: boolean;
        is_staff: boolean;
        is_admin: boolean;
        is_superuser: boolean;
        roles: string[];
        role: string | null;
        must_change_password: boolean;
        organizer_status: string | null;
      };
    };
  };

  const response = NextResponse.json(toSession(payload.result));
  if (access !== (await readAccessToken())) {
    setAccessCookie(response, access);
  }
  return response;
}
