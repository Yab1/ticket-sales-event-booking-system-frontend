import { api } from "@/lib/api/client";
import {
  type Balance,
  type Booking,
  type CheckIn,
  type Dashboard,
  type Paginated,
  type PayoutAccount,
  type PayoutRequest,
  type PlatformSettings,
  type StaffAccount,
  type Ticket,
  ticketingEndpoints,
} from "@/lib/api/ticketing";
import type { OrganizerProfile } from "@/lib/api/ticketing";
import type { Session } from "@/lib/auth/types";
import { type ApiEvent, type ApiTicketType } from "@/lib/catalog";

export async function fetchSession() {
  return api<Session | null>("/api/auth/session");
}

export async function fetchEvents(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.events}?${search.toString()}`
      : ticketingEndpoints.events;
  return api<Paginated<ApiEvent> | ApiEvent[]>(path, { method: "GET" });
}

export async function fetchEvent(id: string) {
  return api<ApiEvent>(ticketingEndpoints.eventById(id), { method: "GET" });
}

export async function fetchTicketTypes(eventId: string) {
  return api<Paginated<ApiTicketType> | ApiTicketType[]>(
    `${ticketingEndpoints.ticketTypes}?event_id=${encodeURIComponent(eventId)}`,
    { method: "GET" }
  );
}

export async function fetchBookings(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.bookings}?${search.toString()}`
      : ticketingEndpoints.bookings;
  return api<Paginated<Booking> | Booking[]>(path, { method: "GET" });
}

export async function fetchBooking(id: string) {
  return api<Booking>(ticketingEndpoints.bookingById(id), { method: "GET" });
}

export async function fetchTickets(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.tickets}?${search.toString()}`
      : ticketingEndpoints.tickets;
  return api<Paginated<Ticket> | Ticket[]>(path, { method: "GET" });
}

export async function fetchOrganizerMe() {
  return api<OrganizerProfile>(ticketingEndpoints.organizerMe, {
    method: "GET",
  });
}

export async function fetchOrganizers(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.organizers}?${search.toString()}`
      : ticketingEndpoints.organizers;
  return api<Paginated<OrganizerProfile> | OrganizerProfile[]>(path, {
    method: "GET",
  });
}

export async function fetchPosAccounts() {
  return api<Paginated<StaffAccount> | StaffAccount[]>(
    ticketingEndpoints.posAccounts,
    { method: "GET" }
  );
}

export async function fetchScannerAccounts() {
  return api<Paginated<StaffAccount> | StaffAccount[]>(
    ticketingEndpoints.scannerAccounts,
    {
      method: "GET",
    }
  );
}

export async function fetchBalance() {
  return api<Balance>(ticketingEndpoints.balance, { method: "GET" });
}

export async function fetchPayoutAccounts() {
  return api<Paginated<PayoutAccount> | PayoutAccount[]>(
    ticketingEndpoints.payoutAccounts,
    {
      method: "GET",
    }
  );
}

export async function fetchPayouts(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.payouts}?${search.toString()}`
      : ticketingEndpoints.payouts;
  return api<Paginated<PayoutRequest> | PayoutRequest[]>(path, {
    method: "GET",
  });
}

export async function fetchPosSales(
  params?: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const path =
    search.size > 0
      ? `${ticketingEndpoints.posSales}?${search.toString()}`
      : ticketingEndpoints.posSales;
  return api<Paginated<Booking> | Booking[]>(path, { method: "GET" });
}

export async function fetchCheckIns() {
  return api<Paginated<CheckIn> | CheckIn[]>(ticketingEndpoints.checkIns, {
    method: "GET",
  });
}

export async function fetchDashboard() {
  return api<Dashboard>(ticketingEndpoints.dashboard, { method: "GET" });
}

export async function fetchPlatformSettings() {
  return api<PlatformSettings>(ticketingEndpoints.platformSettings, {
    method: "GET",
  });
}
