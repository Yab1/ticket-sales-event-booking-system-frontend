"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { StatusPill } from "@/components/desk/desk-ui";
import { api, ApiError } from "@/lib/api/client";
import {
  fetchEvents,
  fetchOrganizers,
  fetchPlatformSettings,
  fetchPayoutAccounts,
  fetchTicketTypes,
} from "@/lib/api/loaders";
import {
  idempotencyKey,
  listResults,
  type OrganizerProfile,
  type PayoutRequest,
} from "@/lib/api/ticketing";
import { endpoints } from "@/lib/api/endpoints";
import { formatEtb } from "@/lib/catalog";

const organizerCategories = [
  { label: "Concert", value: "concert" },
  { label: "Conference", value: "conference" },
  { label: "Workshop", value: "workshop" },
  { label: "Sports", value: "sports" },
  { label: "Other", value: "other" },
] as const;

function formatBps(value: number) {
  return `${(value / 100).toFixed(2)}%`;
}

export function OrganizerRegisterForm() {
  const [sent, setSent] = useState<OrganizerProfile | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setLoading(true);
        try {
          const profile = await api<OrganizerProfile>(endpoints.ticketing.organizerRegister, {
            method: "POST",
            body: {
              username: String(form.get("username") ?? ""),
              name: String(form.get("name") ?? ""),
              email: String(form.get("email") ?? ""),
              password: String(form.get("password") ?? ""),
              phone_number: numberOrNull(form.get("phone_number")),
            },
          });
          setSent(profile);
          toast.success("Organizer request sent");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Request failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field label="Username" name="username" placeholder="demo_hall" />
      <Field label="Organizer name" name="name" placeholder="Demo Hall" />
      <Field label="Email" name="email" type="email" placeholder="organizer@demo.test" />
      <Field label="Phone" name="phone_number" placeholder="251911190002" />
      <Field label="Password" name="password" type="password" placeholder="At least 8 characters" />
      <Submit label={loading ? "Sending..." : "Request approval"} disabled={loading} />
      {sent ? (
        <p className="text-sm text-white/70">
          Organizer profile created with status <span className="text-white">{sent.status}</span>.
        </p>
      ) : null}
    </form>
  );
}

export function CreateEventForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setLoading(true);
        try {
          const created = await api<{ id: string }>(endpoints.ticketing.eventCreate, {
            method: "POST",
            body: {
              title: String(form.get("title") ?? ""),
              description: String(form.get("description") ?? ""),
              category: String(form.get("category") ?? "concert"),
              venue: String(form.get("venue") ?? ""),
              starts_at: toDateTime(String(form.get("start") ?? ""), String(form.get("start_time") ?? "19:00")),
              ends_at: toDateTime(String(form.get("end") ?? ""), String(form.get("end_time") ?? "22:00")),
            },
          });

          await api(endpoints.ticketing.ticketTypeCreate, {
            method: "POST",
            body: {
              event_id: created.id,
              name: String(form.get("ticket_name") ?? ""),
              price: String(form.get("price") ?? ""),
              total_quantity: Number(form.get("quantity") ?? 0),
              sale_starts_at: toDateTime(
                String(form.get("sale_start") ?? String(form.get("start") ?? "")),
                String(form.get("sale_start_time") ?? "08:00")
              ),
              sale_ends_at: toDateTime(
                String(form.get("sale_end") ?? String(form.get("end") ?? "")),
                String(form.get("sale_end_time") ?? "18:00")
              ),
              max_per_purchase: Number(form.get("max") ?? 1),
            },
          });
          setCreatedId(created.id);
          await queryClient.invalidateQueries({ queryKey: ["events"] });
          toast.success("Event draft created");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Event creation failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field label="Event name" name="title" placeholder="Addis Jazz Night" />
      <label className="block text-sm">
        <span className="text-white/70">Category</span>
        <select
          name="category"
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue="concert"
        >
          {organizerCategories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <Field label="Venue" name="venue" placeholder="Demo Hall" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" name="start" type="date" />
        <Field label="Start time" name="start_time" type="time" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="End date" name="end" type="date" />
        <Field label="End time" name="end_time" type="time" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ticket type" name="ticket_name" placeholder="Regular" />
        <Field label="Price (ETB)" name="price" type="number" placeholder="500" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quantity" name="quantity" type="number" placeholder="100" />
        <Field label="Max per purchase" name="max" type="number" placeholder="4" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sale start date" name="sale_start" type="date" />
        <Field label="Sale start time" name="sale_start_time" type="time" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sale end date" name="sale_end" type="date" />
        <Field label="Sale end time" name="sale_end_time" type="time" />
      </div>
      <label className="block text-sm">
        <span className="text-white/70">Description</span>
        <textarea
          name="description"
          rows={4}
          className="mt-2 w-full rounded-2xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          placeholder="What the night is."
        />
      </label>
      <Submit label={loading ? "Saving..." : "Save draft"} disabled={loading} />
      {createdId ? (
        <p className="text-sm text-white/70">
          Draft created.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => router.push(`/organizer/events/${createdId}`)}
          >
            Manage event
          </button>
        </p>
      ) : null}
    </form>
  );
}

