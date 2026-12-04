import { DeskHeader, DeskLink, DeskPanel, StatGrid } from "@/components/desk/desk-ui";
import { adminStats, formatBps, money, platformFeeBps } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Admin",
  description: "Platform administrator dashboard.",
});

export default function AdminPage() {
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
            { label: "Organizers", value: String(adminStats.organizers) },
            { label: "Events", value: String(adminStats.events) },
            { label: "Tickets sold", value: String(adminStats.ticketsSold) },
            { label: "Online sales", value: String(adminStats.onlineSales) },
            { label: "POS sales", value: String(adminStats.posSales) },
            { label: "Ticket revenue", value: money(adminStats.ticketRevenueEtb) },
            { label: "Platform fees", value: money(adminStats.platformFeesEtb) },
            { label: "Pending payouts", value: String(adminStats.pendingPayouts) },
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
              <dd>{adminStats.pendingPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Approved</dt>
              <dd>{adminStats.approvedPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Rejected</dt>
              <dd>{adminStats.rejectedPayouts}</dd>
            </div>
          </dl>
          <div className="mt-4">
            <DeskLink href="/admin/payouts">Open payouts</DeskLink>
          </div>
        </DeskPanel>
        <DeskPanel title="Platform fee">
          <p className="text-3xl font-medium">{formatBps(platformFeeBps)}</p>
          <p className="mt-2 text-sm text-white/60">Current sample fee setting.</p>
          <div className="mt-4">
            <DeskLink href="/admin/fees">Change fee</DeskLink>
          </div>
        </DeskPanel>
      </div>
    </main>
  );
}
