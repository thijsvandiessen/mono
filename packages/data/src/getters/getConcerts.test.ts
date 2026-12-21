import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetConcertDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getConcerts } from "./getConcerts.js";

describe("getConcerts", () => {
  it("should return an object", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        allConcerts: [
          {
            __typename: "ConcertRecord",
            _createdAt: "2023-09-24T17:30:44+02:00",
            _firstPublishedAt: "2023-09-24T17:30:44+02:00",
            _publishedAt: "2023-09-24T17:30:44+02:00",
            _updatedAt: "2023-09-24T17:30:44+02:00",
            id: "186234305",
            title: "another concert",
            slug: "another-concert",
            locations: [],
            poster: {
              id: "72577339",
              alt: null,
              width: 342,
              height: 384,
              title: null,
              url: "https://www.datocms-assets.com/screenshot.png",
              video: null,
              __typename: "FileField",
            },
            persons: [],
          },
        ],
      },
      operation: {
        key: 1,
        query: GetConcertDocument,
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
    const { data, error } = await getConcerts({ skip: 0, first: 1 });
    expect(error).toBeUndefined();
    expect(data).toEqual([
      {
        id: "186234305",
        image: {
          id: "72577339",
          title: "",
          description: "",
          width: 342,
          height: 384,
          url: "https://www.datocms-assets.com/screenshot.png",
        },
        locations: [],
        title: "another concert",
        url: "/concerten/another-concert",
      },
    ]);
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getConcerts({ skip: 0, first: 1 }, { logger });
    expect(data).toEqual([]);
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
