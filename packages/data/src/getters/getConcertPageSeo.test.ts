import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { client } from "../gqlClient.js";
import { getConcertPageSeo } from "./getConcertPageSeo.js";

describe("getConcertPageSeo", () => {
  it("points at the concert's URL when the request fails", async () => {
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };

    const { data, error } = await getConcertPageSeo({ slug: "a-concert" }, { logger });

    expect(error).toBeInstanceOf(Error);
    expect(data.openGraph?.url).toMatch(/\/concerten\/a-concert$/);
  });
});
