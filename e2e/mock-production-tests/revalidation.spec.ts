import { setTimeout } from "node:timers/promises";

import { type APIRequestContext, expect, test } from "@playwright/test";

const revalidate = async (request: APIRequestContext, secret: string) => {
  const response = await request.post("/api/revalidate", {
    headers: { Authorization: `Bearer ${secret}` },
  });
  expect(response.status()).toBe(200);
};

/* Leaves the server time to warm the pages, without visiting them. */
const waitForWarmUp = () => setTimeout(3000);

test("shows a new concert to the first visitor after revalidation", async ({ request }, {
  config,
}) => {
  const { mockUrl, revalidateSecret } = config.metadata;
  const id = Date.now();
  const title = `Nieuw concert ${id}`;

  /*
   * Let the running server render the page once before the content changes.
   * Anything it keeps in memory is filled now, and must not end up in the
   * page that is rendered after the concert is published.
   */
  await revalidate(request, revalidateSecret);
  await waitForWarmUp();

  const published = await request.post(`${mockUrl}publish-concert`, {
    data: { title, slug: `nieuw-concert-${id}` },
  });
  expect(published.ok()).toBe(true);
  expect(await (await request.get("/concerten")).text()).not.toContain(title);

  await revalidate(request, revalidateSecret);
  await waitForWarmUp();

  // A single visit: it must get the new page, and from the cache.
  const firstVisit = await request.get("/concerten");
  expect((await firstVisit.text()).includes(title)).toBe(true);
  expect(firstVisit.headers()["x-nextjs-cache"]).toBe("HIT");
  // The page must also keep refreshing on its own, without the endpoint.
  expect(firstVisit.headers()["cache-control"]).toContain("s-maxage=172800");
});

for (const path of ["/concerten/voorjaarsconcert", "/contact"]) {
  test(`serves ${path} from the cache after the first visit`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(200);

    const secondVisit = await request.get(path);
    expect(secondVisit.status()).toBe(200);
    expect(secondVisit.headers()["x-nextjs-cache"]).toBe("HIT");
    expect(secondVisit.headers()["cache-control"]).toContain("s-maxage=172800");
  });
}

test("answers an unknown concert or page with a 404", async ({ request }) => {
  expect((await request.get("/concerten/bestaat-niet")).status()).toBe(404);
  expect((await request.get("/bestaat-niet")).status()).toBe(404);
});

test("refreshes every page at night, before anyone visits it", async ({ request }, { config }) => {
  const { mockUrl, revalidateSecret } = config.metadata;
  const id = Date.now();
  const title = `Nachtconcert ${id}`;
  const slug = `nachtconcert-${id}`;
  await request.post(`${mockUrl}publish-concert`, { data: { title, slug } });

  const nightly = () =>
    request.get("/api/nightly-refresh", {
      headers: { Authorization: `Bearer ${revalidateSecret}` },
    });
  expect((await nightly()).status()).toBe(200);
  await waitForWarmUp();

  const agenda = await request.get("/concerten");
  expect((await agenda.text()).includes(title)).toBe(true);
  expect(agenda.headers()["x-nextjs-cache"]).toBe("HIT");

  // No test visits this page, so only the refresh can have put it in the cache.
  const unvisited = await request.get("/concerten/paasconcert");
  expect(unvisited.headers()["x-nextjs-cache"]).toBe("HIT");
});

test("refuses to revalidate without the secret", async ({ request }) => {
  const withoutSecret = await request.post("/api/revalidate");
  expect(withoutSecret.status()).toBe(401);

  const wrongSecret = await request.post("/api/revalidate", {
    headers: { Authorization: "Bearer wrong" },
  });
  expect(wrongSecret.status()).toBe(401);
  expect((await request.get("/api/nightly-refresh")).status()).toBe(401);

  // Opening the URL in a browser must not clear the cache.
  expect((await request.get("/api/revalidate")).status()).toBe(405);
});
