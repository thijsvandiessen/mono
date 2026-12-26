import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetLocationsDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getLocations } from "./getLocations.js";

describe("getLocations", () => {
  it("should return an object if an id is received", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        allLocations: [
          {
            id: "some-id",
          },
        ],
      },
      operation: {
        key: 1,
        query: GetLocationsDocument,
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
    const { data } = await getLocations({ skip: 0, first: 1 });
    expect(data).toEqual([
      {
        id: "some-id",
        address: null,
        lat: null,
        lng: null,
        title: null,
        startTime: null,
        ticketLink: null,
      },
    ]);
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getLocations({ skip: 0, first: 1 }, { logger });
    expect(data).toEqual([]);
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
