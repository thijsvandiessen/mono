import { describe, expect, it } from "vitest";

import { stringCount } from "./drawPoster.js";
import { pitchOf } from "./orchestra.js";

describe("pitchOf", () => {
  const pitches = Array.from({ length: stringCount }, (_, i) => pitchOf(i));

  it("goes from the violins at the top to the double basses at the bottom", () => {
    expect(pitches).toEqual(pitches.toSorted((a, b) => b - a));
    expect(new Set(pitches).size).toBe(stringCount);
    expect(pitches.at(-1)).toBeCloseTo(73.42);
    expect(pitches[0]).toBeLessThan(2100);
  });
});
