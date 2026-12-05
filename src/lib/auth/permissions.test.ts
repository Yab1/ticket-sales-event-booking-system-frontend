import { describe, expect, it } from "vitest";

import { hasPermission } from "@/lib/auth/permissions";

describe("hasPermission", () => {
  it("lets an attendee open the dashboard and blocks admin", () => {
    expect(hasPermission(["attendee"], "dashboard:view")).toBe(true);
    expect(hasPermission(["attendee"], "admin:view")).toBe(false);
  });

  it("lets an admin open both", () => {
    expect(hasPermission(["admin"], "dashboard:view")).toBe(true);
    expect(hasPermission(["admin"], "admin:view")).toBe(true);
  });

  it("keeps POS and scanner desks on staff roles only", () => {
    expect(hasPermission(["administrator"], "pos:view")).toBe(false);
    expect(hasPermission(["pos"], "pos:view")).toBe(true);
    expect(hasPermission(["scanner"], "scanner:view")).toBe(true);
  });

  it("keeps attendee bookings off POS and scanner", () => {
    expect(hasPermission(["attendee"], "bookings:view")).toBe(true);
    expect(hasPermission(["organizer"], "bookings:view")).toBe(true);
    expect(hasPermission(["pos"], "bookings:view")).toBe(false);
    expect(hasPermission(["scanner"], "bookings:view")).toBe(false);
    expect(hasPermission(["pos"], "tickets:view")).toBe(true);
    expect(hasPermission(["scanner"], "tickets:view")).toBe(false);
  });

  it("denies a missing role list", () => {
    expect(hasPermission(undefined, "dashboard:view")).toBe(false);
  });
});
