import type { NextRequest } from "next/server.js";

import { refreshContent } from "../refreshContent";

/** In seconds. Leaves time to rebuild every page. */
export const maxDuration = 60;

/** Called by a DatoCMS webhook when content changes. */
export const POST = (request: NextRequest) => refreshContent(request);
