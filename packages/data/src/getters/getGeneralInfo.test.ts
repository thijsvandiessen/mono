import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetGeneralInfoDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getGeneralInfo } from "./getGeneralInfo.js";

vi.mock("../gqlClient.js", async () => {
  const originalModule = await vi.importActual<typeof import("../gqlClient.js")>("../gqlClient.js");
  return {
    ...originalModule,
    client: {
      query: vi.fn(),
    },
  };
});

const mockedQuery = vi.mocked(client.query);
describe("getGeneralInfo", () => {
  it("should return an object", async () => {
    mockedQuery.mockResolvedValue({
      data: {
        general: { id: "1", title: "main", menu: [] },
      },
      operation: {
        key: 1,
        query: GetGeneralInfoDocument,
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
    const { data } = await getGeneralInfo();
    expect(data).toEqual({ id: "1", title: "main", menu: [] });
  });
  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    mockedQuery.mockRejectedValue(new Error("error"));
    const { data } = await getGeneralInfo({ logger });

    expect(data).toEqual({ id: "", menu: [], title: "" });
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
