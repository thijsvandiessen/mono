import { createRequestConfig } from "@mono/components";

import { siteConfig } from "../../site.config";

/*
 * next-intl request config: the whole site uses the locale from
 * site.config.ts. To add site-specific texts, call getRequestConfig yourself
 * and merge them into `messages[siteConfig.locale]`.
 */
export default createRequestConfig(siteConfig);
