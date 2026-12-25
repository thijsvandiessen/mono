import { createHash, timingSafeEqual } from "node:crypto";

import { env, logger } from "@mono/utils";
import { revalidateTag } from "next/cache.js";
import { type NextRequest, NextResponse, after } from "next/server.js";

import { siteConfig } from "../../../site.config";
import sitemap from "../sitemap";

/* Refreshed first, and also when the list of pages can't be loaded. */
const mainPages = ["/", "/concerten", "/concert-archief"];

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

const getPaths = async () => {
  try {
    const paths = (await sitemap()).map(({ url }) => new URL(url).pathname);
    return [...new Set([...mainPages, ...paths])];
  } catch (error) {
    logger.error("Loading the list of pages to warm failed", error);
    return mainPages;
  }
};

/*
 * A stale page is rebuilt when someone visits it, and that visitor still gets
 * the old one. Visit every page here, so no real visitor has to. One at a time,
 * as DatoCMS limits the number of requests per second.
 */
const warmPages = async (origin: string) => {
  for (const path of await getPaths()) {
    try {
      const response = await fetch(new URL(path, origin), { cache: "no-store" });
      // Read to the end, so the connection is released.
      await response.arrayBuffer();
      if (!response.ok) logger.error(`Warming ${path} failed with status ${response.status}`);
    } catch (error) {
      logger.error(`Warming ${path} failed`, error);
    }
  }
};

/* Vercel calls a cron job on its own domain, which can be closed to visitors. */
const getOrigin = ({ nextUrl }: NextRequest) =>
  nextUrl.hostname.endsWith(".vercel.app") ? siteConfig.url : nextUrl.origin;

/**
 * Marks all CMS content as stale and rebuilds every page. Only for requests with
 * the header `Authorization: Bearer <REVALIDATE_SECRET>`.
 */
export const refreshContent = (request: NextRequest) => {
  if (!isAuthorized(request)) {
    return NextResponse.json({ revalidated: false }, { status: 401 });
  }

  revalidateTag("site-content", "max");

  // Runs after the response, when the tag above has been marked as stale.
  after(() => warmPages(getOrigin(request)));

  return NextResponse.json({ revalidated: true });
};
