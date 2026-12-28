import { afterAll, vi } from "vitest";

/*
 * Runs before every test file, in every package, so that a test file starts
 * from the same state whether or not it shares a worker with others
 * (`isolate: false`).
 */

// A module stays loaded in a worker once a test file has imported it, and it
// keeps the `vi.mock` of that first file: a module that imports a mocked
// module would hand the next test file the earlier file's mock, or a mock
// where it expects the real module. Reload the workspace's own modules for
// every test file. Dependencies in node_modules, such as React, stay loaded.
vi.resetModules();

// `restoreMocks`, `unstubGlobals` and `unstubEnvs` run before each test, so
// the spies and stubs of a file's last test would stay in place while the
// next test file loads its modules and runs its `beforeAll` hooks. Undo them
// when the file ends, and switch fake timers off too.
afterAll(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
