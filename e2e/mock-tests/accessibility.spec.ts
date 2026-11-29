import { findA11yViolations } from "../support/axe.ts";
import { expect, test } from "./fixtures.ts";

const pages = [
  { name: "homepage", path: "/" },
  { name: "concerts", path: "/concerten" },
  { name: "concert archive", path: "/concert-archief" },
  { name: "concert detail", path: "/concerten/voorjaarsconcert" },
  { name: "contact", path: "/contact" },
  { name: "not found", path: "/deze-pagina-bestaat-niet" },
];

for (const { name, path } of pages) {
  test(`${name} has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(path);
    expect(await findA11yViolations(page)).toEqual([]);
  });
}

test("open mobile menu has no WCAG 2.2 AA violations", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("button", { name: "Sluit menu" })).toBeVisible();
  expect(await findA11yViolations(page)).toEqual([]);
});
