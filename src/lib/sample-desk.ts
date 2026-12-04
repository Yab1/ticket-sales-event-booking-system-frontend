import { formatEtb } from "@/lib/catalog";

export type SampleBooking = {
  id: string;
  reference: string;
  eventTitle: string;
  eventSlug: string;
  ticketName: string;
  quantity: number;
  totalEtb: number;
  status: "Confirmed" | "Pending payment" | "Failed";
  paidAt: string;
};

export type SampleTicket = {
  code: string;
  eventTitle: string;
  eventSlug: string;
  ticketName: string;
  venue: string;
  when: string;
  status: "Valid" | "Used" | "Cancelled";
  bookingRef: string;
};

export type OrganizerEventRow = {
  slug: string;
  title: string;
  status: "Draft" | "Published" | "Cancelled";
  dateLabel: string;
  sold: number;
  capacity: number;
  grossEtb: number;
};

export type TeamAccount = {
  id: string;
  name: string;
  email: string;
  assigned: string[];
};

export type DeskSale = {
  id: string;
  eventTitle: string;
  ticketName: string;
  quantity: number;
  totalEtb: number;
  soldAt: string;
  method: "Cash";
};

export type AttendanceRow = {
  id: string;
  code: string;
  eventTitle: string;
  ticketName: string;
  result: "Accepted" | "Already used" | "Invalid";
  at: string;
};

export type PayoutRow = {
  id: string;
  organizer: string;
  amountEtb: number;
  requestedAt: string;
  status: "Pending" | "Approved" | "Rejected";
};

export type OrganizerRequest = {
  id: string;
  name: string;
  email: string;
  phone: string;
  submittedAt: string;
  status: "Pending" | "Approved" | "Rejected";
};

export const sampleBookings: SampleBooking[] = [
  {
    id: "b1",
    reference: "BK-1042",
    eventTitle: "Addis Jazz Night",
    eventSlug: "addis-jazz-night",
    ticketName: "Regular",
    quantity: 2,
    totalEtb: 1000,
    status: "Confirmed",
    paidAt: "28 Nov 2026",
  },
  {
    id: "b2",
    reference: "BK-1098",
    eventTitle: "PSY ADDIS",
    eventSlug: "psy-addis",
    ticketName: "First wave",
    quantity: 1,
    totalEtb: 1200,
    status: "Pending payment",
    paidAt: "—",
  },
  {
    id: "b3",
    reference: "BK-1101",
    eventTitle: "Hager Soul",
    eventSlug: "hager-soul",
    ticketName: "Regular",
    quantity: 1,
    totalEtb: 750,
    status: "Failed",
    paidAt: "—",
  },
];

export const sampleTickets: SampleTicket[] = [
  {
    code: "DEMO-VALID",
    eventTitle: "Addis Jazz Night",
    eventSlug: "addis-jazz-night",
    ticketName: "Regular",
    venue: "Demo Hall",
    when: "3 Jan 2027 · 8:00 PM",
    status: "Valid",
    bookingRef: "BK-1042",
  },
  {
    code: "DEMO-USED",
    eventTitle: "Addis Jazz Night",
    eventSlug: "addis-jazz-night",
    ticketName: "Regular",
    venue: "Demo Hall",
    when: "3 Jan 2027 · 8:00 PM",
    status: "Used",
    bookingRef: "BK-1042",
  },
  {
    code: "DEMO-PSY-01",
    eventTitle: "PSY ADDIS",
    eventSlug: "psy-addis",
    ticketName: "First wave",
    venue: "Sansusi Picnic Site",
    when: "5 Dec 2026 · 10:00 AM",
    status: "Valid",
    bookingRef: "BK-1098",
  },
];

export const organizerStats = {
  events: 3,
  ticketsSold: 84,
  onlineSales: 61,
  posSales: 23,
  grossEtb: 68400,
  feesEtb: 1710,
  netEtb: 66690,
  availableEtb: 18690,
  pendingPayouts: 1,
  approvedPayouts: 2,
};

export const organizerEvents: OrganizerEventRow[] = [
  {
    slug: "addis-jazz-night",
    title: "Addis Jazz Night",
    status: "Published",
    dateLabel: "3 Jan 2027",
    sold: 31,
    capacity: 50,
    grossEtb: 17800,
  },
  {
    slug: "hager-soul",
    title: "Hager Soul",
    status: "Draft",
    dateLabel: "10 Dec 2026",
    sold: 0,
    capacity: 120,
    grossEtb: 0,
  },
  {
    slug: "mirror-painting",
    title: "Mirror Painting",
    status: "Cancelled",
    dateLabel: "29 Nov 2026",
    sold: 12,
    capacity: 12,
    grossEtb: 9600,
  },
];

