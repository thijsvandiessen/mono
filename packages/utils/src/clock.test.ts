import { describe, expect, it } from "vitest";

import { now } from "./clock.js";

describe("now", () => {
  it("returns the current time", () => {
    const before = Date.now();
    const result = now().getTime();
    expect(result).toBeGreaterThanOrEqual(before);
    expect(result).toBeLessThanOrEqual(Date.now());
  });
});
