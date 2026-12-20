import type { Concert } from "@mono/data";
import { describe, expect, it } from "vitest";

import { pastConcerts, upcomingConcerts } from "./concertDates.js";

const concert = (id: string, startTimes: (string | null)[]): Concert => ({
  id,
  title: id,
  url: `/concerten/${id}`,
  locations: startTimes.map((startTime, index) => ({
    id: `${id}-${index}`,
    title: null,
    address: null,
    lat: null,
    lng: null,
    startTime,
    ticketLink: null,
  })),
});

const now = new Date("2026-06-01T12:00:00Z");
const ids = (concerts: Concert[]) => concerts.map(({ id }) => id);

const byId = (a: string, b: string) => a.localeCompare(b);

describe("upcomingConcerts", () => {
  it("leaves out concerts whose dates have all passed", () => {
    const result = upcomingConcerts(
      [concert("past", ["2026-01-01T20:00:00Z"]), concert("future", ["2026-07-01T20:00:00Z"])],
      now,
    );
    expect(ids(result)).toEqual(["future"]);
  });

  it("leaves out concerts without any location item", () => {
    const result = upcomingConcerts([concert("empty", [])], now);
    expect(result).toEqual([]);
  });

  it("keeps a concert whose date is still to follow, after the dated ones", () => {
    const result = upcomingConcerts(
      [
        concert("no-date", [null]),
        concert("future", ["2026-07-01T20:00:00Z"]),
        concert("played-then-tba", ["2026-01-01T20:00:00Z", null]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["future", "no-date", "played-then-tba"]);
  });

  it("sorts a concert with a date and a date to follow by its date", () => {
    const result = upcomingConcerts(
      [concert("later", ["2026-09-01T20:00:00Z"]), concert("tour", [null, "2026-07-01T20:00:00Z"])],
      now,
    );
    expect(ids(result)).toEqual(["tour", "later"]);
  });

  it("keeps a concert that still has one date to come", () => {
    const result = upcomingConcerts(
      [concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"])],
      now,
    );
    expect(ids(result)).toEqual(["tour"]);
  });

  it("sorts by the next date that is still to come", () => {
    const result = upcomingConcerts(
      [
        concert("later", ["2026-09-01T20:00:00Z"]),
        concert("tour", ["2026-05-01T20:00:00Z", "2026-07-01T20:00:00Z"]),
        concert("soon", ["2026-06-02T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["soon", "tour", "later"]);
  });
});

describe("pastConcerts", () => {
  it("keeps only concerts whose dates have all passed", () => {
    const result = pastConcerts(
      [
        concert("past", ["2026-01-01T20:00:00Z"]),
        concert("future", ["2026-07-01T20:00:00Z"]),
        concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["past"]);
  });

  it("lists concerts without any location item after the played ones, in CMS order", () => {
    const result = pastConcerts(
      [
        concert("empty", []),
        concert("played", ["2026-01-01T20:00:00Z"]),
        concert("also-empty", []),
        concert("future", ["2026-07-01T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["played", "empty", "also-empty"]);
  });

  it("leaves out concerts whose date is still to follow", () => {
    const result = pastConcerts(
      [concert("no-date", [null]), concert("played-then-tba", ["2026-01-01T20:00:00Z", null])],
      now,
    );
    expect(result).toEqual([]);
  });

  it("lists every concert on exactly one of the two pages", () => {
    const all = [
      concert("empty", []),
      concert("no-date", [null]),
      concert("played-then-tba", ["2026-01-01T20:00:00Z", null]),
      concert("past", ["2026-01-01T20:00:00Z"]),
      concert("future", ["2026-07-01T20:00:00Z"]),
      concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"]),
    ];
    const listed = [...ids(upcomingConcerts(all, now)), ...ids(pastConcerts(all, now))];
    expect(listed.toSorted(byId)).toEqual(ids(all).toSorted(byId));
  });

  it("puts the most recently played concert first", () => {
    const result = pastConcerts(
      [
        concert("oldest", ["2024-03-01T20:00:00Z"]),
        concert("tour", ["2025-01-01T20:00:00Z", "2026-05-01T20:00:00Z"]),
        concert("last-year", ["2025-06-01T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["tour", "last-year", "oldest"]);
  });
});
