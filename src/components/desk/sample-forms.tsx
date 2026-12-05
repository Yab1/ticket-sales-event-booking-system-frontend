"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { DeskTable, StatusPill } from "@/components/desk/desk-ui";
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
import {
  type ApiEvent,
  type ApiTicketType,
  formatDateTime,
  formatEtb,
  organizerEventPath,
  remainingTickets,
} from "@/lib/catalog";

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
          const created = await api<{ id: string; reference_id: string }>(
            endpoints.ticketing.eventCreate,
            {
              method: "POST",
              body: {
                title: String(form.get("title") ?? ""),
                description: String(form.get("description") ?? ""),
                category: String(form.get("category") ?? "concert"),
                venue: String(form.get("venue") ?? ""),
                starts_at: toDateTime(
                  String(form.get("start") ?? ""),
                  String(form.get("start_time") ?? "19:00")
                ),
                ends_at: toDateTime(
                  String(form.get("end") ?? ""),
                  String(form.get("end_time") ?? "22:00")
                ),
              },
            }
          );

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
          setCreatedId(created.reference_id);
          await queryClient.invalidateQueries({ queryKey: ["events"] });
          toast.success("Event draft created");
          router.push(organizerEventPath(created));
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
          Draft saved as <span className="text-amber-300">{createdId}</span>.
        </p>
      ) : null}
    </form>
  );
}

