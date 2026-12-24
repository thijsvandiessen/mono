import { expect, test } from "./fixtures.ts";

test.describe("generated poster", () => {
  test("serves an image for a concert without a poster", async ({ request }) => {
    const response = await request.get("/concerten/voorjaarsconcert/poster");

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
    expect((await response.body()).byteLength).toBeGreaterThan(20_000);
  });

  test("has no image for an unknown concert", async ({ request }) => {
    const response = await request.get("/concerten/bestaat-niet/poster");
    expect(response.status()).toBe(404);
  });

  test("shows the poster and describes it to search engines", async ({ page }) => {
    await page.goto("/concerten/voorjaarsconcert");

    await expect(page.getByRole("img", { name: "Poster van Voorjaarsconcert" })).toBeVisible();
    const data = await page.locator('script[type="application/ld+json"]').textContent();
    expect(data).toMatch(/"image":\["https?:\/\/[^"]+\/concerten\/voorjaarsconcert\/poster"\]/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https?:\/\/.+\/concerten\/voorjaarsconcert\/poster$/,
    );
  });
});
