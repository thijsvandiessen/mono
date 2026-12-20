import { describe, expect, it, vi } from "vitest";

import { logger } from "./logger.js";

/* The only test that spies on the console: every other test passes a logger in. */
describe("logger", () => {
  it.each(["error", "warn", "info"] as const)("writes %s to the console", (level) => {
    const write = vi.spyOn(console, level).mockImplementation(() => {});
    logger[level]("message", { id: 1 });
    expect(write).toHaveBeenCalledWith("message", { id: 1 });
  });
});
