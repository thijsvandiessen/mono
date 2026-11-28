import { customNextConfig } from "@mono/next-js";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig = customNextConfig({
  domain: "www.lundi-bleu.nl",
});

export default withNextIntl(nextConfig);