export function EditEventForm({ event }: { event: ApiEvent }) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const locked = event.status === "cancelled";

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={async (formEvent) => {
        formEvent.preventDefault();
        if (locked) {
          return;
        }
        const form = new FormData(formEvent.currentTarget);
        setLoading(true);
        try {
          await api(endpoints.ticketing.eventUpdate(event.id), {
            method: "PATCH",
            body: {
              title: String(form.get("title") ?? ""),
              description: String(form.get("description") ?? ""),
              category: String(form.get("category") ?? "concert"),
              venue: String(form.get("venue") ?? ""),
              starts_at: toDateTime(
                String(form.get("start") ?? ""),
                String(form.get("start_time") ?? "19:00")
              ),
              ends_at: toDateTime(
                String(form.get("end") ?? ""),
                String(form.get("end_time") ?? "22:00")
              ),
            },
          });
          await queryClient.invalidateQueries({ queryKey: ["events"] });
          await queryClient.invalidateQueries({ queryKey: ["event", event.reference_id] });
          await queryClient.invalidateQueries({ queryKey: ["event", event.id] });
          toast.success("Event updated");
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Update failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="sm:col-span-2">
        <Field
          label="Event name"
          name="title"
          defaultValue={event.title}
          disabled={locked}
        />
      </div>
      <label className="block text-sm">
        <span className="text-white/55">Category</span>
        <select
          name="category"
          disabled={locked}
          defaultValue={event.category}
          className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3 disabled:opacity-50"
        >
          {organizerCategories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <Field label="Venue" name="venue" defaultValue={event.venue} disabled={locked} />
      <Field
        label="Start date"
        name="start"
        type="date"
        defaultValue={toDateInput(event.starts_at)}
        disabled={locked}
      />
      <Field
        label="Start time"
        name="start_time"
        type="time"
        defaultValue={toTimeInput(event.starts_at)}
        disabled={locked}
      />
      <Field
        label="End date"
        name="end"
        type="date"
        defaultValue={toDateInput(event.ends_at)}
        disabled={locked}
      />
      <Field
        label="End time"
        name="end_time"
        type="time"
        defaultValue={toTimeInput(event.ends_at)}
        disabled={locked}
      />
      <label className="block text-sm sm:col-span-2">
        <span className="text-white/55">Description</span>
        <textarea
          name="description"
          rows={5}
          disabled={locked}
          defaultValue={event.description}
          className="mt-2 w-full rounded-2xl border border-white/15 bg-black px-3 py-3 outline-none transition focus:border-amber-300/50 disabled:opacity-50"
        />
      </label>
      {!locked ? (
        <div className="sm:col-span-2">
          <Submit label={loading ? "Saving..." : "Save changes"} disabled={loading} />
        </div>
      ) : (
        <p className="text-sm text-white/55 sm:col-span-2">
          Cancelled events cannot be edited.
        </p>
      )}
    </form>
  );
}

export function TicketTypesEditor({
  event,
  tickets,
}: {
  event: ApiEvent;
  tickets: ApiTicketType[];
}) {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | "new" | null>(
    tickets[0]?.id ?? (event.status === "cancelled" ? null : "new")
  );
  const [saving, setSaving] = useState(false);
  const locked = event.status === "cancelled";
  const selected = tickets.find((ticket) => ticket.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId === "new") {
      return;
    }
    if (selectedId && tickets.some((ticket) => ticket.id === selectedId)) {
      return;
    }
    setSelectedId(tickets[0]?.id ?? (locked ? null : "new"));
  }, [locked, selectedId, tickets]);

  async function refreshTickets() {
    await queryClient.invalidateQueries({ queryKey: ["ticket-types", event.id] });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-2">
        {tickets.length === 0 ? (
          <p className="rounded-[1.1rem] border border-dashed border-white/15 px-4 py-8 text-center text-sm text-white/55">
            No ticket types yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {tickets.map((ticket) => {
              const active = selectedId === ticket.id;
              return (
                <li key={ticket.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(ticket.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[1.1rem] border px-4 py-3 text-left transition ${
                      active
                        ? "border-amber-300/50 bg-amber-300/10"
                        : "border-white/10 bg-black/20 hover:border-white/25"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{ticket.name}</p>
                      <p className="mt-1 text-xs text-white/45">
                        {remainingTickets(ticket)} left · {ticket.quantity_sold} sold
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-amber-300">
                      {formatEtb(ticket.price)}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {!locked ? (
          <button
            type="button"
            onClick={() => setSelectedId("new")}
            className={`flex h-11 w-full items-center justify-center rounded-full border text-sm font-semibold leading-none transition ${
              selectedId === "new"
                ? "border-amber-300 bg-amber-300 text-black"
                : "border-white/15 text-white/80 hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
            }`}
          >
            Add ticket type
          </button>
        ) : null}
      </div>

      <div className="rounded-[1.25rem] border border-white/10 bg-black/20 p-4">
        {selectedId === "new" && !locked ? (
          <form
            key="new-ticket"
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={async (formEvent) => {
              formEvent.preventDefault();
              const form = new FormData(formEvent.currentTarget);
              setSaving(true);
              try {
                const created = await api<{ id: string }>(endpoints.ticketing.ticketTypeCreate, {
                  method: "POST",
                  body: {
                    event_id: event.id,
                    name: String(form.get("name") ?? ""),
                    price: String(form.get("price") ?? ""),
                    total_quantity: Number(form.get("quantity") ?? 0),
                    max_per_purchase: Number(form.get("max") ?? 1),
                    sale_starts_at: toDateTime(
                      String(form.get("sale_start") ?? ""),
                      String(form.get("sale_start_time") ?? "08:00")
                    ),
                    sale_ends_at: toDateTime(
                      String(form.get("sale_end") ?? ""),
                      String(form.get("sale_end_time") ?? "18:00")
                    ),
                  },
                });
                await refreshTickets();
                setSelectedId(created.id);
                toast.success("Ticket type added");
              } catch (error) {
                toast.error(
                  error instanceof ApiError ? error.message : "Could not add ticket type"
                );
              } finally {
                setSaving(false);
              }
            }}
          >
            <p className="text-sm font-medium sm:col-span-2">New ticket type</p>
            <Field label="Name" name="name" placeholder="VIP" />
            <Field label="Price (ETB)" name="price" type="number" placeholder="1500" />
            <Field label="Total quantity" name="quantity" type="number" placeholder="50" />
            <Field label="Max per purchase" name="max" type="number" defaultValue="4" />
            <Field
              label="Sale start date"
              name="sale_start"
              type="date"
              defaultValue={toDateInput(event.starts_at)}
            />
            <Field
              label="Sale start time"
              name="sale_start_time"
              type="time"
              defaultValue="08:00"
            />
            <Field
              label="Sale end date"
              name="sale_end"
              type="date"
              defaultValue={toDateInput(event.ends_at)}
            />
            <Field
              label="Sale end time"
              name="sale_end_time"
              type="time"
              defaultValue="18:00"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold leading-none text-black transition hover:bg-white disabled:opacity-40"
              >
                {saving ? "Adding..." : "Create ticket type"}
              </button>
            </div>
          </form>
        ) : selected ? (
          <form
            key={selected.id}
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={async (formEvent) => {
              formEvent.preventDefault();
              if (locked) {
                return;
              }
              const form = new FormData(formEvent.currentTarget);
              setSaving(true);
              try {
                await api(endpoints.ticketing.ticketTypeUpdate(selected.id), {
                  method: "PATCH",
                  body: {
                    name: String(form.get("name") ?? ""),
                    price: String(form.get("price") ?? ""),
                    total_quantity: Number(form.get("quantity") ?? 0),
                    max_per_purchase: Number(form.get("max") ?? 1),
                    sale_starts_at: toDateTime(
                      String(form.get("sale_start") ?? ""),
                      String(form.get("sale_start_time") ?? "08:00")
                    ),
                    sale_ends_at: toDateTime(
                      String(form.get("sale_end") ?? ""),
                      String(form.get("sale_end_time") ?? "18:00")
                    ),
                  },
                });
                await refreshTickets();
                toast.success("Ticket type updated");
              } catch (error) {
                toast.error(
                  error instanceof ApiError ? error.message : "Ticket update failed"
                );
              } finally {
                setSaving(false);
              }
            }}
          >
            <div className="flex items-center justify-between gap-3 sm:col-span-2">
              <p className="text-sm font-medium">Edit {selected.name}</p>
              <p className="text-xs text-white/45">
                {remainingTickets(selected)} left · {selected.quantity_sold} sold
              </p>
            </div>
            <Field label="Name" name="name" defaultValue={selected.name} disabled={locked} />
            <Field
              label="Price (ETB)"
              name="price"
              type="number"
              defaultValue={String(Number.parseFloat(selected.price))}
              disabled={locked}
            />
            <Field
              label="Total quantity"
              name="quantity"
              type="number"
              defaultValue={String(selected.total_quantity)}
              disabled={locked}
            />
            <Field
              label="Max per purchase"
              name="max"
              type="number"
              defaultValue={String(selected.max_per_purchase)}
              disabled={locked}
            />
            <Field
              label="Sale start date"
              name="sale_start"
              type="date"
              defaultValue={toDateInput(selected.sale_starts_at)}
              disabled={locked}
            />
            <Field
              label="Sale start time"
              name="sale_start_time"
              type="time"
              defaultValue={toTimeInput(selected.sale_starts_at)}
              disabled={locked}
            />
            <Field
              label="Sale end date"
              name="sale_end"
              type="date"
              defaultValue={toDateInput(selected.sale_ends_at)}
              disabled={locked}
            />
            <Field
              label="Sale end time"
              name="sale_end_time"
              type="time"
              defaultValue={toTimeInput(selected.sale_ends_at)}
              disabled={locked}
            />
            {!locked ? (
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold leading-none text-black transition hover:bg-white disabled:opacity-40"
                >
                  {saving ? "Saving..." : "Save ticket type"}
                </button>
              </div>
            ) : (
              <p className="text-sm text-white/55 sm:col-span-2">
                Cancelled events cannot change ticket types.
              </p>
            )}
          </form>
        ) : (
          <p className="py-10 text-center text-sm text-white/55">
            Select a ticket type to edit.
          </p>
        )}
      </div>
    </div>
  );
}

export function CoverImageForm({
  event,
  coverUrl,
}: {
  event: ApiEvent;
  coverUrl: string | null;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const locked = event.status === "cancelled";

  return (
    <div className="space-y-4">
      <div className="relative h-40 overflow-hidden rounded-[1.25rem] border border-white/10 bg-black/30 md:h-48">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f59e0b33,#111827_70%)]" />
        )}
      </div>
      {locked ? (
        <p className="text-sm text-white/55">Cover cannot be changed on a cancelled event.</p>
      ) : (
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
          onSubmit={async (formEvent) => {
            formEvent.preventDefault();
            const form = new FormData(formEvent.currentTarget);
            const file = form.get("cover_image");
            if (!(file instanceof File) || file.size === 0) {
              toast.error("Choose an image first");
              return;
            }
            const body = new FormData();
            body.append("cover_image", file);
            setLoading(true);
            try {
              await api(endpoints.ticketing.eventUpdate(event.id), {
                method: "PATCH",
                body,
              });
              await queryClient.invalidateQueries({ queryKey: ["event", event.reference_id] });
              await queryClient.invalidateQueries({ queryKey: ["event", event.id] });
              await queryClient.invalidateQueries({ queryKey: ["events"] });
              toast.success("Cover image updated");
              formEvent.currentTarget.reset();
            } catch (error) {
              toast.error(error instanceof ApiError ? error.message : "Cover update failed");
            } finally {
              setLoading(false);
            }
          }}
        >
          <input
            name="cover_image"
            type="file"
            accept="image/*"
            required
            className="block w-full text-sm text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-amber-300 hover:file:text-black"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold text-black transition hover:bg-white disabled:opacity-40"
          >
            {loading ? "Uploading..." : "Upload cover"}
          </button>
        </form>
      )}
    </div>
  );
}

export function ManageEventStatus({
  eventId,
  referenceId,
  status,
}: {
  eventId: string;
  referenceId: string;
  status: string;
}) {
  const [current, setCurrent] = useState(status);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    setCurrent(status);
  }, [status]);

  async function run(action: "published" | "cancelled") {
    setLoading(true);
    try {
      const path =
        action === "published"
          ? endpoints.ticketing.eventPublish(eventId)
          : endpoints.ticketing.eventCancel(eventId);
      const updated = await api<{ status: string }>(path, { method: "POST" });
      setCurrent(updated.status);
      await queryClient.invalidateQueries({ queryKey: ["events"] });
      await queryClient.invalidateQueries({ queryKey: ["event", referenceId] });
      await queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      toast.success(action === "published" ? "Event published" : "Event cancelled");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Status update failed");
    } finally {
      setLoading(false);
    }
  }

  const tone =
    current === "published" ? "good" : current === "cancelled" ? "bad" : "warn";
  const copy =
    current === "draft"
      ? "Still private. Preview it first, then publish when the lineup and tickets are ready."
      : current === "published"
        ? "Live and on sale. You can keep editing details. There is no unpublish; cancel to stop sales."
        : "This night is closed. Start a new draft if you need another show.";

  return (
    <div className="rounded-[1.25rem] border border-white/10 bg-black/25 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">Lifecycle</p>
        <StatusPill label={current} tone={tone} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/65">{copy}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {current === "draft" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => void run("published")}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold leading-none text-black transition hover:bg-white disabled:opacity-40"
          >
            {loading ? "Publishing..." : "Publish event"}
          </button>
        ) : null}
        {current !== "cancelled" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => void run("cancelled")}
            className={`inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold leading-none text-white/80 transition hover:border-rose-300/50 hover:text-rose-100 disabled:opacity-40 ${
              current === "draft" ? "sm:flex-none" : "flex-1"
            }`}
          >
            Cancel event
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function TeamAccountForm() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<"POS" | "Scanner">("POS");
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

          toast.success(`${kind} account created`);
          event.currentTarget.reset();
          await queryClient.invalidateQueries({ queryKey: ["pos-accounts"] });
          await queryClient.invalidateQueries({ queryKey: ["scanner-accounts"] });
        } catch (error) {
          toast.error(error instanceof ApiError ? error.message : "Account creation failed");
        } finally {
          setLoading(false);
        }
      }}
    >
      <div>
        <p className="text-sm text-white/55">Staff role</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["POS", "Scanner"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setKind(option)}
              className={`h-11 rounded-full text-sm font-semibold transition ${
                kind === option
                  ? "bg-amber-300 text-black"
                  : "border border-white/15 text-white/80 hover:border-amber-300/40"
              }`}
            >
              {option === "POS" ? "Point of sale" : "Scanner"}
            </button>
          ))}
        </div>
      </div>
      <Field
        label="Username"
        name="username"
        placeholder={kind === "POS" ? "gate_a" : "door_north"}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder={`${kind.toLowerCase()}@demo.test`}
      />
      <Field label="Phone" name="phone_number" placeholder="251911190013" required={false} />
      <Field label="Temporary password" name="password" type="password" placeholder="••••••••" />
      <label className="block text-sm">
        <span className="text-white/55">Assign to event</span>
        <select
          name="event_id"
          className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3"
          defaultValue=""
        >
          <option value="">Skip for now</option>
          {events.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <Submit
        label={loading ? "Saving..." : `Add ${kind === "POS" ? "POS" : "scanner"} account`}
        disabled={loading}
      />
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

  if (eventsQuery.isLoading) {
    return <p className="text-sm text-white/55">Loading events...</p>;
  }

  if (!resolvedEventId || !ticket) {
    return (
      <p className="text-sm text-white/55">
        No published events with tickets are assigned to this POS account yet.
      </p>
    );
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
        <div className="rounded-[1.25rem] border border-amber-300/30 bg-amber-300/10 px-4 py-3">
          <p className="text-sm font-semibold text-amber-200">Sale recorded</p>
          <p className="mt-1 text-sm text-white/60">
            {quantity} × {ticket.name} · {formatEtb(total)}.{" "}
            <Link href="/pos/sales" className="text-amber-300 hover:underline">
              View sales
            </Link>
          </p>
        </div>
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
        <div className="rounded-[1.25rem] border border-amber-300/30 bg-amber-300/10 px-4 py-3">
          <p className="text-sm font-semibold text-amber-200">Ticket accepted</p>
          <p className="mt-1 text-sm text-white/60">Guest is checked in.</p>
        </div>
      ) : null}
      {result === "used" ? (
        <div className="rounded-[1.25rem] border border-rose-300/30 bg-rose-300/10 px-4 py-3">
          <p className="text-sm font-semibold text-rose-100">Already used</p>
          <p className="mt-1 text-sm text-white/60">This pass was checked in earlier.</p>
        </div>
      ) : null}
      {result === "unknown" ? (
        <div className="rounded-[1.25rem] border border-white/15 px-4 py-3 text-sm text-white/60">
          Could not validate that code. Try again with the QR token or ticket reference.
        </div>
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
    <DeskTable
      empty="No payout requests yet."
      headers={["Reference", "Amount", "Requested", "Status", ""]}
      rows={rows.map((row) => [
        <div key={`${row.id}-ref`}>
          <p className="font-medium text-amber-300/90">{row.reference_id}</p>
          <p className="text-xs text-white/45">
            {row.organizer_name}
            {row.organizer_reference_id ? ` · ${row.organizer_reference_id}` : ""}
          </p>
        </div>,
        <span key={`${row.id}-amount`} className="font-semibold text-amber-300">
          {formatEtb(row.amount)}
        </span>,
        formatDateTime(row.created_at),
        <StatusPill
          key={`${row.id}-status`}
          label={row.status}
          tone={
            row.status === "approved" ? "good" : row.status === "rejected" ? "bad" : "warn"
          }
        />,
        row.status === "pending" ? (
          <span key={`${row.id}-actions`} className="inline-flex gap-2">
            <button
              type="button"
              className="rounded-full bg-amber-300 px-3 py-1.5 text-xs font-semibold text-black"
              onClick={async () => {
                try {
                  const updated = await api<PayoutRequest>(
                    endpoints.ticketing.payoutApprove(row.id),
                    { method: "POST", body: { admin_note: "" } }
                  );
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
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs"
              onClick={async () => {
                try {
                  const updated = await api<PayoutRequest>(
                    endpoints.ticketing.payoutReject(row.id),
                    { method: "POST", body: { admin_note: "" } }
                  );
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
        ) : (
          <span key={`${row.id}-none`} />
        ),
      ])}
    />
  );
}

export function OrganizerApprovalTable({ initial = [] }: { initial?: OrganizerProfile[] }) {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    setRows(initial);
  }, [initial]);

  return (
    <DeskTable
      empty="No pending hosts."
      headers={["Organizer", "Submitted", "Status", ""]}
      rows={rows.map((row) => [
        <div key={`${row.id}-org`}>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-amber-300/80">{row.reference_id}</p>
        </div>,
        formatDateTime(row.created_at),
        <StatusPill
          key={`${row.id}-status`}
          label={row.status}
          tone={
            row.status === "approved" ? "good" : row.status === "rejected" ? "bad" : "warn"
          }
        />,
        row.status === "pending" ? (
          <span key={`${row.id}-actions`} className="inline-flex gap-2">
            <button
              type="button"
              className="rounded-full bg-amber-300 px-3 py-1.5 text-xs font-semibold text-black"
              onClick={async () => {
                try {
                  const updated = await api<OrganizerProfile>(
                    endpoints.ticketing.organizerApprove(row.id),
                    { method: "POST" }
                  );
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
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs"
              onClick={async () => {
                try {
                  const updated = await api<OrganizerProfile>(
                    endpoints.ticketing.organizerReject(row.id),
                    {
                      method: "POST",
                      body: { rejection_note: "Rejected from admin desk." },
                    }
                  );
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
        ) : (
          <span key={`${row.id}-none`} />
        ),
      ])}
    />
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
  defaultValue,
  onChange,
  required = true,
  disabled = false,
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-white/55">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="mt-2 h-11 w-full rounded-2xl border border-white/15 bg-black px-3 outline-none transition focus:border-amber-300/50 disabled:opacity-50"
      />
    </label>
  );
}

function Submit({ label, disabled = false }: { label: string; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex h-12 w-full items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold text-black transition hover:bg-white disabled:opacity-40"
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

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function toDateInput(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function toTimeInput(iso: string) {
  const date = new Date(iso);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
