import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetPageDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getPage } from "./getPage.js";

describe("getPage", () => {
  it("should return an object", async () => {
    vi.spyOn(client, "query").mockResolvedValue({
      data: {
        page: {},
      },
      operation: {
        key: 1,
        query: GetPageDocument,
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
    const { data } = await getPage({ slug: "" });
    expect(data).toEqual({});
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    vi.spyOn(client, "query").mockRejectedValue(new Error("error"));
    const { data, error } = await getPage({ slug: "" }, { logger });
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
