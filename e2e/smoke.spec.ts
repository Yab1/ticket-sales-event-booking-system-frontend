import { expect, test } from "@playwright/test";

test("public catalog and login screen render", async ({ page }) => {
  await page.goto("/events");
  await expect(
    page.getByRole("heading", { name: /events/i }).first()
  ).toBeVisible();

  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});
