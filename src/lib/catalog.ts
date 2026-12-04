export type TicketOffer = {
  id: string;
  name: string;
  priceEtb: number;
  remaining: number;
  maxPerOrder: number;
};

export type CatalogEvent = {
  slug: string;
  title: string;
  category: string;
  city: string;
  venue: string;
  dateLabel: string;
  timeLabel: string;
  summary: string;
  organizer: string;
  tone: string;
  featured: boolean;
  soldOut: boolean;
  tickets: TicketOffer[];
};

export const categories = ["Music", "Festivals", "Arts", "Sports"] as const;

export const events: CatalogEvent[] = [
  {
    slug: "addis-jazz-night",
    title: "Addis Jazz Night",
    category: "Music",
    city: "Addis Ababa",
    venue: "Demo Hall",
    dateLabel: "3 Jan 2027",
    timeLabel: "8:00 PM – 11:00 PM",
    summary: "A small hall, a loud quartet, and one regular ticket.",
    organizer: "Demo Hall",
    tone: "bg-[radial-gradient(circle_at_top,#f59e0b,#111827_68%)]",
    featured: true,
    soldOut: false,
    tickets: [
      { id: "regular", name: "Regular", priceEtb: 500, remaining: 19, maxPerOrder: 4 },
      { id: "table", name: "Front table", priceEtb: 1200, remaining: 6, maxPerOrder: 2 },
    ],
  },
  {
    slug: "emmanuel-jal-in-addis",
    title: "Emmanuel Jal in Addis",
    category: "Music",
    city: "Addis Ababa",
    venue: "The Venue Warehouse",
    dateLabel: "12 Dec 2026",
    timeLabel: "7:00 PM – 3:00 AM",
    summary: "A first night in the city. Early tickets are limited.",
    organizer: "Choo Choo",
    tone: "bg-[radial-gradient(circle_at_top,#ef4444,#18181b_70%)]",
    featured: true,
    soldOut: false,
    tickets: [
      { id: "early", name: "Early", priceEtb: 1200, remaining: 40, maxPerOrder: 4 },
      { id: "regular", name: "Regular", priceEtb: 1800, remaining: 80, maxPerOrder: 4 },
    ],
  },
  {
    slug: "psy-addis",
    title: "PSY ADDIS",
    category: "Festivals",
    city: "Addis Ababa",
    venue: "Sansusi Picnic Site",
    dateLabel: "5 Dec 2026",
    timeLabel: "10:00 AM – 7:00 PM",
    summary: "Forest air and a full day of sound.",
    organizer: "Psy Addis",
    tone: "bg-[radial-gradient(circle_at_top,#22c55e,#052e16_72%)]",
    featured: true,
    soldOut: false,
    tickets: [
      { id: "first", name: "First wave", priceEtb: 1200, remaining: 120, maxPerOrder: 6 },
      { id: "squad", name: "Squad package", priceEtb: 4000, remaining: 20, maxPerOrder: 2 },
    ],
  },
  {
    slug: "hager-soul",
    title: "Hager Soul",
    category: "Music",
    city: "Addis Ababa",
    venue: "Alliance Ethio-Française",
    dateLabel: "10 Dec 2026",
    timeLabel: "7:30 PM – 11:30 PM",
    summary: "An evening of songs and a short set after midnight.",
    organizer: "Hager Soul",
    tone: "bg-[radial-gradient(circle_at_top,#38bdf8,#0f172a_70%)]",
    featured: true,
    soldOut: false,
    tickets: [{ id: "regular", name: "Regular", priceEtb: 750, remaining: 50, maxPerOrder: 4 }],
  },
  {
    slug: "mirror-painting",
    title: "Mirror Painting",
    category: "Arts",
    city: "Addis Ababa",
    venue: "Studio 11",
    dateLabel: "29 Nov 2026",
    timeLabel: "2:00 PM – 6:00 PM",
    summary: "A workshop with one sitting. The list is closed.",
    organizer: "Studio 11",
    tone: "bg-[radial-gradient(circle_at_top,#a78bfa,#1e1b4b_72%)]",
    featured: false,
    soldOut: true,
    tickets: [{ id: "seat", name: "Seat", priceEtb: 800, remaining: 0, maxPerOrder: 1 }],
  },
  {
    slug: "meskel-square-run",
    title: "Meskel Square Run",
    category: "Sports",
    city: "Addis Ababa",
    venue: "Meskel Square",
    dateLabel: "18 Jan 2027",
    timeLabel: "6:30 AM – 10:00 AM",
    summary: "A morning 10K. The bib is the ticket.",
    organizer: "City Run",
    tone: "bg-[radial-gradient(circle_at_top,#fb7185,#111827_70%)]",
    featured: false,
    soldOut: false,
    tickets: [{ id: "bib", name: "Bib", priceEtb: 300, remaining: 200, maxPerOrder: 2 }],
  },
];

export function eventBySlug(slug: string) {
  return events.find((event) => event.slug === slug);
}

export function fromPrice(event: CatalogEvent) {
  return Math.min(...event.tickets.map((ticket) => ticket.priceEtb));
}

export function formatEtb(amount: number) {
  return `${new Intl.NumberFormat("en-US").format(amount)} ETB`;
}
