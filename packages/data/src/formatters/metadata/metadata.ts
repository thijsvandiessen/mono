import type { Metadata } from "@mono/next-js";

import type { ConcertPageSeoFragment, PageDetailSeoFragment } from "../../generated/graphql.js";
import { getContentLanguage } from "../../linkConfig.js";
import { metaTitleFormatter } from "../metaTitleFormatter.js";
import type { SiteMetadata } from "../siteMetadata/metadata.type.js";
import { metadataSchema } from "./schema.js";

/** Used when the CMS has no SEO description, social image or locale for the page. */
export interface MetadataFallback {
  description?: string;
  image?: { url: string; width?: number; height?: number };
  /** `og:locale` when the CMS sets none. Defaults to the site's content language. */
  locale?: string;
}

export const metadataFormatter = (
  data: PageDetailSeoFragment | ConcertPageSeoFragment | undefined | null,
  siteMetadata: SiteMetadata,
  slug: string,
  fallback: MetadataFallback = {},
  /** The site's content language, the last fallback for `og:locale`. */
  contentLanguage: string = getContentLanguage(),
): Metadata => {
  const title = metaTitleFormatter(data, siteMetadata);
  const base = siteMetadata?.base_url || "https://example.com";

  const description =
    data?.seo?.description || fallback.description || siteMetadata?.description || "";

  const url = new URL(slug, base);
  const currentUrl = slug === "homepage" ? base : url.href;
  const canonical = data ? currentUrl : undefined;

  const tag = (attribute: "property" | "name", value: string) =>
    data?._seoMetaTags.find((tags) => tags?.attributes?.[attribute] === value)?.content ||
    undefined;

  const cmsImage = tag("property", "og:image");
  const image = cmsImage ? { url: cmsImage, width: 1200, height: 900 } : fallback.image;

  return metadataSchema.parse({
    title,
    description,
    metadataBase: new URL(base),
    alternates: {
      canonical,
    },
    openGraph: {
      title: tag("property", "og:title") ?? title,
      description: tag("property", "og:description") ?? description,
      url: currentUrl,
      siteName: siteMetadata?.title || title,
      // Every CMS page is published as an article.
      type: "article",
      images: image ? [image] : [],
      locale: tag("property", "og:locale") ?? fallback.locale ?? contentLanguage,
    },
    twitter: {
      card: "summary_large_image",
      title: tag("name", "twitter:title") ?? title,
      description: tag("name", "twitter:description") ?? description,
      images: [tag("name", "twitter:image") ?? image?.url].filter((item): item is string => !!item),
    },
  });
};
