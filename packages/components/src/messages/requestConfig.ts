import type { SiteConfig } from "@mono/site-config";
import { getRequestConfig } from "next-intl/server";

import { messages } from "./index.js";

/**
 * The next-intl request config of a site without i18n routing: the whole site
 * uses the locale and time zone from its `site.config.ts`.
 *
 * ```ts
 * // src/i18n/request.ts
 * export default createRequestConfig(siteConfig);
 * ```
 *
 * A site that needs its own texts writes the `getRequestConfig` call itself
 * and merges them into `messages[siteConfig.locale]`.
 */
export const createRequestConfig = ({
  locale,
  timeZone,
}: Pick<SiteConfig, "locale" | "timeZone">) =>
  getRequestConfig(() => ({ locale, timeZone, messages: messages[locale] }));
