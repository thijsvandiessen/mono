import { ConcertsPage } from "@mono/components";
import { getPageSeo } from "@mono/data";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

const pageSlug = "concerten";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPageSeo({ slug: pageSlug });
  return data;
}

export const generateViewport = (): Viewport => viewport;

const Page = () => <ConcertsPage />;

export default Page;
