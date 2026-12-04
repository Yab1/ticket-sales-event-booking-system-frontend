import Link from "next/link";

import { cn } from "@/lib/utils";

const links = [
  { href: "/events", label: "Events" },
  { href: "/bookings", label: "Bookings" },
  { href: "/tickets", label: "Tickets" },
  { href: "/organizer", label: "Organizer" },
  { href: "/pos", label: "POS" },
  { href: "/scan", label: "Scan" },
  { href: "/admin", label: "Admin" },
];

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark bg-background text-foreground min-h-screen [font-family:var(--font-space),ui-sans-serif,system-ui,sans-serif]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-sm font-semibold tracking-[0.18em]">
            TICKET <span className="text-amber-300">SALES</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-white/70 lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-amber-300">
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/login"
            className="ml-auto inline-flex h-8 items-center rounded-full border border-white/20 px-3 text-sm transition hover:border-amber-300 hover:bg-amber-300 hover:text-black"
          >
            Sign in
          </Link>
        </div>
      </header>
      {children}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Ticket sales for events in Addis Ababa.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/organizer/register" className="transition hover:text-amber-300">
              Host an event
            </Link>
            <Link href="/organizer/events/new" className="transition hover:text-amber-300">
              Create event
            </Link>
            <Link href="/admin/payouts" className="transition hover:text-amber-300">
              Payouts
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Poster({
  tone,
  title,
  imageUrl,
  className,
}: {
  tone: string;
  title: string;
  imageUrl?: string | null;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-black", !imageUrl && tone, className)}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={title} className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
      <span className="absolute bottom-4 left-4 text-xs font-medium tracking-[0.2em] text-amber-300/90 uppercase">
        {title}
      </span>
    </div>
  );
}
