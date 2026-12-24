import { describe, expect, it } from "vitest";

import {
  atRest,
  balanceLines,
  bendAt,
  createRandom,
  litSpan,
  moon,
  rotateHue,
} from "./drawPoster.js";
import { moonPhase } from "./moonPhase.js";
import { seasonOf, undatedLook } from "./posterSpec.js";

/** Distance between two phases on the circle, in days. */
const daysApart = (a: number, b: number) => {
  const distance = Math.abs(a - b);
  return Math.min(distance, 1 - distance) * 29.53;
};

/** The lit part across the middle of the moon, in whole units. */
const round = (phase: number) => litSpan(phase, 0).map((x) => Math.round(x) + 0);

const numbers = (seed: string) => {
  const random = createRandom(seed);
  return [random(), random(), random()];
};

describe("moonPhase", () => {
  it.each([
    ["new moon", "2024-04-08T18:21:00Z", 0],
    ["full moon", "2024-09-18T02:34:00Z", 0.5],
    ["full moon", "2025-10-07T03:47:00Z", 0.5],
    ["new moon", "2025-09-21T19:54:00Z", 0],
  ])("knows the %s of %s", (_, date, phase) => {
    expect(daysApart(moonPhase(new Date(date)), phase)).toBeLessThan(1);
  });

  it("works before its reference new moon", () => {
    expect(daysApart(moonPhase(new Date("1999-08-11T11:08:00Z")), 0)).toBeLessThan(1);
  });
});

describe("litSpan", () => {
  it("lights nothing, the right half, everything and the left half", () => {
    const r = moon.radius;
    expect(round(0)).toEqual([r, r]);
    expect(round(0.25)).toEqual([0, r]);
    expect(round(0.5)).toEqual([-r, r]);
    expect(round(0.75)).toEqual([-r, 0]);
  });
});

describe("bendAt", () => {
  const plucked = { energy: 1, age: 0, position: 0.25, direction: 1 };

  it("keeps a string at rest straight", () => {
    expect(bendAt(500, atRest)).toBe(0);
  });

  it("bends a string most where it was plucked and not at its ends", () => {
    expect(bendAt(250, plucked)).toBeGreaterThan(bendAt(150, plucked));
    expect(bendAt(250, plucked)).toBeGreaterThan(bendAt(400, plucked));
    expect(bendAt(0, plucked)).toBeCloseTo(0);
    expect(bendAt(1000, plucked)).toBeCloseTo(0);
  });

  it("bends the way it was pulled", () => {
    expect(bendAt(250, { ...plucked, direction: -1 })).toBe(-bendAt(250, plucked));
  });
});

describe("seasonOf", () => {
  it.each([
    ["2027-01-25T20:00:00+01:00", "winter"],
    ["2027-06-27T15:00:00+02:00", "summer"],
    ["2027-11-13T15:00:00+01:00", "autumn"],
    // Already March in Amsterdam.
    ["2027-02-28T23:30:00Z", "spring"],
  ])("puts %s in %s", (date, season) => {
    expect(seasonOf(new Date(date), "Europe/Amsterdam")).toBe(season);
  });
});

const luma = ([r, g, b]: [number, number, number]) => 0.213 * r + 0.715 * g + 0.072 * b;

describe("rotateHue", () => {
  it("changes the colour, but not its brightness", () => {
    const rotated = rotateHue([200, 120, 100], 20);
    expect(rotated.map(Math.round)).not.toEqual([200, 120, 100]);
    expect(luma(rotated)).toBeCloseTo(luma([200, 120, 100]), 0);
  });

  it("leaves a colour alone without a turn", () => {
    expect(rotateHue([200, 120, 100], 0).map(Math.round)).toEqual([200, 120, 100]);
  });
});

describe("undatedLook", () => {
  it("reads the season from the title", () => {
    const words = { autumn: ["najaar"] };
    expect(undatedLook("Najaarsconcerten 2021", "/a", words).season).toBe("autumn");
  });

  it("differs per concert, but not per visit", () => {
    const looks = ["/a", "/b", "/c", "/d", "/e", "/f"].map((seed) => undatedLook("Concert", seed));
    expect(new Set(looks.map(({ phase }) => phase)).size).toBe(looks.length);
    expect(new Set(looks.map(({ season }) => season)).size).toBeGreaterThan(1);
    expect(undatedLook("Concert", "/a")).toEqual(looks[0]);
  });
});

describe("createRandom", () => {
  it("gives the same numbers for the same seed", () => {
    expect(numbers("zomerconcert")).toEqual(numbers("zomerconcert"));
    expect(numbers("zomerconcert")).not.toEqual(numbers("winterconcert"));
    expect(numbers("a").every((n) => n >= 0 && n < 1)).toBe(true);
  });
});

describe("balanceLines", () => {
  it("splits a long title in two even lines", () => {
    expect(balanceLines("Zomerconcert", 24)).toEqual(["Zomerconcert"]);
    expect(balanceLines("Zomerconcert - 27 juni 2027", 24)).toEqual([
      "Zomerconcert",
      "27 juni 2027",
    ]);
    expect(balanceLines("Zomerconcert 27 juni 2027", 24)).toEqual(["Zomerconcert", "27 juni 2027"]);
  });
});
