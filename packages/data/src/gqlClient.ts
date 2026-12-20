import { logger } from "@mono/utils";
import { Client, fetchExchange, mapExchange } from "@urql/core";
import { retryExchange } from "@urql/exchange-retry";
import { cache } from "react";

import cacheExchange from "./cacheExchange.js";
import { linkConfig } from "./linkConfig.js";
import { retryExchangeOptions } from "./retryExchange.js";

/*
 * One client, and so one graphcache, per page render. A client shared by the
 * whole server process answers later renders from memory, without a fetch.
 * Next.js then sees neither `revalidate` nor the tag below, and keeps the old
 * page for a year. Between renders, the Next.js data cache holds the responses.
 */
const getClient = cache(
  () =>
    new Client({
      url: linkConfig.url,
      exchanges: [
        cacheExchange,
        retryExchange(retryExchangeOptions),
        mapExchange({
          onError(error) {
            logger.error(error);
          },
        }),
        fetchExchange,
      ],
      fetchOptions: () => ({
        headers: linkConfig.headers,
        next: {
          revalidate: 3600,
          tags: ["site-content"],
        },
      }),
      suspense: true,
    }),
);

export const client: Pick<Client, "query"> = {
  query: (...args) => getClient().query(...args),
};
