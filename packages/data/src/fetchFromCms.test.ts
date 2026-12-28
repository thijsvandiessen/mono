import { Client, fetchExchange, gql } from "@urql/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchFromCms } from "./fetchFromCms.js";
import { retryExchangeOptions } from "./retryExchange.js";

const query = () =>
  new Client({
    url: "https://cms.test",
    preferGetMethod: false,
    exchanges: [fetchExchange],
    fetch: fetchFromCms,
  })
    .query(
      gql`
        {
          page {
            id
          }
        }
      `,
      {},
    )
    .toPromise();

const respondWith = (body: unknown, status: number) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(Response.json(body, { status }))),
  );

describe("fetchFromCms", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("passes on the content", async () => {
    respondWith({ data: { page: { id: "1" } } }, 200);

    const { data, error } = await query();

    expect(data).toMatchObject({ page: { id: "1" } });
    expect(error).toBeUndefined();
  });

  it("turns a refused request into an error that is retried", async () => {
    respondWith(
      { data: [{ type: "api_error", attributes: { code: "RATE_LIMIT_EXCEEDED" } }] },
      429,
    );

    const { data, error } = await query();

    expect(data).toBeUndefined();
    expect(error?.message).toContain("429");
    expect(error && retryExchangeOptions.retryIf?.(error, {} as never)).toBe(true);
  });
});