export function ManageEventForm({
  eventId,
  title,
  status,
}: {
  eventId: string;
  title: string;
  status: string;
}) {
  const [current, setCurrent] = useState(status);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  return (
    <div className="space-y-4">
      <p className="text-sm text-white/70">
        Managing <span className="text-white">{title}</span>.
      </p>
      <div className="flex flex-wrap gap-2">
        {["Draft", "Published", "Cancelled"].map((value) => (
          <button
            key={value}
            type="button"
            disabled={loading}
            onClick={async () => {
              if (value === "Draft") {
                setNote("The backend has publish and cancel actions, but not restore to draft.");
                return;
              }

              setLoading(true);
              try {
                const path =
                  value === "Published"
                    ? endpoints.ticketing.eventPublish(eventId)
                    : endpoints.ticketing.eventCancel(eventId);
                const updated = await api<{ status: string }>(path, { method: "POST" });
                setCurrent(updated.status);
                setNote(`Event status updated to ${updated.status}.`);
                await queryClient.invalidateQueries({ queryKey: ["events"] });
                await queryClient.invalidateQueries({ queryKey: ["event", eventId] });
                toast.success(`Event ${value.toLowerCase()}`);
              } catch (error) {
                toast.error(error instanceof ApiError ? error.message : "Status update failed");
              } finally {
                setLoading(false);
              }
            }}
            className={`h-9 rounded-full px-4 text-sm ${
              current === value
                ? "bg-white text-black"
                : "border border-white/20 text-white/80"
            }`}
          >
            {value}
          </button>
        ))}
      </div>
      {note ? <p className="text-sm text-white/70">{note}</p> : null}
    </div>
  );
}

export function TeamAccountForm({ kind }: { kind: "POS" | "Scanner" }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const eventsQuery = useQuery({
    queryKey: ["events", "organizer-team"],
    queryFn: () => fetchEvents({ limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const eventId = String(form.get("event_id") ?? "");
        setLoading(true);
        try {
          const accountPath =
            kind === "POS"
              ? endpoints.ticketing.posAccountCreate
              : endpoints.ticketing.scannerAccountCreate;
          const account = await api<{ id: string }>(accountPath, {
            method: "POST",
            body: {
              username: String(form.get("username") ?? ""),
              email: String(form.get("email") ?? ""),
              password: String(form.get("password") ?? ""),
              phone_number: numberOrNull(form.get("phone_number")),
            },
          });

          if (eventId) {
            await api(
              kind === "POS"
                ? endpoints.ticketing.posAssignmentCreate
                : endpoints.ticketing.scannerAssignmentCreate,
              {
                method: "POST",
                body: {
                  event_id: eventId,
                  [kind === "POS" ? "pos_account_id" : "scanner_account_id"]: account.id,
                },
              }
            );
          }

          setSent(true);
          toast.success(`${kind} account created`);
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Account creation failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field
        label="Username"
        name="username"
        placeholder={kind === "POS" ? "gate_a" : "door_north"}
      />
      <Field label="Email" name="email" type="email" placeholder={`${kind.toLowerCase()}@demo.test`} />
      <Field label="Phone" name="phone_number" placeholder="251911190013" />
      <Field label="Temporary password" name="password" type="password" placeholder="••••••••" />
      <label className="block text-sm">
        <span className="text-white/70">Assign to event</span>
        <select
          name="event_id"
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue={events[0]?.id ?? ""}
        >
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
      </label>
      <Submit label={loading ? "Saving..." : `Add ${kind} account`} disabled={loading} />
      {sent ? (
        <p className="text-sm text-white/70">{kind} account created and assigned.</p>
      ) : null}
    </form>
  );
}

export function PayoutRequestForm({ available }: { available: string }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const accountsQuery = useQuery({
    queryKey: ["payout-accounts"],
    queryFn: fetchPayoutAccounts,
  });
  const accounts = listResults(accountsQuery.data ?? []);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setLoading(true);
        try {
          await api(endpoints.ticketing.payoutCreate, {
            method: "POST",
            headers: { "Idempotency-Key": idempotencyKey("payout") },
            body: {
              payout_account_id: String(form.get("payout_account_id") ?? ""),
              amount: String(form.get("amount") ?? ""),
            },
          });
          setSent(true);
          toast.success("Payout request submitted");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Payout request failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <label className="block text-sm">
        <span className="text-white/70">Payout account</span>
        <select
          name="payout_account_id"
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue={accounts[0]?.id ?? ""}
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.provider} · {account.account_number}
            </option>
          ))}
        </select>
      </label>
      <Field label="Amount (ETB)" name="amount" type="text" placeholder={available} />
      <p className="text-sm text-white/60">Available balance {formatEtb(available)}.</p>
      <Submit label={loading ? "Submitting..." : "Submit payout request"} disabled={loading} />
      {sent ? (
        <p className="text-sm text-white/70">Payout request created as pending.</p>
      ) : null}
    </form>
  );
}

