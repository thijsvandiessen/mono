import { type Env, parseEnv } from "./envSchema.js";

/*
 * The only place that reads process.env. Code elsewhere calls these getters, or
 * better, takes the value as an argument, so tests pass values in instead of
 * stubbing the environment.
 *
 * Every variable is read as a literal `process.env.NAME`: Next.js inlines
 * NEXT_PUBLIC_ variables into browser bundles only when they are written out in
 * full. The getters read on every call, so a value set later (as withSiteConfig
 * does for the content language) is picked up.
 */
export const env = {
  /** Overrides the DatoCMS GraphQL endpoint, to run against a local mock backend. */
  datocmsGraphqlUrl: () => process.env.NEXT_PUBLIC_DATOCMS_GRAPHQL_URL,
  datocmsReadonlyToken: () => process.env.NEXT_PUBLIC_DATOCMS_READONLY_TOKEN,
  /** Language tag of the site's content, set by withSiteConfig from the site config. */
  contentLanguage: () => process.env.NEXT_PUBLIC_CONTENT_LANGUAGE,
  googleMapsApiKey: () => process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  googleMapsMapId: () => process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID,
  algoliaApplicationId: () => process.env.ALGOLIA_APPLICATION_ID,
  algoliaApiKey: () => process.env.ALGOLIA_API_KEY,
  algoliaIndexName: () => process.env.ALGOLIA_INDEX_NAME,
  /** Server only: the secret the DatoCMS webhook sends to the revalidate route. */
  revalidateSecret: () => process.env.REVALIDATE_SECRET,
  firebaseApiKey: () => process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  firebaseAuthDomain: () => process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  firebaseProjectId: () => process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  firebaseStorageBucket: () => process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  firebaseMessagingSenderId: () => process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  firebaseAppId: () => process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  cloudflareAnalyticsToken: () => process.env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN,
  /** Server only: the Firebase service account. */
  firebaseClientEmail: () => process.env.client_email,
  firebasePrivateKey: () => process.env.private_key,
  /** Server only: sends the RSVP confirmation. */
  sendgridApiKey: () => process.env.SENDGRID_API_KEY,
  mailFrom: () => process.env.MAIL_FROM,
  /** Server only: the account that may open brullop's admin page. */
  adminEmail: () => process.env.ADMIN_EMAIL,
  /** Server only: brullop's guest codes, separated by commas. */
  inviteCodes: () => process.env.INVITE_CODES,
};

/**
 * Sets the content language for server code in this process, unless it is set
 * already, and returns the language that applies.
 */
export const setDefaultContentLanguage = (languageTag: string): string => {
  process.env.NEXT_PUBLIC_CONTENT_LANGUAGE ??= languageTag;
  return process.env.NEXT_PUBLIC_CONTENT_LANGUAGE;
};

/** Every variable `envSchema` knows, as the environment has them now. */
const readEnv = (): Record<keyof Env, string | undefined> => ({
  NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: env.datocmsReadonlyToken(),
  NEXT_PUBLIC_DATOCMS_GRAPHQL_URL: env.datocmsGraphqlUrl(),
  NEXT_PUBLIC_CONTENT_LANGUAGE: env.contentLanguage(),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: env.googleMapsApiKey(),
  NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID: env.googleMapsMapId(),
  ALGOLIA_APPLICATION_ID: env.algoliaApplicationId(),
  ALGOLIA_API_KEY: env.algoliaApiKey(),
  ALGOLIA_INDEX_NAME: env.algoliaIndexName(),
  REVALIDATE_SECRET: env.revalidateSecret(),
  NEXT_PUBLIC_FIREBASE_API_KEY: env.firebaseApiKey(),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: env.firebaseAuthDomain(),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: env.firebaseProjectId(),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: env.firebaseStorageBucket(),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: env.firebaseMessagingSenderId(),
  NEXT_PUBLIC_FIREBASE_APP_ID: env.firebaseAppId(),
  NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN: env.cloudflareAnalyticsToken(),
  client_email: env.firebaseClientEmail(),
  private_key: env.firebasePrivateKey(),
  SENDGRID_API_KEY: env.sendgridApiKey(),
  MAIL_FROM: env.mailFrom(),
  ADMIN_EMAIL: env.adminEmail(),
  INVITE_CODES: env.inviteCodes(),
});

/**
 * Checks the environment against `envSchema` and throws with every problem
 * listed. withSiteConfig calls it, so `next dev`, `next build` and `next start`
 * refuse to run a wrongly configured app.
 */
export const validateEnv = (): Env => parseEnv(readEnv());
