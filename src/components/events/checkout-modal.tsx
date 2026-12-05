"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { Check, Ticket, X } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSession } from "@/hooks/use-session";
import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { bookingPath, idempotencyKey } from "@/lib/api/ticketing";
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
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const cover = mediaUrl(event.cover_image);
  const total = Number.parseFloat(ticket.price) * quantity;
  const loginHref = `/login?next=${encodeURIComponent(eventPath(event))}`;

  useEffect(() => {
    if (!open) {
      setState("idle");
      setBookingId(null);
      setBookingRef(null);
      setLoading(false);
    }
  }, [open]);

  async function runCheckout(outcome: "succeeded" | "failed") {
    setLoading(true);
    try {
      const booking = await api<{ id: string; reference_id: string }>(
        endpoints.ticketing.bookingCreate,
        {
          method: "POST",
          headers: { "Idempotency-Key": idempotencyKey("booking") },
          body: {
            event_id: event.id,
            items: [{ ticket_type_id: ticket.id, quantity }],
          },
        }
      );
      setBookingId(booking.id);
      setBookingRef(booking.reference_id);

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
      await queryClient.invalidateQueries({
        queryKey: ["ticket-types", event.id],
      });

      setState(outcome === "succeeded" ? "success" : "failed");
      toast.success(
        outcome === "succeeded" ? "Payment confirmed" : "Payment failed"
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Checkout failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-2xl overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#1A1D24] p-0 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
        <div className="relative overflow-hidden">
          <div className="relative h-52 bg-black/40 sm:h-60">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt={event.title}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1A1D24]/35 to-[#1A1D24]" />
          </div>

          <DialogClose className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>

          <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-4">
            <p className="text-[11px] font-medium tracking-[0.18em] text-amber-300/85 uppercase">
              Booking summary
            </p>
            <DialogTitle className="mt-1 text-2xl font-bold text-white">
              {event.title}
            </DialogTitle>
            <p className="mt-1 text-sm text-white/70">
              {quantity} × {ticket.name} · {formatEtb(ticket.price)} each
            </p>
          </div>
        </div>

        <div className="space-y-4 px-6 pt-2 pb-5">
          <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] tracking-[0.16em] text-white/45 uppercase">
                Total
              </p>
              <p className="mt-1 text-3xl font-bold text-amber-300">
                {formatEtb(total)}
              </p>
            </div>
            {sessionLoading ? (
              <p className="pb-2 text-sm text-white/50">Checking session...</p>
            ) : null}
          </div>

          {!sessionLoading && !session?.user ? (
            <div className="space-y-3">
              <p className="text-sm text-white/60">
                Sign in to finish this booking.
              </p>
              <button
                type="button"
                onClick={() => router.push(loginHref)}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black"
              >
                Sign in to continue
              </button>
            </div>
          ) : null}

          {!sessionLoading && session?.user && state === "success" ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-amber-300/25 [animation-duration:1.6s]" />
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-amber-300 text-black shadow-[0_0_24px_-4px_rgba(252,211,77,0.55)]">
                    <Check className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className="text-lg font-semibold tracking-tight text-white">
                    You&apos;re in
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/55">
                    <Ticket className="h-3.5 w-3.5 text-amber-300/80" />
                    Tickets unlocked · payment settled
                  </p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Link
                  href="/tickets"
                  className="flex h-12 items-center justify-center rounded-full bg-amber-300 text-sm font-semibold text-black"
                >
                  Open tickets
                </Link>
                {bookingRef ? (
                  <Link
                    href={bookingPath({ reference_id: bookingRef })}
                    className="flex h-12 items-center justify-center rounded-full border border-white/20 text-sm"
                  >
                    View booking
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}

          {!sessionLoading && session?.user && state === "failed" ? (
            <div className="space-y-3">
              <div className="rounded-2xl border border-white/15 px-4 py-3 text-sm text-white/75">
                Payment failed. You can try again.
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("succeeded")}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black disabled:opacity-40"
              >
                {loading ? "Processing..." : "Try payment again"}
              </button>
            </div>
          ) : null}

          {!sessionLoading && session?.user && state === "idle" ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("succeeded")}
                className="flex h-12 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-black transition hover:bg-amber-300 disabled:opacity-40"
              >
                {loading ? "Processing..." : `Pay ${formatEtb(total)}`}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void runCheckout("failed")}
                className="mx-auto block text-xs text-white/40 underline-offset-2 hover:text-white/70 hover:underline disabled:opacity-40"
              >
                Simulate failure
              </button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
