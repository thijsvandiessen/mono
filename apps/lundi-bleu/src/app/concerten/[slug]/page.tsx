import { ConcertPage, getConcertMetadata } from "@mono/components";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "../../../../site.config";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return getConcertMetadata({ slug, siteConfig });
}

export const generateViewport = (): Viewport => viewport;

const Page = async ({ params }: PageProps) => {
  const { slug } = await params;
  return <ConcertPage slug={slug} siteConfig={siteConfig} />;
};

export default Page;
