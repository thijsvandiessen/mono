import { DefaultPage } from "@mono/components";
import { getPageSeo } from "@mono/data";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "../../site.config";

const homepageSlug = "homepage";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPageSeo({
    slug: homepageSlug,
    fallback: { locale: siteConfig.languageTag },
  });
  return data;
}

export const generateViewport = (): Viewport => viewport;

const Page = () => <DefaultPage slug={homepageSlug} />;

export default Page;
