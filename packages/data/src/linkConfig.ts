import { env } from "@mono/utils";

const defaultUrl = "https://graphql.datocms.com";

/*
 * The endpoint can be overridden so the apps can run against a local mock
 * backend (see e2e/mock-server) instead of DatoCMS. It is a NEXT_PUBLIC_
 * variable because some queries are also executed in the browser.
 */
const getUrl = () => {
  return env.datocmsGraphqlUrl() || defaultUrl;
};

/*
 * Language tag of the site's content, sent with every request. withSiteConfig
 * from @mono/next-js sets NEXT_PUBLIC_CONTENT_LANGUAGE to the language tag in
 * the app's site.config.ts.
 */
export const getContentLanguage = () => env.contentLanguage() || "nl-NL";

export const linkConfig = {
  url: getUrl(),
  headers: {
    "Content-Language": getContentLanguage(),
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${env.datocmsReadonlyToken()}`,
    "X-Exclude-Invalid": "true",
    "X-Cache-Tags": "true",
  },
};
