import { ConcertsPage } from "@mono/components";
import { getPageSeo } from "@mono/data";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "../../../site.config";

const pageSlug = "concerten";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPageSeo({
    slug: pageSlug,
    fallback: { locale: siteConfig.languageTag },
  });
  return data;
}

export const generateViewport = (): Viewport => viewport;

const Page = () => <ConcertsPage archiveUrl="/concert-archief" />;

export default Page;
