"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { StatusPill } from "@/components/desk/desk-ui";
import { categories, events, formatEtb } from "@/lib/catalog";
import {
  adminPayouts,
  formatBps,
  money,
  organizerStats,
  pendingOrganizers,
  platformFeeBps,
  type OrganizerRequest,
  type PayoutRow,
} from "@/lib/sample-desk";

export function SampleLoginForm() {
  const router = useRouter();
  const [role, setRole] = useState("attendee");
  const [sent, setSent] = useState(false);

  const destinations: Record<string, string> = {
    attendee: "/bookings",
    organizer: "/organizer",
    pos: "/pos",
    scanner: "/scan",
    admin: "/admin",
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        router.push(destinations[role] ?? "/bookings");
      }}
    >
      <Field label="Email" name="email" type="email" placeholder="you@demo.test" />
      <Field label="Password" name="password" type="password" placeholder="••••••••" />
      <label className="block text-sm">
        <span className="text-white/70">Demo role</span>
        <select
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          value={role}
          onChange={(change) => setRole(change.target.value)}
        >
          <option value="attendee">Attendee</option>
          <option value="organizer">Organizer</option>
          <option value="pos">Point of sale</option>
          <option value="scanner">Scanner</option>
          <option value="admin">Administrator</option>
        </select>
      </label>
      <Submit label="Sign in" />
      {sent ? (
        <p className="text-sm text-white/70">Sample sign-in only. No API call was made.</p>
      ) : null}
    </form>
  );
}

export function SampleRegisterForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Full name" name="name" placeholder="Sara Bekele" />
      <Field label="Email" name="email" type="email" placeholder="sara@demo.test" />
      <Field label="Password" name="password" type="password" placeholder="At least 8 characters" />
      <Submit label="Create account" />
      {sent ? (
        <p className="text-sm text-white/70">
          Sample attendee account kept on this page. Sign-in is not connected yet.
        </p>
      ) : null}
    </form>
  );
}

export function SampleForgotForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Email" name="email" type="email" placeholder="you@demo.test" />
      <Submit label="Send reset link" />
      {sent ? (
        <p className="text-sm text-white/70">Sample reset note shown. No email was sent.</p>
      ) : null}
    </form>
  );
}

export function SampleResetForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="New password" name="password" type="password" placeholder="At least 8 characters" />
      <Field label="Confirm password" name="confirm" type="password" placeholder="Repeat password" />
      <Submit label="Update password" />
      {sent ? <p className="text-sm text-white/70">Sample password update only.</p> : null}
    </form>
  );
}

export function OrganizerRegisterForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Organizer name" name="name" placeholder="Demo Hall" />
      <Field label="Email" name="email" type="email" placeholder="organizer@demo.test" />
      <Field label="Phone" name="phone" placeholder="251911190002" />
      <Submit label="Request approval" />
      {sent ? (
        <p className="text-sm text-white/70">
          Sample request saved on this page. An administrator approves it later.
        </p>
      ) : null}
    </form>
  );
}

export function CreateEventForm() {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Event name" name="title" placeholder="Addis Jazz Night" />
      <label className="block text-sm">
        <span className="text-white/70">Category</span>
        <select
          name="category"
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue="Music"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
          <option value="Other">Other</option>
        </select>
      </label>
      <Field label="Venue" name="venue" placeholder="Demo Hall" />
      <Field label="City" name="city" placeholder="Addis Ababa" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" name="start" type="date" />
        <Field label="End date" name="end" type="date" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ticket type" name="ticketName" placeholder="Regular" />
        <Field label="Price (ETB)" name="price" type="number" placeholder="500" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quantity" name="quantity" type="number" placeholder="100" />
        <Field label="Max per purchase" name="max" type="number" placeholder="4" />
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
      <Submit label="Save draft" />
      {sent ? <p className="text-sm text-white/70">Draft kept on this page only.</p> : null}
    </form>
  );
}

