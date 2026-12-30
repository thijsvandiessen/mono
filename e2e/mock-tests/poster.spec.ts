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

  test("shows the posters on the overview pages", async ({ page }) => {
    await page.goto("/concerten");
    await expect(page.getByRole("img", { name: "Poster van Voorjaarsconcert" })).toBeVisible();

    await page.goto("/concert-archief");
    await expect(page.getByRole("img", { name: "Poster van Winterconcert" })).toBeVisible();
  });

  test("does not send the posters through the image optimizer", async ({ page }) => {
    // It accepts them here, but on Vercel it refuses images that a route draws.
    const posters = [
      { url: "/concerten", title: "Voorjaarsconcert", slug: "voorjaarsconcert" },
      { url: "/concert-archief", title: "Winterconcert", slug: "winterconcert" },
      { url: "/concerten/voorjaarsconcert", title: "Voorjaarsconcert", slug: "voorjaarsconcert" },
    ];
    for (const { url, title, slug } of posters) {
      await page.goto(url);
      const poster = page.getByRole("img", { name: `Poster van ${title}` });
      await expect(poster).toHaveAttribute(
        "src",
        new RegExp(`^(http://[^/]+)?/concerten/${slug}/poster$`),
      );
      await expect(poster).not.toHaveAttribute("srcset");
    }
  });

  test("centres the poster of a concert without dates above its text", async ({ page }) => {
    await page.goto("/concerten/paasconcert");

    const poster = await page.getByRole("img", { name: "Poster van Paasconcert" }).boundingBox();
    const text = await page.getByText("Werken van Bach.").boundingBox();
    const width = page.viewportSize()?.width ?? 0;
    if (!poster || !text) throw new Error("The poster and the text should be visible");

    expect(Math.abs(poster.x + poster.width / 2 - width / 2)).toBeLessThan(2);
    expect(text.y).toBeGreaterThan(poster.y + poster.height);
  });

  test("fits the poster on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/concerten/voorjaarsconcert");

    const image = page.getByRole("img", { name: "Poster van Voorjaarsconcert" });
    await expect(image).toBeVisible();
    expect((await image.boundingBox())?.width).toBeLessThanOrEqual(390);
  });

  test("switches the sound of the strings on and off", async ({ page }) => {
    await page.goto("/concerten/voorjaarsconcert");

    const sound = page.getByRole("button", { name: "Geluid van de snaren" });
    await expect(sound).toHaveAttribute("aria-pressed", "false");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-pressed", "true");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-pressed", "false");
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
