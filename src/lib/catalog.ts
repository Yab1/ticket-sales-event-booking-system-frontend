export type ApiEvent = {
  id: string;
  reference_id: string;
  organizer_id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  starts_at: string;
  ends_at: string;
  status: string;
  cover_image?: string | null;
  created_at: string;
  updated_at: string;
};

export type ApiTicketType = {
  id: string;
  event_id: string;
  name: string;
  price: string;
  total_quantity: number;
  quantity_sold: number;
  quantity_reserved: number;
  sale_starts_at: string;
  sale_ends_at: string;
  max_per_purchase: number;
};

const tones = [
  "bg-[radial-gradient(circle_at_top,#f59e0b,#111827_68%)]",
  "bg-[radial-gradient(circle_at_top,#ef4444,#18181b_70%)]",
  "bg-[radial-gradient(circle_at_top,#22c55e,#052e16_72%)]",
  "bg-[radial-gradient(circle_at_top,#38bdf8,#0f172a_70%)]",
  "bg-[radial-gradient(circle_at_top,#a78bfa,#1e1b4b_72%)]",
  "bg-[radial-gradient(circle_at_top,#fb7185,#111827_70%)]",
] as const;

export function formatEtb(amount: number | string) {
  const value =
    typeof amount === "string"
      ? Number.parseFloat(amount.replace(/,/g, ""))
      : amount;
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)} ETB`;
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatDateOnly(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTimeOnly(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function eventPath(event: Pick<ApiEvent, "reference_id">) {
  return `/events/${event.reference_id}`;
}

export function organizerEventPath(event: Pick<ApiEvent, "reference_id">) {
  return `/organizer/events/${event.reference_id}`;
}

/** Accept a bare reference id, or an older `title--TS-EVT-XXXXXX` slug. */
export function eventIdFromSlug(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  const parts = trimmed.split("--");
  return decodeURIComponent(parts[parts.length - 1] ?? trimmed);
}

export function eventTone(value: string) {
  const sum = [...value].reduce((total, char) => total + char.charCodeAt(0), 0);
  return tones[sum % tones.length];
}

/** Normalize backend cover URLs so the Next `/media` rewrite can serve them. */
export function mediaUrl(value?: string | null) {
  if (!value) {
    return null;
  }
  if (value.startsWith("/media/")) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.pathname.startsWith("/media/")) {
      return parsed.pathname;
    }
  } catch {
    // Keep the original string for non-URL relative paths.
  }
  return value;
}

export function soldOut(ticketTypes: ApiTicketType[]) {
  return (
    ticketTypes.length > 0 &&
    ticketTypes.every((ticket) => remainingTickets(ticket) <= 0)
  );
}

export function remainingTickets(ticket: ApiTicketType) {
  return (
    ticket.total_quantity - ticket.quantity_sold - ticket.quantity_reserved
  );
}

export function fromPrice(ticketTypes: ApiTicketType[]) {
  if (ticketTypes.length === 0) {
    return null;
  }

  const numeric = ticketTypes.map((ticket) => Number.parseFloat(ticket.price));
  return Math.min(...numeric);
}
