import { defineSiteConfig } from "@mono/site-config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { customNextConfig } from "./nextConfig.js";
import { withSiteConfig } from "./withSiteConfig.js";

const createNextIntlPlugin = vi.hoisted(() => vi.fn(() => (config: object) => config));
vi.mock("next-intl/plugin", () => ({ default: createNextIntlPlugin }));

const siteConfig = defineSiteConfig({ name: "Acme", url: "https://acme.test", locale: "en" });

describe("withSiteConfig", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_CONTENT_LANGUAGE", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    createNextIntlPlugin.mockClear();
  });

  it("applies the shared config and next-intl", async () => {
    const config = withSiteConfig(siteConfig);
    const shared = customNextConfig();

    expect(createNextIntlPlugin).toHaveBeenCalledWith("./src/i18n/request.ts");
    expect(config).toEqual(
      expect.objectContaining({ reactStrictMode: true, poweredByHeader: false }),
    );
    expect(config.images?.remotePatterns).toEqual(shared.images?.remotePatterns);
    expect(await config.headers?.()).toEqual(await shared.headers?.());
    expect(await config.rewrites?.()).toEqual(await shared.rewrites?.());
  });

  it("uses the site's language tag as content language", () => {
    expect(withSiteConfig(siteConfig).env).toEqual({ NEXT_PUBLIC_CONTENT_LANGUAGE: "en-GB" });
    expect(process.env.NEXT_PUBLIC_CONTENT_LANGUAGE).toBe("en-GB");
  });

  it("keeps an explicitly set content language", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTENT_LANGUAGE", "en-US");
    expect(withSiteConfig(siteConfig).env).toEqual({ NEXT_PUBLIC_CONTENT_LANGUAGE: "en-US" });
  });

  it("adds a site's headers, rewrites and images to the shared ones", async () => {
    const shared = customNextConfig();
    const config = withSiteConfig(siteConfig, {
      trailingSlash: true,
      images: { remotePatterns: [{ protocol: "https", hostname: "cdn.acme.test" }] },
      headers: () => Promise.resolve([{ source: "/feed", headers: [{ key: "X-A", value: "1" }] }]),
      rewrites: () => Promise.resolve([{ source: "/blog", destination: "https://blog.acme.test" }]),
    });

    expect(config.trailingSlash).toBe(true);
    expect(config.images?.remotePatterns).toEqual([
      ...(shared.images?.remotePatterns ?? []),
      { protocol: "https", hostname: "cdn.acme.test" },
    ]);
    expect(await config.headers?.()).toEqual([
      ...((await shared.headers?.()) ?? []),
      { source: "/feed", headers: [{ key: "X-A", value: "1" }] },
    ]);
    expect(await config.rewrites?.()).toEqual([
      { source: "/graphql", destination: "https://graphql.datocms.com/" },
      { source: "/blog", destination: "https://blog.acme.test" },
    ]);
  });

  it("passes a custom request config path to next-intl", () => {
    withSiteConfig(siteConfig, {}, { requestConfig: "./i18n.ts" });
    expect(createNextIntlPlugin).toHaveBeenCalledWith("./i18n.ts");
  });
});
