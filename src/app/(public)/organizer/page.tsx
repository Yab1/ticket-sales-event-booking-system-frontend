import { DeskHeader, DeskLink, DeskPanel, StatGrid } from "@/components/desk/desk-ui";
import { money, organizerEvents, organizerStats } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "Organizer",
  description: "Organizer sales dashboard.",
});

export default function OrganizerDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <DeskHeader
        eyebrow="Organizer"
        title="Demo Hall"
        description="Sales, attendance, and balance for this sample organizer."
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
            { label: "Events", value: String(organizerStats.events) },
            { label: "Tickets sold", value: String(organizerStats.ticketsSold) },
            { label: "Online sales", value: String(organizerStats.onlineSales) },
            { label: "POS sales", value: String(organizerStats.posSales) },
            { label: "Gross revenue", value: money(organizerStats.grossEtb) },
            { label: "Platform fees", value: money(organizerStats.feesEtb) },
            { label: "Net payable", value: money(organizerStats.netEtb) },
            { label: "Available", value: money(organizerStats.availableEtb) },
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
            {organizerEvents.map((event) => (
              <li key={event.slug} className="flex items-center justify-between gap-3">
                <div>
                  <p>{event.title}</p>
                  <p className="text-white/50">
                    {event.status} · {event.sold}/{event.capacity} sold
                  </p>
                </div>
                <span>{money(event.grossEtb)}</span>
              </li>
            ))}
          </ul>
        </DeskPanel>
        <DeskPanel title="Payout snapshot">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Pending requests</dt>
              <dd>{organizerStats.pendingPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Approved payouts</dt>
              <dd>{organizerStats.approvedPayouts}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/60">Available balance</dt>
              <dd>{money(organizerStats.availableEtb)}</dd>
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
