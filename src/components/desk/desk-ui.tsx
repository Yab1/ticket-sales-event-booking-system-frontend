import Link from "next/link";

import { cn } from "@/lib/utils";

export function DeskHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-medium tracking-[0.2em] text-amber-300/80 uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-xl text-sm text-white/60 md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function DeskLink({
  href,
  children,
  tone = "ghost",
}: {
  href: string;
  children: React.ReactNode;
  tone?: "solid" | "ghost";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold transition",
        tone === "solid"
          ? "bg-amber-300 text-black hover:bg-white"
          : "border border-white/15 text-white hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
      )}
    >
      {children}
    </Link>
  );
}

export function StatGrid({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[1.25rem] border border-white/10 bg-[#1A1D24] px-4 py-4"
        >
          <dt className="text-[11px] tracking-[0.16em] text-white/45 uppercase">
            {item.label}
          </dt>
          <dd className="mt-2 text-2xl font-bold text-amber-300">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function DeskPanel({
  title,
  children,
  action,
}: {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-[#1A1D24] p-5 md:p-6">
      {title ? (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function DeskTable({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: React.ReactNode[][];
  empty?: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-[1.25rem] border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/55">
        {empty ?? "Nothing here yet."}
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-black/30">
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-4 py-3 text-[11px] font-medium tracking-[0.14em] text-white/45 uppercase"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={index}
                className="border-b border-white/10 transition last:border-b-0 hover:bg-white/5"
              >
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3.5 align-middle">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "good" | "warn" | "bad" | "neutral";
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        tone === "good" && "bg-amber-300 text-black",
        tone === "warn" && "border border-amber-300/40 text-amber-100",
        tone === "bad" && "border border-rose-300/40 text-rose-100",
        tone === "neutral" && "border border-white/20 text-white/80"
      )}
    >
      {label}
    </span>
  );
}