export function ManageEventForm({
  title,
  status,
}: {
  title: string;
  status: string;
}) {
  const [current, setCurrent] = useState(status);
  const [note, setNote] = useState("");

  return (
    <div className="space-y-4">
      <p className="text-sm text-white/70">
        Managing <span className="text-white">{title}</span>. Status stays on this page until the API
        is connected.
      </p>
      <div className="flex flex-wrap gap-2">
        {["Draft", "Published", "Cancelled"].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setCurrent(value);
              setNote(`Sample status set to ${value}.`);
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

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label={`${kind} name`} name="name" placeholder={kind === "POS" ? "Gate A" : "Door North"} />
      <Field label="Email" name="email" type="email" placeholder={`${kind.toLowerCase()}@demo.test`} />
      <Field label="Temporary password" name="password" type="password" placeholder="••••••••" />
      <label className="block text-sm">
        <span className="text-white/70">Assign to event</span>
        <select
          name="event"
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue={events[0]?.slug}
        >
          {events.map((event) => (
            <option key={event.slug} value={event.slug}>
              {event.title}
            </option>
          ))}
        </select>
      </label>
      <Submit label={`Add ${kind} account`} />
      {sent ? (
        <p className="text-sm text-white/70">Sample {kind} account kept on this page only.</p>
      ) : null}
    </form>
  );
}

export function PayoutRequestForm() {
  const [sent, setSent] = useState(false);
  const max = organizerStats.availableEtb;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Payout account" name="account" placeholder="CBE · ****4210" />
      <Field
        label="Amount (ETB)"
        name="amount"
        type="number"
        placeholder={String(max)}
      />
      <p className="text-sm text-white/60">Available balance {money(max)}.</p>
      <Submit label="Submit payout request" />
      {sent ? (
        <p className="text-sm text-white/70">
          Sample request created as Pending. The ledger is not updated yet.
        </p>
      ) : null}
    </form>
  );
}

export function CheckoutForm({
  eventTitle,
  ticketName,
  quantity,
  unitPrice,
  eventSlug,
}: {
  eventTitle: string;
  ticketName: string;
  quantity: number;
  unitPrice: number;
  eventSlug: string;
}) {
  const [state, setState] = useState<"idle" | "success" | "failed">("idle");
  const total = unitPrice * quantity;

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
          onClick={() => setState("success")}
        >
          Simulate successful payment
        </button>
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-sm"
          onClick={() => setState("failed")}
        >
          Simulate failure
        </button>
      </div>
      {state === "success" ? (
        <div className="rounded-2xl bg-white px-4 py-3 text-sm text-black">
          Payment confirmed for sample booking BK-2040.{" "}
          <Link href="/tickets" className="underline">
            Open tickets
          </Link>
        </div>
      ) : null}
      {state === "failed" ? (
        <div className="rounded-2xl border border-white/20 px-4 py-3 text-sm">
          Payment failed.{" "}
          <Link href={`/events/${eventSlug}`} className="underline">
            Try again
          </Link>
        </div>
      ) : null}
      {state === "idle" ? (
        <p className="text-sm text-white/60">Online payment is simulated. No gateway is used.</p>
      ) : null}
    </div>
  );
}

