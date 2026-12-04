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
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link href="/" className="text-sm font-semibold tracking-[0.18em]">
            TICKET SALES
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-white/70 lg:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/login"
            className="ml-auto inline-flex h-8 items-center rounded-full border border-white/20 px-3 text-sm hover:bg-white hover:text-black"
          >
            Sign in
          </Link>
        </div>
      </header>
      {children}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>Ticket sales for events in Addis Ababa.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/organizer/register">Host an event</Link>
            <Link href="/organizer/events/new">Create event</Link>
            <Link href="/admin/payouts">Payouts</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Poster({
  tone,
  title,
  className,
}: {
  tone: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-black", tone, className)}>
      <span className="absolute bottom-4 left-4 text-xs tracking-[0.2em] text-white/80 uppercase">
        {title}
      </span>
    </div>
  );
}
