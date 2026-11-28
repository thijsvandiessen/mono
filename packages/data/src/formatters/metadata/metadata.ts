import type { Metadata } from "@mono/next-js";

import type { ConcertPageSeoFragment, PageDetailSeoFragment } from "../../generated/graphql.js";
import { metaTitleFormatter } from "../metaTitleFormatter.js";
import type { SiteMetadata } from "../siteMetadata/metadata.type.js";
import { metadataSchema } from "./schema.js";

/** Used when the CMS has no SEO description or social image for the page. */
export interface MetadataFallback {
  description?: string;
  image?: { url: string; width?: number; height?: number };
}

export const metadataFormatter = (
  data: PageDetailSeoFragment | ConcertPageSeoFragment | undefined | null,
  siteMetadata: SiteMetadata,
  slug: string,
  fallback: MetadataFallback = {},
): Metadata => {
  const title = metaTitleFormatter(data, siteMetadata);
  const base = siteMetadata?.base_url || "https://example.com";

  const defaultLocale = "nl-NL";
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
      // languages: {
      //   'en-US': '/en-US',
      //   'de-DE': '/de-DE',
      // },
    },
    // manifest: `${base}/manifest.json`, // TODO
    openGraph: {
      title: tag("property", "og:title") ?? title,
      description: tag("property", "og:description") ?? description,
      url: currentUrl,
      siteName: siteMetadata?.title || title,
      type: "article", // TODO: we only support this type at the moment
      images: image ? [image] : [],
      locale: tag("property", "og:locale") ?? defaultLocale,
    },
    twitter: {
      card: "summary_large_image",
      title: tag("name", "twitter:title") ?? title,
      description: tag("name", "twitter:description") ?? description,
      // siteId: '24982498249824892498', // TODO: we need a twitter account for this
      // creator: '@creaOrkest', // TODO: we need a twitter account for this
      // creatorId: '24982498249824892498', // TODO: we need a twitter account for this
      images: [tag("name", "twitter:image") ?? image?.url].filter((item): item is string => !!item),
    },
    // icons: {
    //   icon: [{ url: '/icon.png' }, new URL('/icon.png', 'https://example.com')], // TODO
    //   shortcut: ['/shortcut-icon.png'], // TODO
    //   apple: [
    //     { url: '/apple-icon.png' }, // TODO
    //     { url: '/apple-icon-x3.png', sizes: '180x180', type: 'image/png' }, // TODO
    //   ],
    //   other: [
    //     {
    //       rel: 'apple-touch-icon-precomposed', // TODO
    //       url: '/apple-touch-icon-precomposed.png', // TODO
    //     },
    //   ],
    // },
  });
};
