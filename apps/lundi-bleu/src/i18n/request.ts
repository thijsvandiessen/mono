import { messages } from "@mono/components";
import { getRequestConfig } from "next-intl/server";

import { locale, timeZone } from "./config";

/*
 * next-intl request config, without i18n routing: the whole site uses one
 * locale. Merge site-specific overrides into `messages` here when needed.
 */
export default getRequestConfig(() => ({
  locale,
  timeZone,
  messages: messages[locale],
}));
