import type { Role } from "@/lib/auth/types";

export const permissions = {
  "dashboard:view": [
    "administrator",
    "organizer",
    "attendee",
    "pos",
    "scanner",
    "admin",
  ],
  "admin:view": ["administrator", "admin"],
  "organizer:view": ["organizer"],
  "attendee:view": ["attendee"],
  "bookings:view": ["attendee", "organizer", "administrator", "admin"],
  "tickets:view": ["attendee", "organizer", "pos", "administrator", "admin"],
  "pos:view": ["pos"],
  "scanner:view": ["scanner"],
} as const;

export type Permission = keyof typeof permissions;

export function hasPermission(
  userRoles: Role[] | undefined,
  permission: Permission
) {
  if (!userRoles) {
    return false;
  }

  const allowed = permissions[permission];
  return userRoles.some((role) => (allowed as readonly Role[]).includes(role));
}
