import { expect, test } from "@playwright/test";

test("homepage introduces the site", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("I'm Thijs van Diessen, a creative software engineer");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1, name: /Thijs van Diessen/ })).toBeVisible();
  await expect(page.getByRole("img", { name: "logo" })).toBeVisible();
});
