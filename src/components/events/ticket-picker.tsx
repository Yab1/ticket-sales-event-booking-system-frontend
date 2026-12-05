"use client";

import { useState } from "react";

import { CheckoutModal } from "@/components/events/checkout-modal";
import {
  type ApiEvent,
  type ApiTicketType,
  formatEtb,
  remainingTickets,
  soldOut,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function TicketPicker({
  event,
  tickets,
}: {
  event: ApiEvent;
  tickets: ApiTicketType[];
}) {
  const firstOpen =
    tickets.find((item) => remainingTickets(item) > 0) ?? tickets[0];
  const [ticketId, setTicketId] = useState(firstOpen?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const ticket = tickets.find((item) => item.id === ticketId) ?? firstOpen;
  if (!ticket) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#1A1D24] p-6 shadow-md">
        <h2 className="text-xl font-bold">Select Tickets</h2>
        <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-6 text-sm text-white/60">
          Tickets are not available for this event yet.
        </p>
      </section>
    );
  }

  const remaining = remainingTickets(ticket);
  const max = Math.min(ticket.max_per_purchase, Math.max(remaining, 1));
  const total = Number.parseFloat(ticket.price) * quantity;
  const closed = soldOut(tickets) || remaining <= 0;

  return (
    <>
      <section className="h-fit rounded-2xl border border-white/10 bg-[#1A1D24] p-6 shadow-md lg:sticky lg:top-20">
        <h2 className="text-xl font-bold">Select Tickets</h2>

        <div className="mt-6 space-y-3">
          {tickets.map((offer) => {
            const left = remainingTickets(offer);
            const unavailable = left <= 0;
            const selected = offer.id === ticket.id;

            return (
              <label
                key={offer.id}
                className={cn(
                  "flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 transition-colors",
                  selected
                    ? "border-amber-300/70 bg-amber-300/10"
                    : "border-white/10 hover:border-white/25",
                  unavailable && "cursor-not-allowed opacity-45"
                )}
              >
                <span className="flex items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border",
                      selected
                        ? "border-amber-300 bg-amber-300 text-black"
                        : "border-white/30"
                    )}
                  >
                    {selected ? (
                      <span className="h-2 w-2 rounded-full bg-black" />
                    ) : null}
                  </span>
                  <input
                    type="radio"
                    name="ticket"
                    className="sr-only"
                    checked={selected}
                    disabled={unavailable}
                    onChange={() => {
                      setTicketId(offer.id);
                      setQuantity(1);
                    }}
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      {offer.name}
                    </span>
                    <span className="mt-1 block text-xs text-white/50">
                      {unavailable ? "Sold out" : `${left} left`}
                    </span>
                  </span>
                </span>
                <span className="text-sm font-bold whitespace-nowrap text-amber-300">
                  {formatEtb(offer.price)}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <div>
            <p className="text-sm text-white/70">Quantity</p>
            <p className="mt-1 text-xs text-white/40">Max {max} per order</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition active:scale-90 disabled:opacity-35"
              disabled={closed || quantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              −
            </button>
            <span className="w-5 text-center text-sm tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition active:scale-90 disabled:opacity-35"
              disabled={closed || quantity >= max}
              onClick={() => setQuantity((value) => Math.min(max, value + 1))}
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-white/60">Total</p>
          <p className="text-2xl font-bold text-amber-300">
            {formatEtb(total)}
          </p>
        </div>

        <button
          type="button"
          disabled={closed}
          onClick={() => setCheckoutOpen(true)}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
        >
          {closed ? "Sold out" : `Buy ticket — ${formatEtb(total)}`}
        </button>
      </section>

      <CheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        event={event}
        ticket={ticket}
        quantity={quantity}
      />
    </>
  );
}
