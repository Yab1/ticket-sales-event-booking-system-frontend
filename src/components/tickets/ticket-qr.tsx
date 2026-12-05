"use client";

import { useEffect, useState } from "react";

import QRCode from "qrcode";

import { checkInPath } from "@/lib/api/ticketing";

export function TicketQr({
  value,
  label = "Scan for entry",
}: {
  value: string;
  label?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const payload =
      typeof window === "undefined"
        ? value
        : `${window.location.origin}${checkInPath(value)}`;

    void QRCode.toDataURL(payload, {
      margin: 1,
      width: 220,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    }).then((url) => {
      if (!cancelled) {
        setSrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div className="rounded-[1.25rem] bg-white p-5 text-black">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Ticket QR code" className="mx-auto h-44 w-44" />
      ) : (
        <div className="mx-auto h-44 w-44 animate-pulse rounded-lg bg-black/10" />
      )}
      <p className="mt-4 text-center text-[10px] font-bold tracking-[0.22em] text-black/55 uppercase">
        {label}
      </p>
      <p className="mt-2 text-center font-mono text-xs tracking-wide break-all text-black/80">
        {value}
      </p>
    </div>
  );
}