export function PosSaleForm() {
  const open = events.filter((event) => !event.soldOut);
  const [eventSlug, setEventSlug] = useState(open[0]?.slug ?? "");
  const event = open.find((item) => item.slug === eventSlug) ?? open[0];
  const [ticketId, setTicketId] = useState(event?.tickets[0]?.id ?? "");
  const ticket = event?.tickets.find((item) => item.id === ticketId) ?? event?.tickets[0];
  const [quantity, setQuantity] = useState(1);
  const [sold, setSold] = useState(false);

  if (!event || !ticket) {
    return null;
  }

  const total = ticket.priceEtb * quantity;

  return (
    <form
      className="space-y-4"
      onSubmit={(formEvent) => {
        formEvent.preventDefault();
        setSold(true);
      }}
    >
      <label className="block text-sm">
        <span className="text-white/70">Event</span>
        <select
          className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-black px-3"
          value={event.slug}
          onChange={(change) => {
            const next = open.find((item) => item.slug === change.target.value);
            setEventSlug(change.target.value);
            setTicketId(next?.tickets[0]?.id ?? "");
            setQuantity(1);
            setSold(false);
          }}
        >
          {open.map((item) => (
            <option key={item.slug} value={item.slug}>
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
          {event.tickets.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {formatEtb(item.priceEtb)}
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
      <Submit label={`Take cash — ${formatEtb(total)}`} />
      {sold ? (
        <p className="text-sm text-white/70">
          Sample cash sale of {quantity} × {ticket.name}.{" "}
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

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const value = code.trim().toUpperCase();
        if (value === "DEMO-VALID") {
          setResult("valid");
        } else if (value === "DEMO-USED") {
          setResult("used");
        } else {
          setResult("unknown");
        }
      }}
    >
      <Field
        label="QR code or reference"
        name="code"
        value={code}
        onChange={setCode}
        placeholder="DEMO-VALID"
      />
      <Submit label="Check in" />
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

export function PayoutTable({ initial = adminPayouts }: { initial?: PayoutRow[] }) {
  const [rows, setRows] = useState(initial);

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
              <td className="py-3">{row.organizer}</td>
              <td>{money(row.amountEtb)}</td>
              <td>{row.requestedAt}</td>
              <td>
                <StatusPill
                  label={row.status}
                  tone={
                    row.status === "Approved"
                      ? "good"
                      : row.status === "Rejected"
                        ? "bad"
                        : "warn"
                  }
                />
              </td>
              <td className="py-3 text-right">
                {row.status === "Pending" ? (
                  <span className="inline-flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-white px-3 py-1 text-xs text-black"
                      onClick={() =>
                        setRows((current) =>
                          current.map((item) =>
                            item.id === row.id ? { ...item, status: "Approved" } : item
                          )
                        )
                      }
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-white/20 px-3 py-1 text-xs"
                      onClick={() =>
                        setRows((current) =>
                          current.map((item) =>
                            item.id === row.id ? { ...item, status: "Rejected" } : item
                          )
                        )
                      }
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

export function OrganizerApprovalTable({
  initial = pendingOrganizers,
}: {
  initial?: OrganizerRequest[];
}) {
  const [rows, setRows] = useState(initial);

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
                <div className="text-xs text-white/50">{row.phone}</div>
              </td>
              <td>{row.email}</td>
              <td>{row.submittedAt}</td>
              <td>
                <StatusPill
                  label={row.status}
                  tone={
                    row.status === "Approved"
                      ? "good"
                      : row.status === "Rejected"
                        ? "bad"
                        : "warn"
                  }
                />
              </td>
              <td className="py-3 text-right">
                {row.status === "Pending" ? (
                  <span className="inline-flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-white px-3 py-1 text-xs text-black"
                      onClick={() =>
                        setRows((current) =>
                          current.map((item) =>
                            item.id === row.id ? { ...item, status: "Approved" } : item
                          )
                        )
                      }
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-white/20 px-3 py-1 text-xs"
                      onClick={() =>
                        setRows((current) =>
                          current.map((item) =>
                            item.id === row.id ? { ...item, status: "Rejected" } : item
                          )
                        )
                      }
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
  const [bps, setBps] = useState(platformFeeBps);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
    >
      <Field
        label="Platform fee (basis points)"
        name="fee"
        type="number"
        value={String(bps)}
        onChange={(value) => {
          setBps(Math.max(0, Number(value) || 0));
          setSaved(false);
        }}
      />
      <p className="text-sm text-white/60">
        {formatBps(bps)} of each ticket sale. 250 means 2.50%.
      </p>
      <Submit label="Save fee setting" />
      {saved ? <p className="text-sm text-white/70">Sample fee kept on this page only.</p> : null}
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
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="text-white/70">{label}</span>
      <input
        name={name}
        type={type}
        required
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="mt-2 h-10 w-full rounded-2xl border border-white/15 bg-white/5 px-3 outline-none"
      />
    </label>
  );
}

function Submit({ label }: { label: string }) {
  return (
    <button
      type="submit"
      className="inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-black"
    >
      {label}
    </button>
  );
}
