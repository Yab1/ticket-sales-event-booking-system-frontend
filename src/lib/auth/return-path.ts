const blockedExact = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/dashboard",
]);

/** Safe in-app path for post-login return. Defaults to home. */
export function safeReturnPath(
  value: string | null | undefined,
  fallback = "/"
) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  const pathOnly = value.split("?")[0]?.split("#")[0] ?? value;
  if (blockedExact.has(pathOnly) || pathOnly.startsWith("/reset-password")) {
    return fallback;
  }

  return value;
}
