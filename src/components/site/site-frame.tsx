"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/use-session";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { hasPermission } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";

type NavLink = {
  href: string;
  label: string;
  show: boolean;
};

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { data: session, isLoading } = useSession();
  const loginHref =
    pathname && pathname !== "/login"
      ? `/login?next=${encodeURIComponent(pathname)}`
      : "/login";
  const user = session?.user;
  const [signingOut, setSigningOut] = useState(false);

  const links = useMemo<NavLink[]>(
    () => [
      { href: "/events", label: "Events", show: true },
      {
        href: "/bookings",
        label: "Bookings",
        show: hasPermission(user?.roles, "bookings:view"),
      },
      {
        href: "/tickets",
        label: "Tickets",
        show: hasPermission(user?.roles, "tickets:view"),
      },
      {
        href: "/organizer",
        label: "Organizer",
        show: hasPermission(user?.roles, "organizer:view"),
      },
      {
        href: "/pos",
        label: "POS",
        show: hasPermission(user?.roles, "pos:view"),
      },
      {
        href: "/scan",
        label: "Scan",
        show: hasPermission(user?.roles, "scanner:view"),
      },
      {
        href: "/admin",
        label: "Admin",
        show: hasPermission(user?.roles, "admin:view"),
      },
    ],
    [user]
  );

  async function logout() {
    setSigningOut(true);
    try {
      await api(endpoints.logout, { method: "POST" });
    } catch {
      // Local sign-out still proceeds if the refresh token was already revoked.
    } finally {
      queryClient.setQueryData(["session"], null);
      queryClient.clear();
      setSigningOut(false);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="dark bg-background text-foreground min-h-screen [font-family:var(--font-space),ui-sans-serif,system-ui,sans-serif]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-sm font-semibold tracking-[0.18em]">
            TICKET <span className="text-amber-300">SALES</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-white/70 md:flex">
            {links
              .filter((link) => link.show)
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition hover:text-amber-300"
                >
                  {link.label}
                </Link>
              ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {isLoading ? (
              <span className="inline-flex h-8 w-24 animate-pulse rounded-full bg-white/10" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-8 max-w-[11rem] items-center truncate rounded-full border border-white/20 px-3 text-sm transition hover:border-amber-300 hover:bg-amber-300 hover:text-black"
                  >
                    {user.name || user.email}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="min-w-44 border-white/10 bg-[#1A1D24] text-white"
                >
                  {links
                    .filter((link) => link.show && link.href !== "/events")
                    .map((link) => (
                      <DropdownMenuItem
                        key={`menu-${link.href}`}
                        className="focus:bg-white/10"
                        onSelect={(event) => {
                          event.preventDefault();
                          router.push(link.href);
                        }}
                      >
                        {link.label}
                      </DropdownMenuItem>
                    ))}
                  <DropdownMenuItem
                    className="focus:bg-white/10"
                    disabled={signingOut}
                    onSelect={(event) => {
                      event.preventDefault();
                      void logout();
                    }}
                  >
                    {signingOut ? "Signing out..." : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href={loginHref}
                className="inline-flex h-8 items-center rounded-full border border-white/20 px-3 text-sm transition hover:border-amber-300 hover:bg-amber-300 hover:text-black"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Ticket sales for events in Addis Ababa.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/events" className="transition hover:text-amber-300">
              Browse events
            </Link>
            <Link
              href="/organizer/register"
              className="transition hover:text-amber-300"
            >
              Host an event
            </Link>
            {hasPermission(user?.roles, "organizer:view") ? (
              <Link
                href="/organizer/events/new"
                className="transition hover:text-amber-300"
              >
                Create event
              </Link>
            ) : null}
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
    <div
      className={cn(
        "relative overflow-hidden bg-black",
        !imageUrl && tone,
        className
      )}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
      <span className="absolute bottom-4 left-4 text-xs font-medium tracking-[0.2em] text-amber-300/90 uppercase">
        {title}
      </span>
    </div>
  );
}
