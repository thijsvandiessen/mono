import path from "node:path";

import { drawPoster, getPosterSpec, posterHeight, posterWidth } from "@mono/components";
import { getConcertPage } from "@mono/data";
import { GlobalFonts, createCanvas } from "@napi-rs/canvas";

import { siteConfig } from "../../../../../site.config";

// Google recommends event images of at least 720 pixels wide.
const width = 1200;
const fontFamily = "poster";

interface Context {
  params: Promise<{ slug: string }>;
}

/** The generated poster of a concert, for search engines, social media and the concert page. */
export async function GET(_request: Request, { params }: Context): Promise<Response> {
  const { slug } = await params;
  const { data: concert, error } = await getConcertPage({ slug });
  // Not a 404 when the CMS can't be reached, or search engines would drop the image.
  if (error) return new Response(null, { status: 503 });

  const spec = concert ? await getPosterSpec(concert, siteConfig) : undefined;
  if (!spec) return new Response(null, { status: 404 });

  if (!GlobalFonts.has(fontFamily)) {
    GlobalFonts.registerFromPath(
      path.join(process.cwd(), "public/fonts/dm-sans-bold.woff2"),
      fontFamily,
    );
  }

  const scale = width / posterWidth;
  const canvas = createCanvas(width, Math.round(posterHeight * scale));
  const context = canvas.getContext("2d");
  context.scale(scale, scale);
  drawPoster(context, spec, fontFamily);

  return new Response(new Uint8Array(await canvas.encode("jpeg", 90)), {
    headers: {
      "Content-Type": "image/jpeg",
      // Short, as the title, date or venue can still change in the CMS.
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
