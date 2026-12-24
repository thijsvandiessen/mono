import { ConcertPage, getConcertMetadata } from "@mono/components";
import { viewport } from "@mono/utils";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "../../../../site.config";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string[] | undefined }>;
}

/*
 * Without this function Next.js renders the concert again on every visit. The empty
 * list renders each concert on its first visit and then serves it from the cache.
 */
export const generateStaticParams = () => [];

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
