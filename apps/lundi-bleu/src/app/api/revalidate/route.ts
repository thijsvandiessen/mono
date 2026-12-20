import { createHash, timingSafeEqual } from "node:crypto";

import { env, logger } from "@mono/utils";
import { revalidateTag } from "next/cache.js";
import { type NextRequest, NextResponse, after } from "next/server.js";

/* The prerendered pages that show CMS content. */
const pagesToWarm = ["/", "/concerten", "/concert-archief"];

const sha256 = (value: string) => createHash("sha256").update(value).digest();

const isAuthorized = (request: NextRequest) => {
  const secret = env.revalidateSecret();
  if (!secret) {
    logger.error("REVALIDATE_SECRET is not set, so every revalidate request is refused");
    return false;
  }
  // Hashed, as timingSafeEqual only compares values of the same length.
  return timingSafeEqual(
    sha256(request.headers.get("authorization") ?? ""),
    sha256(`Bearer ${secret}`),
  );
};

/*
 * A stale page is rebuilt when someone visits it, and that visitor still gets
 * the old one. Visit the main pages here, so no real visitor has to.
 */
const warmPages = (origin: string) =>
  Promise.all(
    pagesToWarm.map(async (path) => {
      try {
        const response = await fetch(new URL(path, origin), { cache: "no-store" });
        // Read to the end, so the connection is released.
        await response.arrayBuffer();
        if (!response.ok) logger.error(`Warming ${path} failed with status ${response.status}`);
      } catch (error) {
        logger.error(`Warming ${path} failed`, error);
      }
    }),
  );

/**
 * Called by a DatoCMS webhook when content changes, with the header
 * `Authorization: Bearer <REVALIDATE_SECRET>`.
 */
export function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ revalidated: false }, { status: 401 });
  }

  revalidateTag("site-content", "max");

  // Runs after the response, when the tag above has been marked as stale.
  after(() => warmPages(request.nextUrl.origin));

  return NextResponse.json({ revalidated: true });
}