export function CheckoutForm({
  eventId,
  eventTitle,
  ticketId,
  ticketName,
  quantity,
  unitPrice,
  nextPath,
}: {
  eventId: string;
  eventTitle: string;
  ticketId: string;
  ticketName: string;
  quantity: number;
  unitPrice: string;
  nextPath: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState<"idle" | "success" | "failed">("idle");
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const total = Number.parseFloat(unitPrice) * quantity;

  async function runCheckout(outcome: "succeeded" | "failed") {
    setLoading(true);
    try {
      const booking = await api<{ id: string }>(endpoints.ticketing.bookingCreate, {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey("booking") },
        body: {
          event_id: eventId,
          items: [{ ticket_type_id: ticketId, quantity }],
        },
      });
      setBookingId(booking.id);

      const payment = await api<{ id: string }>(endpoints.ticketing.bookingPaymentCreate(booking.id), {
        method: "POST",
      });

      await api(endpoints.ticketing.paymentSimulate(payment.id), {
        method: "POST",
        body: { outcome },
      });
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setState(outcome === "succeeded" ? "success" : "failed");
      toast.success(outcome === "succeeded" ? "Payment confirmed" : "Payment failed");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-white/60">Event</dt>
          <dd>{eventTitle}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-white/60">Ticket</dt>
          <dd>
            {quantity} × {ticketName}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-white/60">Unit price</dt>
          <dd>{formatEtb(unitPrice)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-white/10 pt-3 text-base">
          <dt>Total</dt>
          <dd>{formatEtb(total)}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-black"
          disabled={loading}
          onClick={() => runCheckout("succeeded")}
        >
          {loading ? "Processing..." : "Simulate successful payment"}
        </button>
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-sm"
          disabled={loading}
          onClick={() => runCheckout("failed")}
        >
          Simulate failure
        </button>
      </div>
      {state === "success" ? (
        <div className="rounded-2xl bg-white px-4 py-3 text-sm text-black">
          Payment confirmed.{" "}
          <Link href="/tickets" className="underline">
            Open tickets
          </Link>
        </div>
      ) : null}
      {state === "failed" ? (
        <div className="rounded-2xl border border-white/20 px-4 py-3 text-sm">
          Payment failed.{" "}
          <button type="button" className="underline" onClick={() => router.push(nextPath)}>
            Try again
          </button>
          {bookingId ? (
            <>
              {" "}or{" "}
              <Link href={`/bookings/${bookingId}`} className="underline">
                open booking
              </Link>
            </>
          ) : null}
        </div>
      ) : null}
      {state === "idle" && !loading ? (
        <p className="text-sm text-white/60">Online payment is simulated. No gateway is used.</p>
      ) : null}
    </div>
  );
}

export function PosSaleForm() {
  const eventsQuery = useQuery({
    queryKey: ["events", "pos-sales"],
    queryFn: () => fetchEvents({ status: "published", limit: 100, offset: 0 }),
  });
  const events = listResults(eventsQuery.data ?? []);
  const [eventId, setEventId] = useState("");
  const resolvedEventId = eventId || events[0]?.id || "";
  const ticketTypesQuery = useQuery({
    queryKey: ["ticket-types", resolvedEventId],
    queryFn: () => fetchTicketTypes(resolvedEventId),
    enabled: Boolean(resolvedEventId),
  });
  const tickets = listResults(ticketTypesQuery.data ?? []);
  const [ticketId, setTicketId] = useState("");
  const ticket = tickets.find((item) => item.id === ticketId) ?? tickets[0];
  const [quantity, setQuantity] = useState(1);
  const [sold, setSold] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!resolvedEventId || !ticket) {
    return null;
  }

  const total = Number.parseFloat(ticket.price) * quantity;

  return (
    <form
      className="space-y-4"
      onSubmit={async (formEvent) => {
        formEvent.preventDefault();
        const form = new FormData(formEvent.currentTarget);
        setLoading(true);
        try {
          await api(endpoints.ticketing.posSaleCreate, {
            method: "POST",
            headers: { "Idempotency-Key": idempotencyKey("pos-sale") },
            body: {
              event_id: resolvedEventId,
              buyer_name: String(form.get("buyer_name") ?? ""),
              buyer_phone: String(form.get("buyer_phone") ?? ""),
              items: [{ ticket_type_id: ticket.id, quantity }],
            },
          });
          setSold(true);
          toast.success("Cash sale recorded");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "POS sale failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field label="Buyer name" name="buyer_name" placeholder="Walk-in" required={false} />
      <Field label="Buyer phone" name="buyer_phone" placeholder="251911190100" required={false} />
      <label className="block text-sm">
        <span className="text-white/70">Event</span>
        <select
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          value={resolvedEventId}
          onChange={(change) => {
            setEventId(change.target.value);
            setTicketId("");
            setQuantity(1);
            setSold(false);
          }}
        >
          {events.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-white/70">Ticket</span>
        <select
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          value={ticket.id}
          onChange={(change) => {
            setTicketId(change.target.value);
            setQuantity(1);
            setSold(false);
          }}
        >
          {tickets.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {formatEtb(item.price)}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Quantity"
        name="quantity"
        type="number"
        value={String(quantity)}
        onChange={(value) => setQuantity(Math.max(1, Number(value) || 1))}
      />
      <Submit label={loading ? "Saving..." : `Take cash — ${formatEtb(total)}`} disabled={loading} />
      {sold ? (
        <p className="text-sm text-white/70">
          Cash sale saved for {quantity} × {ticket.name}.{" "}
          <Link href="/pos/sales" className="underline">
            View sales
          </Link>
        </p>
      ) : null}
    </form>
  );
}

export function ScanForm() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"idle" | "valid" | "used" | "unknown">("idle");
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
          await api(endpoints.ticketing.ticketValidate, {
            method: "POST",
            body: { code },
          });
          setResult("valid");
          toast.success("Ticket accepted");
        } catch (error) {
          if (error instanceof ApiError && error.status === 409) {
            setResult("used");
          } else {
            toast.error(error instanceof ApiError ? error.message : "Ticket validation failed");
            setResult("unknown");
          }
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field
        label="QR code or reference"
        name="code"
        value={code}
        onChange={setCode}
        placeholder="Scan or paste the QR token"
      />
      <Submit label={loading ? "Checking..." : "Check in"} disabled={loading} />
      {result === "valid" ? (
        <p className="rounded-2xl bg-white px-4 py-3 text-sm text-black">Ticket accepted.</p>
      ) : null}
      {result === "used" ? (
        <p className="rounded-2xl border border-white/20 px-4 py-3 text-sm">
          This ticket was already used.
        </p>
      ) : null}
      {result === "unknown" ? (
        <p className="rounded-2xl border border-white/20 px-4 py-3 text-sm">
          Try DEMO-VALID or DEMO-USED.
        </p>
      ) : null}
    </form>
  );
}

export function PayoutTable({ initial = [] }: { initial?: PayoutRequest[] }) {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    setRows(initial);
  }, [initial]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/50">
          <tr>
            <th className="py-2 font-normal">Organizer</th>
            <th className="py-2 font-normal">Amount</th>
            <th className="py-2 font-normal">Requested</th>
            <th className="py-2 font-normal">Status</th>
            <th className="py-2 font-normal" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-white/10">
              <td className="py-3">{row.organizer_id}</td>
              <td>{formatEtb(row.amount)}</td>
              <td>{row.created_at}</td>
              <td>
                <StatusPill
                  label={row.status}
                  tone={
                    row.status === "approved"
                      ? "good"
                      : row.status === "rejected"
                        ? "bad"
                        : "warn"
                  }
                />
              </td>
              <td className="py-3 text-right">
                {row.status === "pending" ? (
                  <span className="inline-flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold text-black"
                      onClick={async () => {
                        try {
                          const updated = await api<PayoutRequest>(endpoints.ticketing.payoutApprove(row.id), {
                            method: "POST",
                            body: { admin_note: "" },
                          });
                          setRows((current) =>
                            current.map((item) => (item.id === row.id ? updated : item))
                          );
                          toast.success("Payout approved");
                        } catch (error) {
                          toast.error(error instanceof ApiError ? error.message : "Approval failed");
                        }
                      }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-white/20 px-3 py-1 text-xs"
                      onClick={async () => {
                        try {
                          const updated = await api<PayoutRequest>(endpoints.ticketing.payoutReject(row.id), {
                            method: "POST",
                            body: { admin_note: "" },
                          });
                          setRows((current) =>
                            current.map((item) => (item.id === row.id ? updated : item))
                          );
                          toast.success("Payout rejected");
                        } catch (error) {
                          toast.error(error instanceof ApiError ? error.message : "Rejection failed");
                        }
                      }}
                    >
                      Reject
                    </button>
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OrganizerApprovalTable({ initial = [] }: { initial?: OrganizerProfile[] }) {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    setRows(initial);
  }, [initial]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/50">
          <tr>
            <th className="py-2 font-normal">Organizer</th>
            <th className="py-2 font-normal">Email</th>
            <th className="py-2 font-normal">Submitted</th>
            <th className="py-2 font-normal">Status</th>
            <th className="py-2 font-normal" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-white/10">
              <td className="py-3">
                <div>{row.name}</div>
                <div className="text-xs text-white/50">{row.reference_id}</div>
              </td>
              <td>{row.user_id}</td>
              <td>{row.created_at}</td>
              <td>
                <StatusPill
                  label={row.status}
                  tone={
                    row.status === "approved"
                      ? "good"
                      : row.status === "rejected"
                        ? "bad"
                        : "warn"
                  }
                />
              </td>
              <td className="py-3 text-right">
                {row.status === "pending" ? (
                  <span className="inline-flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold text-black"
                      onClick={async () => {
                        try {
                          const updated = await api<OrganizerProfile>(endpoints.ticketing.organizerApprove(row.id), {
                            method: "POST",
                          });
                          setRows((current) =>
                            current.map((item) => (item.id === row.id ? updated : item))
                          );
                          toast.success("Organizer approved");
                        } catch (error) {
                          toast.error(error instanceof ApiError ? error.message : "Approval failed");
                        }
                      }}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-white/20 px-3 py-1 text-xs"
                      onClick={async () => {
                        try {
                          const updated = await api<OrganizerProfile>(endpoints.ticketing.organizerReject(row.id), {
                            method: "POST",
                            body: { rejection_note: "Rejected from admin desk." },
                          });
                          setRows((current) =>
                            current.map((item) => (item.id === row.id ? updated : item))
                          );
                          toast.success("Organizer rejected");
                        } catch (error) {
                          toast.error(error instanceof ApiError ? error.message : "Rejection failed");
                        }
                      }}
                    >
                      Reject
                    </button>
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlatformFeeForm() {
  const [bps, setBps] = useState(250);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const settingsQuery = useQuery({
    queryKey: ["platform-settings"],
    queryFn: fetchPlatformSettings,
  });

  const value = saved ? bps : settingsQuery.data?.fee_rate_bps ?? bps;

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
          const updated = await api<{ fee_rate_bps: number }>(endpoints.ticketing.platformSettingsUpdate, {
            method: "PATCH",
            body: { fee_rate_bps: value },
          });
          setBps(updated.fee_rate_bps);
          setSaved(true);
          toast.success("Platform fee updated");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Platform fee update failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <Field
        label="Platform fee (basis points)"
        name="fee"
        type="number"
        value={String(value)}
        onChange={(value) => {
          setBps(Math.max(0, Number(value) || 0));
          setSaved(false);
        }}
      />
      <p className="text-sm text-white/60">
        {formatBps(value)} of each ticket sale. 250 means 2.50%.
      </p>
      <Submit label={loading ? "Saving..." : "Save fee setting"} disabled={loading} />
      {saved ? <p className="text-sm text-white/70">Platform fee updated.</p> : null}
    </form>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  value,
  onChange,
  required = true,
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-white/70">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-white/5 px-3 outline-none"
      />
    </label>
  );
}

function Submit({ label, disabled = false }: { label: string; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-black disabled:opacity-50"
    >
      {label}
    </button>
  );
}

function numberOrNull(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text ? Number(text) : null;
}

function toDateTime(date: string, time: string) {
  return new Date(`${date}T${time}`).toISOString();
}
