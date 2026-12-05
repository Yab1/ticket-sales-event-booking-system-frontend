import { type Endpoint, endpoints, publicEndpoints } from "@/lib/api/endpoints";
import { ACCESS_EXPIRES_COOKIE } from "@/lib/auth/session";
import { logger } from "@/lib/logger";
import { reportError } from "@/lib/report-error";

const REFRESH_BUFFER_SECONDS = 45;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  skipAuthRefresh?: boolean;
};

type Envelope<T> = {
  status: "success" | "error";
  result: T;
  meta?: { version: string };
  message?: string;
};

let refreshRequest: Promise<boolean> | null = null;

function redirectToLogin() {
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname === "/login") {
    return;
  }
  const next = `${window.location.pathname}${window.location.search}`;
  const loginUrl =
    next && next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login";
  // Fetch helper sits outside React, so the router is not available here.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full navigation drops the expired session
  window.location.assign(loginUrl);
}

function accessExpiresSoon() {
  if (typeof document === "undefined") {
    return false;
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${ACCESS_EXPIRES_COOKIE}=([^;]*)`)
  );
  if (!match) {
    return false;
  }

  const expiresAt = Number(decodeURIComponent(match[1]));
  if (!Number.isFinite(expiresAt)) {
    return false;
  }

  return expiresAt - Date.now() / 1000 <= REFRESH_BUFFER_SECONDS;
}

function refreshAccess() {
  if (!refreshRequest) {
    refreshRequest = fetch(endpoints.refresh, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    })
      .then((response) => response.ok)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

export async function api<T>(path: Endpoint, options: RequestOptions = {}) {
  const { body, headers, skipAuthRefresh, ...rest } = options;
  const isPublic = publicEndpoints.has(path);

  if (!skipAuthRefresh && !isPublic && accessExpiresSoon()) {
    const refreshed = await refreshAccess();
    if (!refreshed) {
      logger.warn("Access token refresh failed", { path });
      redirectToLogin();
      throw new ApiError("Session expired", 401);
    }
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(path, {
    ...rest,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(body === undefined || isFormData
        ? {}
        : { "content-type": "application/json" }),
      ...headers,
    },
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  if (response.status === 401 && !skipAuthRefresh && !isPublic) {
    const refreshed = await refreshAccess();
    if (refreshed) {
      return api<T>(path, { ...options, skipAuthRefresh: true });
    }
    logger.warn("Request unauthorized after refresh", { path, status: 401 });
    redirectToLogin();
    throw new ApiError("Session expired", 401);
  }

  const payload = (await response.json().catch(() => null)) as
    | { message?: string; result?: unknown; status?: string }
    | Envelope<T>
    | T
    | null;

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      payload.message
        ? payload.message
        : "Request failed";
    reportError(new Error(message), {
      path,
      status: response.status,
    });
    throw new ApiError(message, response.status);
  }

  if (
    payload &&
    typeof payload === "object" &&
    "status" in payload &&
    "result" in payload &&
    (payload.status === "success" || payload.status === "error")
  ) {
    return payload.result as T;
  }

  return payload as T;
}
