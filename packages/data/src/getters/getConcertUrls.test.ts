import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetConcertsUrlsDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getConcertUrls } from "./getConcertUrls.js";

describe("getConcertUrls", () => {
  it("should return an object", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        allConcerts: [{}],
      },
      operation: {
        key: 1,
        query: GetConcertsUrlsDocument,
        variables: {},
        kind: "query",
        context: {
          url: "https://graphql.datocms.com/",
          requestPolicy: "cache-first",
        },
      },
      stale: false,
      hasNext: false,
    });
    const { data } = await getConcertUrls({ skip: 0, first: 1 });
    expect(data).toEqual([]);
  });
  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getConcertUrls({ skip: 0, first: 1 }, { logger });
    expect(data).toEqual([]);
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
