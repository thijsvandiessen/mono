import { describe, expect, it } from "vitest";

import { dateIsInThePast, formatDate } from "./formatDate.js";

// 19:30 in Amsterdam (CET) on a Monday.
const date = "2025-01-06T18:30:00.000Z";

describe("formatDate", () => {
  it("formats in Dutch, Amsterdam time by default", () => {
    expect(formatDate(date)).toBe("Maandag 6 januari — 19:30");
  });

  it("formats in the given locale", () => {
    expect(formatDate(date, { locale: "en-GB" })).toBe("Monday 6 January — 19:30");
  });

  it("adds the year when asked to", () => {
    expect(formatDate(date, { showYear: true })).toBe("Maandag 6 januari 2025 — 19:30");
    expect(formatDate(date, { locale: "en-GB", showYear: true })).toBe(
      "Monday, 6 January 2025 — 19:30",
    );
  });

  it("formats in the given time zone", () => {
    expect(formatDate(date, { locale: "en-GB", timeZone: "Europe/London" })).toBe(
      "Monday 6 January — 18:30",
    );
  });
});

describe("dateIsInThePast", () => {
  const now = new Date("2026-06-01T12:00:00Z");

  it("is true for a date before now", () => {
    expect(dateIsInThePast("2026-05-31T12:00:00Z", now)).toBe(true);
  });

  it("is false for a date after now", () => {
    expect(dateIsInThePast("2026-06-02T12:00:00Z", now)).toBe(false);
  });
});
