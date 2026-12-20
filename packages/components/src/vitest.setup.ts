import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Vitest globals are off, so React Testing Library cannot register its own
// cleanup. Unmount after every test, or the DOM of one test file leaks into
// the next when test files share a worker (`isolate: false`).
afterEach(cleanup);

// A test that fakes timers and fails before it restores them would leave the
// next test file with fake timers.
afterEach(() => {
  vi.useRealTimers();
});
