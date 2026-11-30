import type { NavigationData, SiteMetadata } from "@mono/data";
import type { SiteLogo, SiteTheme } from "@mono/site-config";
import { NextIntlClientProvider } from "next-intl";
import React, { type ReactNode } from "react";

import { DefaultLayout } from "../defaultLayout/index.js";
import { SiteThemeStyle } from "../siteThemeStyle/index.js";

import styles from "./styles.module.scss";

interface Props {
  children: ReactNode;
  navigationData: NavigationData;
  metadata: SiteMetadata;
  /** The site's theme, `siteConfig.theme`. */
  theme: SiteTheme;
  /** Logo in the navigation, usually `siteConfig.logo`. */
  logo?: SiteLogo;
}

export const Body = ({ children, navigationData, metadata, theme, logo }: Props) => (
  <body className={styles.root}>
    <SiteThemeStyle theme={theme} />
    {/* In a server component the provider inherits locale and messages from the app's i18n/request.ts. */}
    <NextIntlClientProvider>
      <DefaultLayout navigationData={navigationData} metadata={metadata} logo={logo}>
        {children}
      </DefaultLayout>
    </NextIntlClientProvider>
  </body>
);
