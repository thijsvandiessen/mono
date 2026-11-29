import { ConcertArchivePage } from "@mono/components";
import { getPageSeo } from "@mono/data";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "../../../site.config";

const pageSlug = "concert-archief";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPageSeo({
    slug: pageSlug,
    fallback: { locale: siteConfig.languageTag },
  });
  return data;
}

export const generateViewport = (): Viewport => viewport;

const Page = () => <ConcertArchivePage slug={pageSlug} />;

export default Page;
