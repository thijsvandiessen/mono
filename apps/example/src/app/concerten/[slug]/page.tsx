import { ConcertPage, getConcertMetadata } from "@mono/components";
import type { Metadata, Viewport } from "next";
import { viewport } from "@mono/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return getConcertMetadata({ slug });
}

export const generateViewport = (): Viewport => viewport;

const Page = async ({ params }: PageProps) => {
  const { slug } = await params;
  return <ConcertPage slug={slug} />;
};

export default Page;
