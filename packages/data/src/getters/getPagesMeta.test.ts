import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetPagesMetaDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getPagesMeta } from "./getPagesMeta.js";

describe("getPagesMeta", () => {
  it("should return an object", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        _allPagesMeta: {
          __typename: "CollectionMetadata",
          count: 10,
        },
      },
      operation: {
        key: 1,
        query: GetPagesMetaDocument,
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
    const { data } = await getPagesMeta();
    expect(data).toEqual({
      __typename: "CollectionMetadata",
      count: 10,
    });
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getPagesMeta({ logger });
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
