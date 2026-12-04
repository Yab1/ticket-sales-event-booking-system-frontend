import { DeskHeader, DeskLink, DeskTable } from "@/components/desk/desk-ui";
import { money, posSales } from "@/lib/sample-desk";
import { definePageMetadata } from "@/lib/seo";

export const generateMetadata = definePageMetadata({
  title: "POS sales",
  description: "Cash sales made by this POS account.",
});

export default function PosSalesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <DeskHeader
        eyebrow="Point of sale"
        title="Sales history"
        description="Only this POS account’s cash sales. Organizer financial reports stay hidden."
        actions={
          <DeskLink href="/pos" tone="solid">
            New sale
          </DeskLink>
        }
      />
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
        <DeskTable
          headers={["When", "Event", "Ticket", "Qty", "Total", "Method"]}
          rows={posSales.map((sale) => [
            sale.soldAt,
            sale.eventTitle,
            sale.ticketName,
            String(sale.quantity),
            money(sale.totalEtb),
            sale.method,
          ])}
        />
      </div>
    </main>
  );
}
