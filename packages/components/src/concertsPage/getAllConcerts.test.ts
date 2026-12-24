import { type Concert, getConcerts, getConcertsMeta } from "@mono/data";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getAllConcerts } from "./getAllConcerts.js";

vi.mock("@mono/data", () => ({
  ConcertModelOrderBy: { PositionAsc: "position_ASC" },
  getConcerts: vi.fn(),
  getConcertsMeta: vi.fn(),
}));

const getConcertsMock = vi.mocked(getConcerts);
const getConcertsMetaMock = vi.mocked(getConcertsMeta);

const concert = (id: string): Concert => ({
  id,
  title: id,
  url: `/concerten/${id}`,
  locations: [],
  content: [],
});

describe("getAllConcerts", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("fetches the concerts in batches of 100, in the CMS order", async () => {
    getConcertsMetaMock.mockResolvedValue({ data: { count: 119 } });
    getConcertsMock.mockImplementation(({ skip }) =>
      Promise.resolve({ data: [concert(`from-${skip}`)], error: false }),
    );

    const concerts = await getAllConcerts();

    expect(concerts.map(({ id }) => id)).toEqual(["from-0", "from-100"]);
  });

  it("returns an empty list when the CMS has no concerts", async () => {
    getConcertsMetaMock.mockResolvedValue({ data: { count: 0 } });

    await expect(getAllConcerts()).resolves.toEqual([]);
  });

  it("fails when one of the batches fails", async () => {
    getConcertsMetaMock.mockResolvedValue({ data: { count: 119 } });
    getConcertsMock
      .mockResolvedValueOnce({ data: [concert("first")], error: false })
      .mockResolvedValueOnce({ data: [], error: true });

    await expect(getAllConcerts()).rejects.toThrow("Loading the concerts failed");
  });

  it("fails when the number of concerts can't be loaded", async () => {
    getConcertsMetaMock.mockResolvedValue({ data: null, error: new Error("CMS is down") });

    await expect(getAllConcerts()).rejects.toThrow("Loading the number of concerts failed");
  });
});
