"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel, StatGrid } from "@/components/desk/desk-ui";
import { fetchDashboard, fetchOrganizers, fetchPayouts, fetchPlatformSettings } from "@/lib/api/loaders";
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <DeskHeader
        eyebrow="Administrator"
        title="Platform"
        description="Organizers, sales, fees, and payouts across the whole sample catalog."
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
      <div className="mt-8">
        <StatGrid
          items={[
            { label: "Organizers", value: String(organizers.length) },
            { label: "Events", value: String(dashboardQuery.data?.events ?? 0) },
            { label: "Bookings", value: String(dashboardQuery.data?.bookings ?? 0) },
            { label: "Sales", value: String(dashboardQuery.data?.sales ?? 0) },
            { label: "Tickets", value: String(dashboardQuery.data?.tickets ?? 0) },
            { label: "Check-ins", value: String(dashboardQuery.data?.check_ins ?? 0) },
            { label: "Platform ledger", value: formatEtb(dashboardQuery.data?.ledger ?? "0.00") },
            { label: "Pending payouts", value: String(payouts.filter((row) => row.status === "pending").length) },
          ]}
        />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <DeskPanel title="Approvals">
          <p className="text-sm text-white/70">
            Review organizer registration requests before they can publish events.
          </p>
          <div className="mt-4">
            <DeskLink href="/admin/organizers" tone="solid">
              Review organizers
            </DeskLink>
          </div>
        </DeskPanel>
        <DeskPanel title="Payouts">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Pending</dt>
              <dd>{payouts.filter((row) => row.status === "pending").length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Approved</dt>
              <dd>{payouts.filter((row) => row.status === "approved").length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Rejected</dt>
              <dd>{payouts.filter((row) => row.status === "rejected").length}</dd>
            </div>
          </dl>
          <div className="mt-4">
            <DeskLink href="/admin/payouts">Open payouts</DeskLink>
          </div>
        </DeskPanel>
        <DeskPanel title="Platform fee">
          <p className="text-3xl font-medium">
            {((settingsQuery.data?.fee_rate_bps ?? 0) / 100).toFixed(2)}%
          </p>
          <p className="mt-2 text-sm text-white/60">Current fee from platform settings.</p>
          <div className="mt-4">
            <DeskLink href="/admin/fees">Change fee</DeskLink>
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
