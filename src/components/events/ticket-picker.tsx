"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  type ApiEvent,
  type ApiTicketType,
  eventPath,
  formatEtb,
  remainingTickets,
  soldOut,
} from "@/lib/catalog";

export function TicketPicker({
  event,
  tickets,
}: {
  event: ApiEvent;
  tickets: ApiTicketType[];
}) {
  const router = useRouter();
  const firstOpen = tickets.find((item) => remainingTickets(item) > 0) ?? tickets[0];
  const [ticketId, setTicketId] = useState(firstOpen?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const ticket = tickets.find((item) => item.id === ticketId) ?? firstOpen;
  if (!ticket) {
    return null;
  }

  const remaining = remainingTickets(ticket);
  const max = Math.min(ticket.max_per_purchase, Math.max(remaining, 1));
  const total = Number.parseFloat(ticket.price) * quantity;
  const closed = soldOut(tickets) || remaining <= 0;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-lg font-medium">Select tickets</h2>
      <div className="mt-4 space-y-2">
        {tickets.map((offer) => (
          <label
            key={offer.id}
            className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 px-4 py-3"
          >
            <span className="flex items-center gap-3">
              <input
                type="radio"
                name="ticket"
                checked={offer.id === ticket.id}
                disabled={remainingTickets(offer) <= 0}
                onChange={() => {
                  setTicketId(offer.id);
                  setQuantity(1);
                }}
              />
              <span>
                <span className="block text-sm">{offer.name}</span>
                <span className="block text-xs text-white/50">
                  {remainingTickets(offer) <= 0
                    ? "Sold out"
                    : `${remainingTickets(offer)} left`}
                </span>
              </span>
            </span>
            <span className="text-sm">{formatEtb(offer.price)}</span>
          </label>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-white/70">Number of tickets</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="h-8 w-8 rounded-full border border-white/20"
            disabled={closed || quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            −
          </button>
          <span className="w-4 text-center text-sm">{quantity}</span>
          <button
            type="button"
            className="h-8 w-8 rounded-full border border-white/20"
            disabled={closed || quantity >= max}
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
          >
            +
          </button>
        </div>
      </div>
      <button
        type="button"
        disabled={closed}
        onClick={() =>
          router.push(
            `/checkout?eventId=${event.id}&ticketId=${ticket.id}&qty=${quantity}&next=${encodeURIComponent(
              eventPath(event)
            )}`
          )
        }
        className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-medium text-black disabled:opacity-40"
      >
        {closed ? "Sold out" : `Buy ticket — ${formatEtb(total)}`}
      </button>
    </section>
  );
}
