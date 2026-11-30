/*
 * Build-time entry point for next.config.ts. It is separate from the main
 * entry because that one is imported by client components, and next-intl's
 * plugin can only run in Node.
 */
export { customNextConfig } from "./nextConfig.js";
export { type WithSiteConfigOptions, withSiteConfig } from "./withSiteConfig.js";
