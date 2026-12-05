import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  readAccessToken,
  readRefreshToken,
  setAccessCookie,
} from "@/app/api/auth/session-cookie";
import { backendUrl, callBackend } from "@/lib/api/backend";
import { backendEndpoints } from "@/lib/api/endpoints";
import { tokenExpired } from "@/lib/auth/session";

const PUBLIC_PATHS = new Set(["attendees/register", "organizers/register"]);

function isPublicTicketing(method: string, joinedPath: string) {
  if (PUBLIC_PATHS.has(joinedPath)) {
    return true;
  }
  if (method !== "GET") {
    return false;
  }
  return (
    joinedPath === "events" ||
    joinedPath.startsWith("events/") ||
    joinedPath === "ticket-types"
  );
}

async function ensureAccessToken() {
  let access = await readAccessToken();
  const refresh = await readRefreshToken();
  let refreshed = false;

  if ((!access || tokenExpired(access)) && refresh) {
    const upstream = await callBackend(backendEndpoints.refresh, {
      body: { refresh },
    });
    if (upstream?.ok) {
      const payload = (await upstream.json()) as { result: { access: string } };
      access = payload.result.access;
      refreshed = true;
    }
  }

  return { access, refresh, refreshed };
}

async function forward(
  request: Request,
  path: string[],
  method: "GET" | "POST" | "PATCH"
) {
  const joinedPath = path.join("/");
  const isPublic = isPublicTicketing(method, joinedPath);
  const tokens = await ensureAccessToken();

  if (!isPublic && !tokens.access) {
    return clearAuthCookies(
      NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    );
  }

  const url = backendUrl(`/api/v1/ticketing/${joinedPath}/`);
  if (!url) {
    return NextResponse.json(
      { message: "API_URL is not configured" },
      { status: 500 }
    );
  }

  const requestUrl = new URL(request.url);
  const upstreamUrl = `${url}${requestUrl.search}`;
  // Keep raw bytes so multipart cover uploads survive the BFF hop.
  const body = method === "GET" ? undefined : await request.arrayBuffer();

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const idempotencyKey = request.headers.get("Idempotency-Key");

  if (contentType) {
    headers.set("content-type", contentType);
  }
  if (idempotencyKey) {
    headers.set("Idempotency-Key", idempotencyKey);
  }
  if (tokens.access) {
    headers.set("Authorization", `Bearer ${tokens.access}`);
  }

  let upstream = await fetch(upstreamUrl, {
    method,
    headers,
    body: body && body.byteLength > 0 ? body : undefined,
    cache: "no-store",
  });

  if (upstream.status === 401 && tokens.refresh) {
    const refreshed = await callBackend(backendEndpoints.refresh, {
      body: { refresh: tokens.refresh },
    });
    if (refreshed?.ok) {
      const payload = (await refreshed.json()) as {
        result: { access: string };
      };
      headers.set("Authorization", `Bearer ${payload.result.access}`);
      upstream = await fetch(upstreamUrl, {
        method,
        headers,
        body: body && body.byteLength > 0 ? body : undefined,
        cache: "no-store",
      });

      const text = await upstream.text();
      const response = new NextResponse(text, {
        status: upstream.status,
        headers: {
          "content-type":
            upstream.headers.get("content-type") ?? "application/json",
        },
      });
      setAccessCookie(response, payload.result.access);
      if (upstream.status === 401) {
        clearAuthCookies(response);
      }
      return response;
    }
  }

  const text = await upstream.text();
  const response = new NextResponse(text, {
    status: upstream.status,
    headers: {
      "content-type":
        upstream.headers.get("content-type") ?? "application/json",
    },
  });

  if (tokens.refreshed && tokens.access) {
    setAccessCookie(response, tokens.access);
  }
  if (upstream.status === 401) {
    clearAuthCookies(response);
  }
  return response;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forward(request, path, "GET");
}

export async function POST(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forward(request, path, "POST");
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forward(request, path, "PATCH");
}
