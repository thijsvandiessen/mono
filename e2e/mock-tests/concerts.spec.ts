import { expect, test } from "./fixtures.ts";

test.describe("concerts", () => {
  test("lists only upcoming concerts", async ({ page }) => {
    await page.goto("/concerten");

    await expect(page).toHaveTitle("Concerten | Lundi Bleu - Strijkorkest");
    await expect(page.getByRole("link", { name: "Voorjaarsconcert", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Winterconcert" })).toHaveCount(0);
  });

  test("lists a concert whose date is still to follow after the dated ones", async ({ page }) => {
    await page.goto("/concerten");

    const titles = page.getByRole("heading", { level: 3 }).getByRole("link");
    await expect(titles).toHaveText(["Voorjaarsconcert", "Najaarsconcert"]);
    await expect(page.getByText("Datum volgt")).toBeVisible();
  });

  test("links every upcoming concert to its page", async ({ page }) => {
    await page.goto("/concerten");

    await page.getByRole("link", { name: "Bekijk concert: Voorjaarsconcert" }).click();

    await expect(page).toHaveURL(/\/concerten\/voorjaarsconcert$/);
  });

  test("lists past concerts in the archive", async ({ page }) => {
    await page.goto("/concerten");

    await page.getByRole("link", { name: "Bekijk eerder gespeelde concerten" }).click();

    await expect(page).toHaveURL(/\/concert-archief$/);
    await expect(page).toHaveTitle("Concertarchief | Lundi Bleu - Strijkorkest");
    await expect(page.getByRole("link", { name: "Winterconcert" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Voorjaarsconcert" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Najaarsconcert" })).toHaveCount(0);
    await expect(page.getByText("Concert voorbij")).toBeVisible();
  });

  test("keeps a concert whose date never came in the archive", async ({ page }) => {
    await page.goto("/concert-archief");

    await expect(page.getByRole("link", { name: "Paasconcert" })).toBeVisible();
    await expect(page.getByText("Datum volgt")).toHaveCount(0);
  });

  test("opens a concert detail page", async ({ page }) => {
    await page.goto("/concerten");

    await page.getByRole("link", { name: "Voorjaarsconcert", exact: true }).click();

    await expect(page).toHaveURL(/\/concerten\/voorjaarsconcert$/);
    await expect(page).toHaveTitle("Voorjaarsconcert | Lundi Bleu - Strijkorkest");
    await expect(page.getByRole("heading", { level: 1, name: "Voorjaarsconcert" })).toBeVisible();
    await expect(page.getByText("Werken van Mozart en Grieg.")).toBeVisible();
  });

  test("shows that the date is still to follow on a planned concert", async ({ page }) => {
    await page.goto("/concerten/najaarsconcert");

    await expect(page.getByRole("heading", { level: 1, name: "Najaarsconcert" })).toBeVisible();
    await expect(page.getByText("Datum volgt")).toBeVisible();
  });

  test("leaves the missing date out on a cancelled concert", async ({ page }) => {
    await page.goto("/concerten/paasconcert");

    await expect(page.getByRole("heading", { level: 1, name: "Paasconcert" })).toBeVisible();
    await expect(page.getByText("Werken van Bach.")).toBeVisible();
    await expect(page.getByText("Datum volgt")).toHaveCount(0);
  });

  test("shows the not found page for an unknown concert", async ({ page }) => {
    await page.goto("/concerten/bestaat-niet");

    await expect(page.getByRole("heading", { name: "Niet gevonden" })).toBeVisible();
  });
});
