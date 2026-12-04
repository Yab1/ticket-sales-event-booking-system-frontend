"use client";

import { useQuery } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskTable } from "@/components/desk/desk-ui";
import { fetchPosSales } from "@/lib/api/loaders";
import { listResults } from "@/lib/api/ticketing";
import { formatEtb } from "@/lib/catalog";

export default function PosSalesPage() {
  const salesQuery = useQuery({
    queryKey: ["pos-sales"],
    queryFn: fetchPosSales,
  });
  const sales = listResults(salesQuery.data ?? []);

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
          rows={sales.map((sale) => [
            sale.payment?.processed_at ?? "Pending",
            sale.event_id,
            sale.items.map((item) => item.ticket_type_id).join(", "),
            String(sale.items.reduce((sum, item) => sum + item.quantity, 0)),
            formatEtb(sale.gross),
            sale.payment?.method ?? sale.channel,
          ])}
        />
      </div>
    </main>
  );
}
