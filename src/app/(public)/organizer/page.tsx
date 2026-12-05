"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  StatGrid,
  StatusPill,
} from "@/components/desk/desk-ui";
import {
  fetchBalance,
  fetchDashboard,
  fetchEvents,
  fetchOrganizerMe,
  fetchPayouts,
} from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatDateOnly, formatEtb, organizerEventPath } from "@/lib/catalog";

export default function OrganizerDashboardPage() {
  const organizerQuery = useQuery({
    queryKey: ["organizer-me"],
    queryFn: fetchOrganizerMe,
  });
  const dashboardQuery = useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
  });
  const balanceQuery = useQuery({
    queryKey: ["balance"],
    queryFn: fetchBalance,
  });
  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-dashboard"],
    queryFn: () => fetchEvents({ limit: 5, offset: 0 }),
  });
  const payoutsQuery = useQuery({
    queryKey: ["payouts", "organizer-dashboard"],
    queryFn: () => fetchPayouts({ limit: 50, offset: 0 }),
  });

  const events = listResults(eventsQuery.data ?? []);
  const payouts = listResults(payoutsQuery.data ?? []);
  const pendingPayouts = payouts.filter(
    (row) => row.status === "pending"
  ).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow={organizerQuery.data?.reference_id ?? "Organizer"}
        title={organizerQuery.data?.name ?? "Organizer"}
        description="Sales, attendance, and balance for your events. POS and scanners stay on your team page."
        actions={
          <>
            <DeskLink href="/organizer/settings">Settings</DeskLink>
            <DeskLink href="/organizer/events">Events</DeskLink>
            <DeskLink href="/organizer/sales">Sales</DeskLink>
            <DeskLink href="/organizer/team">Team</DeskLink>
            <DeskLink href="/organizer/balance" tone="solid">
              Balance
            </DeskLink>
          </>
        }
      />

      <div className="mt-10">
        <StatGrid
          items={[
            {
              label: "Events",
              value: String(dashboardQuery.data?.events ?? 0),
            },
            {
              label: "Bookings",
              value: String(dashboardQuery.data?.bookings ?? 0),
            },
            { label: "Sales", value: String(dashboardQuery.data?.sales ?? 0) },
            {
              label: "Tickets",
              value: String(dashboardQuery.data?.tickets ?? 0),
            },
            {
              label: "Check-ins",
              value: String(dashboardQuery.data?.check_ins ?? 0),
            },
            {
              label: "Ledger",
              value: formatEtb(balanceQuery.data?.ledger ?? "0.00"),
            },
            {
              label: "Available",
              value: formatEtb(balanceQuery.data?.available ?? "0.00"),
            },
            { label: "Pending payouts", value: String(pendingPayouts) },
          ]}
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <DeskPanel
          title="Recent events"
          action={
            <div className="flex flex-wrap gap-2">
              <DeskLink href="/organizer/sales">Sales</DeskLink>
              <DeskLink href="/organizer/events/new" tone="solid">
                Create event
              </DeskLink>
            </div>
          }
        >
          {eventsQuery.isLoading ? (
            <p className="text-sm text-white/55">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="text-sm text-white/55">
              No events yet. Create your first draft.
            </p>
          ) : (
            <ul className="space-y-2">
              {events.map((event) => (
                <li key={event.id}>
                  <Link
                    href={organizerEventPath(event)}
                    className="group flex items-center justify-between gap-3 rounded-[1.1rem] border border-white/10 bg-black/20 px-4 py-3 transition hover:border-amber-300/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{event.title}</p>
                      <p className="mt-1 text-xs text-white/50">
                        {formatDateOnly(event.starts_at)} · {event.venue}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusPill
                        label={event.status}
                        tone={
                          event.status === "published"
                            ? "good"
                            : event.status === "cancelled"
                              ? "bad"
                              : "neutral"
                        }
                      />
                      <ArrowUpRight className="h-4 w-4 text-white/35 group-hover:text-amber-300" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </DeskPanel>

        <DeskPanel title="Payout snapshot">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Pending requests</dt>
              <dd className="font-semibold text-amber-300">{pendingPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Approved payouts</dt>
              <dd>
                {payouts.filter((row) => row.status === "approved").length}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Available balance</dt>
              <dd className="font-semibold text-amber-300">
                {formatEtb(balanceQuery.data?.available ?? "0.00")}
              </dd>
            </div>
          </dl>
          <div className="mt-5">
            <DeskLink href="/organizer/balance" tone="solid">
              Request payout
            </DeskLink>
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
