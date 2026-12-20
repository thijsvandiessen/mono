import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetSiteInfoDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getSiteInfo } from "./getSiteInfo.js";

vi.mock("../gqlClient.js", async () => {
  const originalModule = await vi.importActual<typeof import("../gqlClient.js")>("../gqlClient.js");
  return {
    ...originalModule,
    client: { query: vi.fn() },
  };
});

const mockedQuery = vi.mocked(client.query);
describe("getSiteInfo", () => {
  it("should return an object", async () => {
    mockedQuery.mockResolvedValue({
      data: { _site: {} },
      operation: {
        key: 1,
        query: GetSiteInfoDocument,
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
    const { data } = await getSiteInfo();
    expect(data).toEqual({});
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    mockedQuery.mockRejectedValue(new Error("error"));
    const { data, error } = await getSiteInfo({ logger });
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
