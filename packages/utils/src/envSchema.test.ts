import { describe, expect, it } from "vitest";

import { parseEnv } from "./envSchema.js";

const valid = { NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: "token" };
const misconfigured = {
  NEXT_PUBLIC_DATOCMS_GRAPHQL_URL: "not a url",
  NEXT_PUBLIC_CONTENT_LANGUAGE: "not_a_tag!",
  REVALIDATE_SECRET: "short",
};
const parseMisconfigured = () => parseEnv(misconfigured);

describe("parseEnv", () => {
  it("accepts the token alone", () => {
    expect(parseEnv(valid)).toEqual(valid);
  });

  it("accepts a complete configuration", () => {
    const complete = {
      ...valid,
      NEXT_PUBLIC_DATOCMS_GRAPHQL_URL: "http://127.0.0.1:4010/graphql",
      NEXT_PUBLIC_CONTENT_LANGUAGE: "en-GB",
      NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "maps-key",
      NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID: "map-id",
      REVALIDATE_SECRET: "a".repeat(32),
    };
    expect(parseEnv(complete)).toEqual(complete);
  });

  it("treats an empty variable as not set", () => {
    expect(parseEnv({ ...valid, NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "" })).toEqual(valid);
  });

  it("requires the DatoCMS token", () => {
    expect(() => parseEnv({})).toThrow(/NEXT_PUBLIC_DATOCMS_READONLY_TOKEN/);
    expect(() => parseEnv({ NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: " " })).toThrow(
      /Set the DatoCMS read-only API token/,
    );
  });

  it("lists every problem at once", () => {
    expect(parseMisconfigured).toThrow(/NEXT_PUBLIC_DATOCMS_READONLY_TOKEN/);
    expect(parseMisconfigured).toThrow(/NEXT_PUBLIC_DATOCMS_GRAPHQL_URL/);
    expect(parseMisconfigured).toThrow(/NEXT_PUBLIC_CONTENT_LANGUAGE/);
    expect(parseMisconfigured).toThrow(/at least 32 characters/);
  });
});
