import { env } from "@mono/utils";
import instantsearch from "instantsearch.js";
import type Client from "instantsearch.js/es/lib/InstantSearch.js";

import { searchClient } from "./searchClient.js";

const indexName = env.algoliaIndexName();
if (!indexName) throw new Error("Missing Algolia index name");

export const instantsearchClient: Client = instantsearch({
  indexName,
  searchClient,
});
