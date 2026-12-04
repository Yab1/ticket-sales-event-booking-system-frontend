"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSession } from "@/hooks/use-session";
import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { idempotencyKey } from "@/lib/api/ticketing";
import {
  type ApiEvent,
  type ApiTicketType,
  eventPath,
  formatEtb,
  mediaUrl,
} from "@/lib/catalog";

export function CheckoutModal({
  open,
  onOpenChange,
  event,
  ticket,
  quantity,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: ApiEvent;
  ticket: ApiTicketType;
  quantity: number;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, isLoading: sessionLoading } = useSession();
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<"idle" | "success" | "failed">("idle");
  const [bookingId, setBookingId] = useState<string | null>(null);

  const cover = mediaUrl(event.cover_image);
  const total = Number.parseFloat(ticket.price) * quantity;
  const loginHref = `/login?next=${encodeURIComponent(eventPath(event))}`;

  useEffect(() => {
    if (!open) {
      setState("idle");
      setBookingId(null);
      setLoading(false);
    }
  }, [open]);

  async function runCheckout(outcome: "succeeded" | "failed") {
    setLoading(true);
    try {
      const booking = await api<{ id: string }>(endpoints.ticketing.bookingCreate, {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey("booking") },
        body: {
          event_id: event.id,
          items: [{ ticket_type_id: ticket.id, quantity }],
        },
      });
      setBookingId(booking.id);

      const payment = await api<{ id: string }>(
        endpoints.ticketing.bookingPaymentCreate(booking.id),
        { method: "POST" }
      );

      await api(endpoints.ticketing.paymentSimulate(payment.id), {
        method: "POST",
        body: { outcome },
      });

      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["tickets"] });
      await queryClient.invalidateQueries({ queryKey: ["ticket-types", event.id] });

      setState(outcome === "succeeded" ? "success" : "failed");
      toast.success(outcome === "succeeded" ? "Payment confirmed" : "Payment failed");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto rounded-[1.25rem] border border-white/10 bg-[#1A1D24] p-0 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
        <div className="relative overflow-hidden rounded-t-[1.25rem]">
          <div className="relative aspect-[2.2/1] bg-black/40">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt={event.title} className="absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-[#1A1D24]/35 to-transparent" />
          </div>
          <DialogClose className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>

        <div className="space-y-4 px-6 pt-4 pb-6">
          <div>
            <DialogTitle className="text-xl font-bold text-white">Booking summary</DialogTitle>
            <p className="mt-1 text-sm text-white/55">Confirm your tickets, then complete payment.</p>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">Event</dt>
              <dd className="max-w-[60%] text-right font-medium">{event.title}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">Ticket</dt>
              <dd className="text-right">
                {quantity} × {ticket.name}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/55">Unit price</dt>
              <dd className="text-right">{formatEtb(ticket.price)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
              <dt className="text-white/70">Total</dt>
              <dd className="text-2xl font-bold text-amber-300">{formatEtb(total)}</dd>
            </div>
          </dl>

          {sessionLoading ? (
            <p className="text-sm text-white/50">Checking your session...</p>
          ) : !session?.user ? (
            <div className="space-y-3">
              <p className="text-sm text-white/60">
                Sign in to finish this booking. We’ll bring you right back to the event.
              </p>
              <button
                type="button"
                onClick={() => router.push(loginHref)}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black"
              >
                Sign in to continue
              </button>
            </div>
          ) : state === "success" ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-white px-4 py-3 text-sm text-black">
                Payment confirmed. Your tickets are ready.
              </div>
              <Link
                href="/tickets"
                className="flex h-12 w-full items-center justify-center rounded-full bg-amber-300 text-sm font-semibold text-black"
              >
                Open tickets
              </Link>
              {bookingId ? (
                <Link
                  href={`/bookings/${bookingId}`}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-white/20 text-sm"
                >
                  View booking
                </Link>
              ) : null}
            </div>
          ) : state === "failed" ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-white/15 px-4 py-3 text-sm text-white/75">
                Payment failed. You can try again or open the booking if it was created.
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("succeeded")}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black disabled:opacity-40"
              >
                {loading ? "Processing..." : "Try payment again"}
              </button>
              {bookingId ? (
                <Link
                  href={`/bookings/${bookingId}`}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-white/20 text-sm"
                >
                  Open booking
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("succeeded")}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-40"
              >
                {loading ? "Processing..." : `Pay ${formatEtb(total)}`}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("failed")}
                className="flex h-11 w-full items-center justify-center rounded-full border border-white/20 text-sm disabled:opacity-40"
              >
                Simulate failure
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