export const posAccounts: TeamAccount[] = [
  {
    id: "pos-1",
    name: "Gate A",
    email: "pos.gatea@demo.test",
    assigned: ["Addis Jazz Night", "Hager Soul"],
  },
  {
    id: "pos-2",
    name: "Box office",
    email: "pos.box@demo.test",
    assigned: ["Addis Jazz Night"],
  },
];

export const scannerAccounts: TeamAccount[] = [
  {
    id: "scan-1",
    name: "Door North",
    email: "scan.north@demo.test",
    assigned: ["Addis Jazz Night"],
  },
  {
    id: "scan-2",
    name: "Door South",
    email: "scan.south@demo.test",
    assigned: ["Addis Jazz Night", "Hager Soul"],
  },
];

export const organizerPayoutHistory: PayoutRow[] = [
  {
    id: "op1",
    organizer: "Demo Hall",
    amountEtb: 500,
    requestedAt: "1 Dec 2026",
    status: "Pending",
  },
  {
    id: "op2",
    organizer: "Demo Hall",
    amountEtb: 12000,
    requestedAt: "12 Nov 2026",
    status: "Approved",
  },
  {
    id: "op3",
    organizer: "Demo Hall",
    amountEtb: 3000,
    requestedAt: "2 Nov 2026",
    status: "Rejected",
  },
];

export const posSales: DeskSale[] = [
  {
    id: "s1",
    eventTitle: "Addis Jazz Night",
    ticketName: "Regular",
    quantity: 2,
    totalEtb: 1000,
    soldAt: "Today · 7:12 PM",
    method: "Cash",
  },
  {
    id: "s2",
    eventTitle: "Addis Jazz Night",
    ticketName: "Front table",
    quantity: 1,
    totalEtb: 1200,
    soldAt: "Today · 6:40 PM",
    method: "Cash",
  },
  {
    id: "s3",
    eventTitle: "PSY ADDIS",
    ticketName: "First wave",
    quantity: 3,
    totalEtb: 3600,
    soldAt: "Yesterday · 9:05 PM",
    method: "Cash",
  },
];

export const attendanceRows: AttendanceRow[] = [
  {
    id: "a1",
    code: "DEMO-VALID",
    eventTitle: "Addis Jazz Night",
    ticketName: "Regular",
    result: "Accepted",
    at: "Today · 8:01 PM",
  },
  {
    id: "a2",
    code: "DEMO-USED",
    eventTitle: "Addis Jazz Night",
    ticketName: "Regular",
    result: "Already used",
    at: "Today · 8:03 PM",
  },
  {
    id: "a3",
    code: "UNKNOWN-99",
    eventTitle: "Addis Jazz Night",
    ticketName: "—",
    result: "Invalid",
    at: "Today · 8:04 PM",
  },
];

export const adminStats = {
  organizers: 12,
  events: 28,
  ticketsSold: 1420,
  onlineSales: 980,
  posSales: 440,
  ticketRevenueEtb: 1_842_000,
  platformFeesEtb: 46_050,
  pendingPayouts: 2,
  approvedPayouts: 18,
  rejectedPayouts: 3,
};

export const pendingOrganizers: OrganizerRequest[] = [
  {
    id: "org-1",
    name: "Lake Stage",
    email: "lake@demo.test",
    phone: "251911190010",
    submittedAt: "3 Dec 2026",
    status: "Pending",
  },
  {
    id: "org-2",
    name: "Mercato Live",
    email: "mercato@demo.test",
    phone: "251911190011",
    submittedAt: "2 Dec 2026",
    status: "Pending",
  },
];

export const adminPayouts: PayoutRow[] = [
  {
    id: "p1",
    organizer: "Demo Hall",
    amountEtb: 500,
    requestedAt: "1 Dec 2026",
    status: "Pending",
  },
  {
    id: "p2",
    organizer: "Psy Addis",
    amountEtb: 12000,
    requestedAt: "30 Nov 2026",
    status: "Pending",
  },
  {
    id: "p3",
    organizer: "Choo Choo",
    amountEtb: 4500,
    requestedAt: "20 Nov 2026",
    status: "Approved",
  },
];

export const platformFeeBps = 250;

export function formatBps(bps: number) {
  return `${(bps / 100).toFixed(2)}%`;
}

export function money(amount: number) {
  return formatEtb(amount);
}
