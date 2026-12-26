import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetLocationDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getLocation } from "./getLocation.js";

describe("getLocation", () => {
  it("should return an object", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        location: { id: "some-id" },
      },
      operation: {
        key: 1,
        query: GetLocationDocument,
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
    const { data } = await getLocation({ id: "test" });
    expect(data).toEqual({
      id: "some-id",
      address: null,
      lat: null,
      lng: null,
      title: null,
      startTime: null,
      ticketLink: null,
    });
  });
  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getLocation({ id: "test" }, { logger });
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
