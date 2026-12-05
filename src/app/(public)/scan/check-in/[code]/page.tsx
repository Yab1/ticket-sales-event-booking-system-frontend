"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { DeskHeader, DeskLink, DeskPanel } from "@/components/desk/desk-ui";
import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";

type CheckState = "checking" | "valid" | "used" | "error";

export default function ScanCheckInPage() {
  const params = useParams<{ code: string }>();
  const queryClient = useQueryClient();
  const code = decodeURIComponent(String(params.code ?? "")).trim();
  const [state, setState] = useState<CheckState>("checking");
  const [message, setMessage] = useState("Checking ticket...");
  const started = useRef(false);

  useEffect(() => {
    if (!code || started.current) {
      return;
    }
    started.current = true;

    void (async () => {
      try {
        await api(endpoints.ticketing.ticketValidate, {
          method: "POST",
          body: { code },
        });
        setState("valid");
        setMessage("Guest is checked in.");
        await queryClient.invalidateQueries({ queryKey: ["check-ins"] });
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          setState("used");
          setMessage("This pass was already checked in.");
          return;
        }
        setState("error");
        setMessage(
          error instanceof ApiError
            ? error.message
            : "Could not check in this ticket."
        );
      }
    })();
  }, [code, queryClient]);

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <DeskHeader
        eyebrow="Scanner"
        title="Door check-in"
        description="Opened from the ticket QR. Confirm the result, then scan the next guest."
        actions={<DeskLink href="/scan">Manual entry</DeskLink>}
      />

      <div className="mt-10">
        <DeskPanel>
          {!code ? (
            <p className="text-sm text-white/60">Missing ticket code.</p>
          ) : (
            <div className="space-y-5">
              {state === "checking" ? (
                <div className="rounded-[1.25rem] border border-white/15 px-4 py-8 text-center">
                  <p className="text-lg font-semibold">Checking ticket...</p>
                  <p className="mt-2 font-mono text-xs break-all text-white/45">
                    {code}
                  </p>
                </div>
              ) : null}

              {state === "valid" ? (
                <div className="rounded-[1.25rem] border border-amber-300/30 bg-amber-300/10 px-4 py-8 text-center">
                  <p className="text-2xl font-bold text-amber-200">Accepted</p>
                  <p className="mt-2 text-sm text-white/60">{message}</p>
                </div>
              ) : null}

              {state === "used" ? (
                <div className="rounded-[1.25rem] border border-rose-300/30 bg-rose-300/10 px-4 py-8 text-center">
                  <p className="text-2xl font-bold text-rose-100">
                    Already used
                  </p>
                  <p className="mt-2 text-sm text-white/60">{message}</p>
                </div>
              ) : null}

              {state === "error" ? (
                <div className="rounded-[1.25rem] border border-white/15 px-4 py-8 text-center">
                  <p className="text-2xl font-bold">Not checked in</p>
                  <p className="mt-2 text-sm text-white/60">{message}</p>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/scan"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-semibold text-black transition hover:bg-white"
                >
                  Next guest
                </Link>
                <Link
                  href="/scan/attendance"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold transition hover:border-amber-300/50 hover:bg-amber-300 hover:text-black"
                >
                  Attendance
                </Link>
              </div>
            </div>
          )}
        </DeskPanel>
      </div>
    </main>
  );
}
