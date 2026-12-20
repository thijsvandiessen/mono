import { afterEach, describe, expect, it, vi } from "vitest";

import { env, setDefaultContentLanguage, validateEnv } from "./env.js";

/*
 * The only tests that touch process.env: every other test passes values in or
 * mocks this module.
 */
describe("env", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads a variable when it is asked for", () => {
    vi.stubEnv("NEXT_PUBLIC_DATOCMS_GRAPHQL_URL", "http://localhost:4010");
    expect(env.datocmsGraphqlUrl()).toBe("http://localhost:4010");
  });

  it("sets the content language when none is set", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTENT_LANGUAGE", undefined);
    expect(setDefaultContentLanguage("en-GB")).toBe("en-GB");
    expect(env.contentLanguage()).toBe("en-GB");
  });

  it("keeps an explicitly set content language", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTENT_LANGUAGE", "en-US");
    expect(setDefaultContentLanguage("en-GB")).toBe("en-US");
  });

  it("validates the variables in process.env", () => {
    vi.stubEnv("NEXT_PUBLIC_DATOCMS_READONLY_TOKEN", "token");
    vi.stubEnv("REVALIDATE_SECRET", "short");
    expect(validateEnv).toThrow(/REVALIDATE_SECRET/);
    vi.stubEnv("REVALIDATE_SECRET", "a".repeat(32));
    expect(validateEnv()).toEqual(
      expect.objectContaining({ NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: "token" }),
    );
  });
});
