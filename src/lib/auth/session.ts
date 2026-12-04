export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const ACCESS_EXPIRES_COOKIE = "access_expires_at";

export const ACCESS_TTL_SECONDS = 60 * 15;
export const REFRESH_TTL_SECONDS = 60 * 60 * 24 * 7;

type JwtPayload = {
  exp?: number;
  roles?: string[];
  role?: string;
};

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");

  try {
    return Buffer.from(padded, "base64").toString("utf8");
  } catch {
    return null;
  }
}

export function readJwtPayload(token: string | undefined): JwtPayload | null {
  if (!token) {
    return null;
  }

  const [, payload] = token.split(".");
  if (!payload) {
    return null;
  }

  const decoded = decodeBase64Url(payload);
  if (!decoded) {
    return null;
  }

  try {
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

export function readTokenExpiry(token: string | undefined) {
  const payload = readJwtPayload(token);
  return typeof payload?.exp === "number" ? payload.exp : null;
}

export function tokenExpired(token: string | undefined) {
  const exp = readTokenExpiry(token);
  if (!exp) {
    return true;
  }

  return exp <= Math.floor(Date.now() / 1000);
}
