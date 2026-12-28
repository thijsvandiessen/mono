import { getConcertPage } from "@mono/data";
import { describe, expect, it, vi } from "vitest";

import { ConcertPage } from "./concertPage.js";

vi.mock("@mono/data", () => ({
  getConcertPage: vi.fn(),
  getSiteMetadata: vi.fn(() => Promise.resolve({ metadata: {} })),
}));
vi.mock("../concertsPage/getAllConcerts.js", () => ({
  getAllConcerts: vi.fn(() => Promise.resolve([])),
}));
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve((key: string) => key)),
}));

const getConcertPageMock = vi.mocked(getConcertPage);

describe("ConcertPage", () => {
  it("fails when the CMS can't be reached, so the last good page stays cached", async () => {
    getConcertPageMock.mockResolvedValue({ data: null, error: new Error("CMS is down") });

    await expect(ConcertPage({ slug: "concert" })).rejects.toThrow(
      "Loading concert concert failed",
    );
  });

  it("is not found when the CMS has no such concert", async () => {
    getConcertPageMock.mockResolvedValue({ data: null, error: undefined });

    await expect(ConcertPage({ slug: "unknown" })).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});
