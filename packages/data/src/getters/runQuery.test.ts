import type { Logger } from "@mono/utils";
import { CombinedError, type OperationResult } from "@urql/core";
import { describe, expect, it, vi } from "vitest";

import { GetSiteInfoDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { runQuery } from "./runQuery.js";

const fakeLogger = (): Logger => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() });

const options = (logger: Logger) => ({
  format: (data: { _site?: unknown } | undefined) => (data?._site ? "formatted" : "empty"),
  fallback: "fallback",
  logger,
});

describe("runQuery", () => {
  it("formats the response and passes a GraphQL error on", async () => {
    const error = new CombinedError({ graphQLErrors: ["bad field"] });
    vi.spyOn(client, "query").mockResolvedValue({
      data: { _site: {} },
      error,
    } as unknown as OperationResult);

    const logger = fakeLogger();
    const result = await runQuery(GetSiteInfoDocument, {}, options(logger));

    expect(result).toEqual({ data: "formatted", error });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("logs a thrown error and returns the fallback", async () => {
    vi.spyOn(client, "query").mockRejectedValue(new Error("network down"));

    const logger = fakeLogger();
    const result = await runQuery(GetSiteInfoDocument, {}, options(logger));

    expect(result.data).toBe("fallback");
    expect(result.error).toEqual(new Error("network down"));
    expect(logger.error).toHaveBeenCalledExactlyOnceWith("network down");
  });

  it("turns a thrown value that is not an Error into one", async () => {
    vi.spyOn(client, "query").mockImplementation(() => {
      // oxlint-disable-next-line no-throw-literal -- what a misbehaving exchange could do
      throw "plain string";
    });

    const logger = fakeLogger();
    const result = await runQuery(GetSiteInfoDocument, {}, options(logger));

    expect(result.error).toEqual(new Error("plain string"));
    expect(logger.error).toHaveBeenCalledWith("plain string");
  });
});
