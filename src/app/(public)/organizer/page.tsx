"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, StatGrid } from "@/components/desk/desk-ui";
import { fetchBalance, fetchDashboard, fetchEvents, fetchOrganizerMe, fetchPayouts } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatEtb } from "@/lib/catalog";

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

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title={organizerQuery.data?.name ?? "Organizer"}
        description="Sales, attendance, and balance for your organizer account."
        actions={
          <>
            <DeskLink href="/organizer/events">Events</DeskLink>
            <DeskLink href="/organizer/team">Team</DeskLink>
            <DeskLink href="/organizer/balance" tone="solid">
              Balance
            </DeskLink>
          </>
        }
      />
      <div className="mt-8">
        <StatGrid
          items={[
            { label: "Events", value: String(dashboardQuery.data?.events ?? 0) },
            { label: "Bookings", value: String(dashboardQuery.data?.bookings ?? 0) },
            { label: "Sales", value: String(dashboardQuery.data?.sales ?? 0) },
            { label: "Tickets", value: String(dashboardQuery.data?.tickets ?? 0) },
            { label: "Check-ins", value: String(dashboardQuery.data?.check_ins ?? 0) },
            { label: "Ledger", value: formatEtb(balanceQuery.data?.ledger ?? "0.00") },
            { label: "Available", value: formatEtb(balanceQuery.data?.available ?? "0.00") },
            { label: "Pending payouts", value: String(payouts.filter((row) => row.status === "pending").length) },
          ]}
        />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <DeskPanel
          title="Recent events"
          action={
            <DeskLink href="/organizer/events/new" tone="solid">
              Create event
            </DeskLink>
          }
        >
          <ul className="space-y-3 text-sm">
            {events.map((event) => (
              <li key={event.id} className="flex items-center justify-between gap-3">
                <div>
                  <p>{event.title}</p>
                  <p className="text-white/50">{event.status} · {event.venue}</p>
                </div>
                <span>{event.reference_id}</span>
              </li>
            ))}
          </ul>
        </DeskPanel>
        <DeskPanel title="Payout snapshot">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Pending requests</dt>
              <dd>{payouts.filter((row) => row.status === "pending").length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Approved payouts</dt>
              <dd>{payouts.filter((row) => row.status === "approved").length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Available balance</dt>
              <dd>{formatEtb(balanceQuery.data?.available ?? "0.00")}</dd>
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
