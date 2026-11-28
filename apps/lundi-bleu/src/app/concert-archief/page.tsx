import type { Metadata, Viewport } from "next";
import { ConcertArchivePage } from "@mono/components";
import { getPageSeo } from "@mono/data";
import { viewport } from "@mono/utils";

const pageSlug = "concert-archief";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPageSeo({ slug: pageSlug });
  return data;
}

export const generateViewport = (): Viewport => viewport;

const Page = () => <ConcertArchivePage slug={pageSlug} />;

export default Page;
