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
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">{title}</h1>
        {description ? <p className="mt-3 max-w-xl text-white/70">{description}</p> : null}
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
        "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium",
        tone === "solid"
          ? "bg-white text-black"
          : "border border-white/20 text-white hover:bg-white hover:text-black"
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
        <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-4">
          <dt className="text-xs tracking-[0.16em] text-white/50 uppercase">{item.label}</dt>
          <dd className="mt-2 text-2xl font-medium">{item.value}</dd>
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
    <section className="rounded-3xl border border-white/10 bg-white/5 p-5">
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium">{title}</h2>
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
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/50">
          <tr>
            {headers.map((header) => (
              <th key={header} className="py-2 pr-4 font-normal">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-white/10">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="py-3 pr-4 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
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
        "inline-flex rounded-full px-2.5 py-1 text-xs",
        tone === "good" && "bg-white text-black",
        tone === "warn" && "border border-amber-300/40 text-amber-100",
        tone === "bad" && "border border-rose-300/40 text-rose-100",
        tone === "neutral" && "border border-white/20 text-white/80"
      )}
    >
      {label}
    </span>
  );
}
