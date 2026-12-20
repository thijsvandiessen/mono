import { describe, expect, it } from "vitest";

import { isDateToFollow } from "./concertDates.js";

const now = new Date("2026-06-01T12:00:00Z");

describe("isDateToFollow", () => {
  it("is true for a location item without a date that was listed recently", () => {
    expect(isDateToFollow({ startTime: null, listedAt: "2026-03-01T10:00:00Z" }, now)).toBe(true);
  });

  it("is false for a location item without a date that was listed over a year ago", () => {
    expect(isDateToFollow({ startTime: null, listedAt: "2020-03-01T10:00:00Z" }, now)).toBe(false);
  });

  it("is false when it is not known when the location item was listed", () => {
    expect(isDateToFollow({ startTime: null }, now)).toBe(false);
    expect(isDateToFollow({ startTime: null, listedAt: "not a date" }, now)).toBe(false);
  });

  it("is false for a location item that has a date", () => {
    expect(
      isDateToFollow({ startTime: "2026-07-01T20:00:00Z", listedAt: "2026-03-01T10:00:00Z" }, now),
    ).toBe(false);
  });
});
