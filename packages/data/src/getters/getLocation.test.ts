import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetLocationDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getLocation } from "./getLocation.js";

vi.mock("../gqlClient.js", async () => {
  const originalModule = await vi.importActual<typeof import("../gqlClient.js")>("../gqlClient.js");
  return {
    ...originalModule,
    client: { query: vi.fn() },
  };
});

const mockedQuery = vi.mocked(client.query);
describe("getLocation", () => {
  it("should return an object", async () => {
    mockedQuery.mockResolvedValue({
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
    mockedQuery.mockRejectedValue(new Error("error"));
    const { data, error } = await getLocation({ id: "test" }, { logger });
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
