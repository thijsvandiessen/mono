import { describe, expect, it } from "vitest";

import type { Concert } from "../types/concert.js";
import type { Location } from "../types/location.js";
import { isFutureConcert } from "./getFutureConcerts.js";

const now = new Date("2026-06-01T12:00:00Z");

const location = (startTime: string | null): Location => ({
  id: "location-id",
  title: null,
  address: null,
  lat: null,
  lng: null,
  startTime,
  ticketLink: null,
});

const concert = (...locations: Location[]): Concert => ({
  id: "concert-id",
  title: "title",
  url: "/concerten/slug",
  locations,
});

describe("isFutureConcert", () => {
  it("keeps a concert with a date after now", () => {
    expect(isFutureConcert(concert(location("2026-06-02T20:00:00Z")), now)).toBe(true);
  });

  it("drops a concert whose dates are all before now", () => {
    expect(isFutureConcert(concert(location("2026-05-31T20:00:00Z")), now)).toBe(false);
  });

  it("keeps a concert with one date still to come", () => {
    expect(
      isFutureConcert(
        concert(location("2026-05-31T20:00:00Z"), location("2026-06-02T20:00:00Z")),
        now,
      ),
    ).toBe(true);
  });

  it("keeps a concert with a date not known yet", () => {
    expect(isFutureConcert(concert(location(null)), now)).toBe(true);
  });
});
