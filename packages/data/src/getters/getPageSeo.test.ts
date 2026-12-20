import type { Logger } from "@mono/utils";
import { describe, expect, it, vi } from "vitest";

import { GetPageSeoDocument } from "../generated/graphql.js";
import { client } from "../gqlClient.js";
import { getPageSeo } from "./getPageSeo.js";

vi.mock("../gqlClient.js", async () => {
  const originalModule = await vi.importActual<typeof import("../gqlClient.js")>("../gqlClient.js");
  return {
    ...originalModule,
    client: { query: vi.fn() },
  };
});

const mockedQuery = vi.mocked(client.query);
describe("getPageSeo", () => {
  it("should return an object", async () => {
    mockedQuery.mockResolvedValue({
      data: {},
      operation: {
        key: 1,
        query: GetPageSeoDocument,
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
    const { data } = await getPageSeo({ slug: "" });
    expect(data).toEqual({
      alternates: {
        canonical: undefined,
      },
      title: "",
      description: "",
      metadataBase: expect.objectContaining({
        host: "example.com",
        hostname: "example.com",
        href: "https://example.com/",
        origin: "https://example.com",
      }),
      openGraph: {
        description: "",
        images: [],
        locale: "nl-NL",
        siteName: "",
        title: "",
        type: "article",
        url: "https://example.com/",
      },
      twitter: {
        card: "summary_large_image",
        description: "",
        images: [],
        title: "",
      },
    });
  });

  it("should return an error", async () => {
    const logger: Logger = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    mockedQuery.mockRejectedValue(new Error("error"));
    const { data, error } = await getPageSeo({ slug: "" }, { logger });
    expect(data).toEqual({
      alternates: { canonical: undefined },
      description: "",
      metadataBase: expect.objectContaining({
        host: "example.com",
        hostname: "example.com",
        href: "https://example.com/",
        origin: "https://example.com",
      }),
      openGraph: {
        description: "",
        images: [],
        locale: "nl-NL",
        siteName: "",
        title: "",
        type: "article",
        url: "https://example.com/",
      },
      title: "",
      twitter: {
        card: "summary_large_image",
        description: "",
        images: [],
        title: "",
      },
    });
    expect(error).toBeInstanceOf(Error);
    expect(logger.error).toHaveBeenLastCalledWith("error");
  });
});
