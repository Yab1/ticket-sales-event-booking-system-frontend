import type { Session, SessionUser } from "@/lib/auth/types";

type MeResponse = {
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

export function toSessionUser(payload: MeResponse["user"]): SessionUser {
  return {
    id: payload.id,
    username: payload.username,
    name: payload.username,
    email: payload.email,
    phoneNumber: payload.phone_number,
    isActive: payload.is_active,
    isStaff: payload.is_staff,
    isAdmin: payload.is_admin,
    isSuperuser: payload.is_superuser,
    roles: payload.roles,
    role: payload.role,
    mustChangePassword: payload.must_change_password,
    organizerStatus: payload.organizer_status,
  };
}

export function toSession(payload: MeResponse): Session {
  return { user: toSessionUser(payload.user) };
}
