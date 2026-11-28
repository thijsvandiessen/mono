import { Client, fetchExchange, mapExchange } from "@urql/core";
import { retryExchange } from "@urql/exchange-retry";

import cacheExchange from "./cacheExchange.js";
import { linkConfig } from "./linkConfig.js";
import { retryExchangeOptions } from "./retryExchange.js";

export const client = new Client({
  url: linkConfig.url,
  exchanges: [
    cacheExchange,
    retryExchange(retryExchangeOptions),
    mapExchange({
      onError(error) {
        console.log(error);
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
});
