import { Body } from "@mono/components";
import { getGeneralInfo, getSiteMetadata } from "@mono/data";
import React, { type ReactNode } from "react";

import { siteConfig } from "../../site.config";

interface Props {
  children: ReactNode;
}

const RootLayout = async ({ children }: Props) => {
  const { data } = await getGeneralInfo();
  const { data: metadata } = await getSiteMetadata();

  return (
    <html lang={siteConfig.languageTag}>
      <Body
        navigationData={data}
        metadata={metadata}
        theme={siteConfig.theme}
        logo={siteConfig.logo}
      >
        {children}
      </Body>
    </html>
  );
};

export default RootLayout;
