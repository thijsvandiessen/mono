import type { Concert } from "@mono/data";
import { describe, expect, it } from "vitest";

import {
  concertsWithDateToFollow,
  pastConcerts,
  upcomingConcerts,
  withoutUnknownDates,
} from "./concertDates.js";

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

/* Every list is in the DatoCMS order: oldest first, unless a test says otherwise. */
const played2019 = concert("played-2019", ["2019-11-01T20:00:00Z"]);
const cancelled = concert("cancelled", [null]);
const played2021 = concert("played-2021", ["2021-05-01T20:00:00Z"]);
const played2026 = concert("played-2026", ["2026-01-01T20:00:00Z"]);
const future = concert("future", ["2026-07-01T20:00:00Z"]);
const planned = concert("planned", [null]);

describe("concertsWithDateToFollow", () => {
  it("includes a concert without a date after the last played concert", () => {
    expect([...concertsWithDateToFollow([played2026, future, planned], now)]).toEqual(["planned"]);
  });

  it("leaves out a concert without a date that has a played concert after it", () => {
    const result = concertsWithDateToFollow([played2019, cancelled, played2021, planned], now);
    expect([...result]).toEqual(["planned"]);
  });

  it("reads an order that lists the newest concerts first", () => {
    const result = concertsWithDateToFollow(
      [planned, future, played2026, cancelled, played2019],
      now,
    );
    expect([...result]).toEqual(["planned"]);
  });

  it("includes a tour that was played on one date and has a date still to follow", () => {
    const tour = concert("tour", ["2026-05-01T20:00:00Z", null]);
    expect([...concertsWithDateToFollow([played2021, tour], now)]).toEqual(["tour"]);
  });

  it("includes every concert without a date when nothing has been played", () => {
    expect([...concertsWithDateToFollow([planned, future], now)]).toEqual(["planned"]);
  });
});

describe("withoutUnknownDates", () => {
  it("leaves out the location items without a date", () => {
    const tour = concert("tour", ["2026-05-01T20:00:00Z", null]);
    expect(withoutUnknownDates(tour).locations.map(({ id }) => id)).toEqual(["tour-0"]);
  });
});

describe("upcomingConcerts", () => {
  it("leaves out concerts whose dates have all passed", () => {
    expect(ids(upcomingConcerts([played2026, future], now))).toEqual(["future"]);
  });

  it("leaves out concerts without any location item", () => {
    expect(upcomingConcerts([concert("empty", [])], now)).toEqual([]);
  });

  it("keeps a concert that still has one date to come", () => {
    const tour = concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"]);
    expect(ids(upcomingConcerts([tour], now))).toEqual(["tour"]);
  });

  it("sorts by the next date that is still to come", () => {
    const result = upcomingConcerts(
      [
        concert("tour", ["2026-05-01T20:00:00Z", "2026-07-01T20:00:00Z"]),
        concert("soon", ["2026-06-02T20:00:00Z"]),
        concert("later", ["2026-09-01T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["soon", "tour", "later"]);
  });

  it("lists a concert whose date is still to follow after the dated ones", () => {
    const result = upcomingConcerts([played2026, planned, future], now);
    expect(ids(result)).toEqual(["future", "planned"]);
  });

  it("leaves out a cancelled concert and an old one added for the archive", () => {
    const archived = concert("archived", [null]);
    const result = upcomingConcerts([archived, played2019, cancelled, played2021, future], now);
    expect(ids(result)).toEqual(["future"]);
  });

  it("drops a location item without a date from a concert that is not waiting for one", () => {
    const withOldItem = concert("with-old-item", [null, "2026-07-01T20:00:00Z"]);
    const [result] = upcomingConcerts([played2019, withOldItem, played2021, played2026], now);
    expect(result?.locations.map(({ id }) => id)).toEqual(["with-old-item-1"]);
  });
});

describe("pastConcerts", () => {
  it("keeps only concerts whose dates have all passed", () => {
    const tour = concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"]);
    expect(ids(pastConcerts([played2026, tour, future], now))).toEqual(["played-2026"]);
  });

  it("keeps concerts without a known date in their place in the CMS order", () => {
    const oldestFirst = [
      concert("empty", []),
      played2019,
      cancelled,
      played2021,
      played2026,
      future,
      planned,
    ];
    const expected = ["played-2026", "played-2021", "cancelled", "played-2019", "empty"];
    expect(ids(pastConcerts(oldestFirst, now))).toEqual(expected);
    expect(ids(pastConcerts(oldestFirst.toReversed(), now))).toEqual(expected);
  });

  it("keeps neighbouring concerts without a known date in the CMS order", () => {
    const result = pastConcerts(
      [played2021, concert("cancelled-b", []), concert("cancelled-a", []), played2019],
      now,
    );
    expect(ids(result)).toEqual(["played-2021", "cancelled-b", "cancelled-a", "played-2019"]);
  });

  it("leaves out the location items without a date", () => {
    const [result] = pastConcerts([cancelled, played2021], now);
    expect(result?.id).toBe("played-2021");
    expect(pastConcerts([cancelled, played2021], now)[1]?.locations).toEqual([]);
  });

  it("lists every concert on exactly one of the two pages", () => {
    const all = [
      concert("empty", []),
      played2019,
      cancelled,
      played2021,
      concert("tour", ["2026-05-01T20:00:00Z", "2026-06-10T20:00:00Z"]),
      future,
      planned,
    ];
    const listed = [...ids(upcomingConcerts(all, now)), ...ids(pastConcerts(all, now))];
    expect(listed.toSorted(byId)).toEqual(ids(all).toSorted(byId));
  });

  it("puts the most recently played concert first", () => {
    const result = pastConcerts(
      [
        concert("oldest", ["2024-03-01T20:00:00Z"]),
        concert("last-year", ["2025-06-01T20:00:00Z"]),
        concert("tour", ["2025-01-01T20:00:00Z", "2026-05-01T20:00:00Z"]),
      ],
      now,
    );
    expect(ids(result)).toEqual(["tour", "last-year", "oldest"]);
  });
});
