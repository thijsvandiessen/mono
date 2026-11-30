import { siteConfig } from "../../site.config";

/* The site is a single page. */
export default function sitemap() {
  return [{ url: `${siteConfig.url}/` }];
}
