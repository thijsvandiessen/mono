import { env } from "@mono/utils";
import { liteClient } from "algoliasearch/lite";
type Client = ReturnType<typeof liteClient>;

const appId = env.algoliaApplicationId();
const apiKey = env.algoliaApiKey();
if (!appId || !apiKey) throw new Error("Missing Algolia credentials");

export const searchClient: Client = liteClient(appId, apiKey);
