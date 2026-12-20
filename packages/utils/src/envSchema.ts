import { z } from "zod";

/* An empty variable counts as not set, as `FOO=` in a .env file is meant to be. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const languageTag = z.string().refine((value) => {
  try {
    return Intl.getCanonicalLocales(value).length === 1;
  } catch {
    return false;
  }
}, "Expected a BCP 47 language tag, such as nl-NL");

/**
 * The environment variables the apps read. A wrongly configured app stops at
 * start-up with every problem listed, instead of failing later on a request.
 */
export const envSchema = z.object({
  NEXT_PUBLIC_DATOCMS_READONLY_TOKEN: z
    .string("Set the DatoCMS read-only API token")
    .trim()
    .min(1, "Set the DatoCMS read-only API token"),
  NEXT_PUBLIC_DATOCMS_GRAPHQL_URL: optional(z.url()),
  NEXT_PUBLIC_CONTENT_LANGUAGE: optional(languageTag),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID: optional(z.string()),
  ALGOLIA_APPLICATION_ID: optional(z.string()),
  ALGOLIA_API_KEY: optional(z.string()),
  ALGOLIA_INDEX_NAME: optional(z.string()),
  REVALIDATE_SECRET: optional(z.string().min(32, "Use at least 32 characters")),
});

export type Env = z.infer<typeof envSchema>;

/** Checks the given variables against `envSchema`, and throws with every problem listed. */
export const parseEnv = (source: Record<string, string | undefined>): Env => {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
};
