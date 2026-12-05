import { endpoints } from "@/lib/api/endpoints";

export type Paginated<T> = {
  limit: number;
  offset: number;
  count: number;
  tickets_sold?: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type BookingItem = {
  ticket_type_id: string;
  quantity: number;
  unit_price: string;
  line_total: string;
};

export type Payment = {
  id: string;
  amount: string;
  method: string;
  status: string;
  processed_at: string | null;
};

export type Booking = {
  id: string;
  reference_id: string;
  event_id: string;
  event_title: string;
  event_reference_id: string;
  channel: string;
  status: string;
  buyer_name: string;
  buyer_phone: string;
  gross: string;
  platform_fee: string;
  fee_rate_bps: number;
  expires_at: string | null;
  created_at: string;
  items: BookingItem[];
  payment: Payment | null;
};

export type Ticket = {
  id: string;
  reference_id: string;
  qr_token: string;
  event_id: string;
  booking_id: string;
  status: string;
  issued_at: string;
};

export function ticketPath(ticket: Pick<Ticket, "reference_id">) {
  return `/tickets/${ticket.reference_id}`;
}

export function bookingPath(booking: Pick<Booking, "reference_id">) {
  return `/bookings/${booking.reference_id}`;
}

/** In-app path door staff open after scanning a ticket QR. */
export function checkInPath(code: string) {
  return `/scan/check-in/${encodeURIComponent(code.trim())}`;
}

export type CheckIn = {
  id: string;
  ticket_id: string;
  ticket_reference_id: string;
  event_id: string;
  event_reference_id: string;
  event_title: string;
  scanner_account_id: string;
  checked_in_at: string;
};

export type OrganizerProfile = {
  id: string;
  reference_id: string;
  user_id: string;
  name: string;
  status: string;
  rejection_note: string;
  created_at: string;
};

export type StaffAccount = {
  id: string;
  user_id: string;
  organizer_id: string;
  organizer_name: string;
  organizer_reference_id: string;
  username: string;
  email: string;
  is_active: boolean;
};

export type Assignment = {
  id: string;
  event_id: string;
  created_at: string;
};

export type Balance = {
  ledger: string;
  available: string;
};

export type PayoutAccount = {
  id: string;
  organizer_id: string;
  holder_name: string;
  provider: string;
  account_number: string;
  is_active: boolean;
};

export type PayoutRequest = {
  id: string;
  reference_id: string;
  organizer_id: string;
  organizer_name: string;
  organizer_reference_id: string;
  payout_account_id: string;
  amount: string;
  status: string;
  admin_note: string;
  reviewed_at: string | null;
  created_at: string;
};

export type PlatformSettings = {
  fee_rate_bps: number;
  updated_at: string | null;
};

export type Dashboard = {
  organizers_pending?: number;
  events?: number;
  bookings?: number;
  payouts_pending?: number;
  sales?: number;
  check_ins?: number;
  tickets?: number;
  ledger?: string;
  available?: string;
};

export function listResults<T>(payload: Paginated<T> | T[]) {
  return Array.isArray(payload) ? payload : payload.results;
}

export function withQuery(
  base: string,
  params: Record<string, string | number | undefined | null>
) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `${base}?${query}` : base;
}

export function idempotencyKey(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}`;
}

export const ticketingEndpoints = endpoints.ticketing;
