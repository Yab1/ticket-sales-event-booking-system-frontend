export type Role =
  | "administrator"
  | "organizer"
  | "attendee"
  | "pos"
  | "scanner"
  | "admin"
  | string;

export type SessionUser = {
  id: string;
  username: string;
  name: string;
  email: string;
  phoneNumber: number | null;
  isActive: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  isSuperuser: boolean;
  mustChangePassword: boolean;
  organizerStatus: string | null;
  roles: Role[];
  role: Role | null;
};

export type Session = {
  user: SessionUser;
};
