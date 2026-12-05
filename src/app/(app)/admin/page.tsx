"use client";

import { useQuery } from "@tanstack/react-query";

import {
  DeskHeader,
  DeskLink,
  DeskPanel,
  StatGrid,
} from "@/components/desk/desk-ui";
import {
  fetchDashboard,
  fetchOrganizers,
  fetchPayouts,
  fetchPlatformSettings,
} from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatEtb } from "@/lib/catalog";

export default function AdminPage() {
  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: fetchDashboard,
  });
  const organizersQuery = useQuery({
    queryKey: ["organizers", "admin"],
    queryFn: () => fetchOrganizers({ limit: 100, offset: 0 }),
  });
  const payoutsQuery = useQuery({
    queryKey: ["payouts", "admin-summary"],
    queryFn: () => fetchPayouts({ limit: 100, offset: 0 }),
  });
  const settingsQuery = useQuery({
    queryKey: ["platform-settings"],
    queryFn: fetchPlatformSettings,
  });

  const organizers = listResults(organizersQuery.data ?? []);
  const payouts = listResults(payoutsQuery.data ?? []);
  const pendingOrganizers = organizers.filter(
    (row) => row.status === "pending"
  ).length;
  const pendingPayouts = payouts.filter(
    (row) => row.status === "pending"
  ).length;
  const approvedPayouts = payouts.filter(
    (row) => row.status === "approved"
  ).length;
  const rejectedPayouts = payouts.filter(
    (row) => row.status === "rejected"
  ).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <DeskHeader
        eyebrow="Administrator"
        title="Platform"
        description="Approve organizers, tune the fee, and clear payout requests. Hosts manage their own POS and scanner staff."
        actions={
          <>
            <DeskLink href="/admin/organizers">Organizers</DeskLink>
            <DeskLink href="/admin/fees">Fees</DeskLink>
            <DeskLink href="/admin/payouts" tone="solid">
              Payouts
            </DeskLink>
          </>
        }
      />

      <div className="mt-10">
        <StatGrid
          items={[
            { label: "Organizers", value: String(organizers.length) },
            { label: "Pending hosts", value: String(pendingOrganizers) },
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
              label: "Platform ledger",
              value: formatEtb(dashboardQuery.data?.ledger ?? "0.00"),
            },
          ]}
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <DeskPanel title="Approvals">
          <p className="text-sm text-white/60">
            {pendingOrganizers === 0
              ? "No organizer requests waiting."
              : `${pendingOrganizers} host${pendingOrganizers === 1 ? "" : "s"} waiting for review.`}
          </p>
          <div className="mt-5">
            <DeskLink href="/admin/organizers" tone="solid">
              Review organizers
            </DeskLink>
          </div>
        </DeskPanel>

        <DeskPanel title="Payouts">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Pending</dt>
              <dd className="font-semibold text-amber-300">{pendingPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Approved</dt>
              <dd>{approvedPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/50">Rejected</dt>
              <dd>{rejectedPayouts}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <DeskLink href="/admin/payouts">Open payouts</DeskLink>
          </div>
        </DeskPanel>

        <DeskPanel title="Platform fee">
          <p className="text-4xl font-bold text-amber-300">
            {((settingsQuery.data?.fee_rate_bps ?? 0) / 100).toFixed(2)}%
          </p>
          <p className="mt-2 text-sm text-white/55">
            Taken from each sale before the organizer balance moves.
          </p>
          <div className="mt-5">
            <DeskLink href="/admin/fees">Change fee</DeskLink>
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
