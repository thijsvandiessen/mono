import { withSiteConfig } from "@mono/next-js/config";

import { siteConfig } from "./site.config";

export default withSiteConfig(siteConfig, {
  // A native module, which can't be bundled.
  serverExternalPackages: ["@napi-rs/canvas"],
});
