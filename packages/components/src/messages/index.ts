import "./appConfig.js";
import type { Locale } from "@mono/site-config";

import { en } from "./en.js";
import { type Messages, nl } from "./nl.js";

export { type Locale, locales } from "@mono/site-config";
export type { Messages } from "./nl.js";

/** UI texts of @mono/components per locale. */
export const messages: Record<Locale, Messages> = { nl, en };
