import type { NextRequest } from "next/server.js";

import { refreshContent } from "../refreshContent";

/** In seconds. Leaves time to rebuild every page. */
export const maxDuration = 60;

/**
 * Called every night by the cron job in vercel.json, as pages change without a
 * change in the CMS: a concert that has been played moves to the archive.
 * Vercel sends the value of CRON_SECRET, which Terraform sets to the
 * REVALIDATE_SECRET.
 */
export const GET = (request: NextRequest) => refreshContent(request);
