import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest globals are off, so React Testing Library cannot register its own
// cleanup. Unmount after every test, or the DOM of one test leaks into the
// next.
afterEach(cleanup);
