import { describe, expect, it, vi } from "vitest";

import { metadataFormatter } from "./metadata.js";
import { mockData } from "./mockData.js";

describe("metadataFormatter", () => {
  it("should return defaults", () => {
    const res = metadataFormatter(
      undefined,
      {
        title: "Default title",
        description: "Default description",
        base_url: "https://example.com",
        socials: [],
      },
      "some-page",
    );
    expect(res).toEqual({
      alternates: {
        canonical: undefined,
      },
      description: "Default description",
      metadataBase: expect.objectContaining({
        host: "example.com",
        hostname: "example.com",
        href: "https://example.com/",
        origin: "https://example.com",
      }),
      openGraph: {
        description: "Default description",

        images: [],
        locale: "nl-NL",
        siteName: "Default title",
        title: "Default title",
        type: "article",
        url: "https://example.com/some-page",
      },
      title: "Default title",
      twitter: {
        card: "summary_large_image",
        description: "Default description",
        images: [],
        title: "Default title",
      },
    });
  });

  it("should return correct homepage values", () => {
    const res = metadataFormatter(
      mockData,
      {
        title: "Default title",
        description: "Default description",
        base_url: "https://example.com",
        socials: [],
      },
      "homepage",
    );
    expect(res).toEqual(
      expect.objectContaining({
        alternates: expect.objectContaining({
          canonical: "https://example.com",
        }),
        metadataBase: expect.objectContaining({
          host: "example.com",
          hostname: "example.com",
          href: "https://example.com/",
          origin: "https://example.com",
        }),
        openGraph: expect.objectContaining({
          url: "https://example.com",
        }),
      }),
    );
  });

  it("should return correct page values", () => {
    const res = metadataFormatter(
      mockData,
      {
        title: "Default title",
        description: "Default description",
        base_url: "https://example.com",
        socials: [],
      },
      "some-page",
    );
    expect(res).toEqual({
      alternates: {
        canonical: "https://example.com/some-page",
      },
      description: "Kom in contact met Default title",
      metadataBase: expect.objectContaining({
        host: "example.com",
        hostname: "example.com",
        href: "https://example.com/",
        origin: "https://example.com",
      }),
      openGraph: {
        description: "Kom in contact met Default title",
        images: [],
        locale: "nl-NL",
        siteName: "Default title",
        title: "Contact | Default title",
        type: "article",
        url: "https://example.com/some-page",
      },
      title: "Contact | Default title",
      twitter: {
        card: "summary_large_image",
        description: "Kom in contact met Default title",
        images: [],
        title: "Contact | Default title",
      },
    });
  });

  const siteMetadata = {
    title: "Default title",
    description: "Default description",
    base_url: "https://example.com",
    socials: [],
  };

  it("uses the fallback description and image when the CMS has none", () => {
    const res = metadataFormatter(
      mockData && { ...mockData, seo: null, _seoMetaTags: [] },
      siteMetadata,
      "/concerten/blue-monday",
      {
        description: "Generated description",
        image: { url: "https://img.example.com/poster.jpg", width: 800, height: 1131 },
      },
    );
    expect(res.description).toBe("Generated description");
    expect(res.openGraph).toEqual(
      expect.objectContaining({
        description: "Generated description",
        images: [{ url: "https://img.example.com/poster.jpg", width: 800, height: 1131 }],
      }),
    );
    expect(res.twitter).toEqual(
      expect.objectContaining({ images: ["https://img.example.com/poster.jpg"] }),
    );
  });

  it("prefers the CMS description over the fallback", () => {
    const res = metadataFormatter(mockData, siteMetadata, "some-page", {
      description: "Generated description",
    });
    expect(res.description).toBe("Kom in contact met Default title");
  });

  it("builds og:url without a double slash for nested pages", () => {
    const res = metadataFormatter(mockData, siteMetadata, "/concerten/blue-monday");
    expect(res.openGraph).toEqual(
      expect.objectContaining({ url: "https://example.com/concerten/blue-monday" }),
    );
  });

  it("falls back to the given locale when the CMS sets no og:locale", () => {
    const res = metadataFormatter(undefined, siteMetadata, "some-page", { locale: "en-GB" });
    expect(res.openGraph).toEqual(expect.objectContaining({ locale: "en-GB" }));
  });

  it("falls back to the site's content language when no locale is given", () => {
    vi.stubEnv("NEXT_PUBLIC_CONTENT_LANGUAGE", "en-US");
    const res = metadataFormatter(undefined, siteMetadata, "some-page");
    vi.unstubAllEnvs();
    expect(res.openGraph).toEqual(expect.objectContaining({ locale: "en-US" }));
  });
});
