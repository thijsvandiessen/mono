import { vi } from "vitest";

/*
 * Test files share workers (`isolate: false`), and a module stays loaded in a
 * worker once a test file has imported it. A source module then keeps the
 * `vi.mock` stand-ins of the file that loaded it first: a later file that mocks
 * the same import differently, or not at all, silently gets those. Clearing
 * the module registry before each test file makes every file load the source
 * modules itself, under its own mocks. Dependencies in node_modules, such as
 * React and Next.js, are not in the registry and stay loaded, so most of the
 * time that sharing workers saves is kept.
 *
 * This is the first setup file, so the package's own setup file and the test
 * file import the same fresh modules (one React Testing Library, whose
 * cleanup the setup file registers).
 */
vi.resetModules();
