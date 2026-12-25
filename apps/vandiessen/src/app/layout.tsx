import "./globals.css";
import { SiteThemeStyle } from "@mono/components";
import type { Metadata } from "next";
import { Lato } from "next/font/google";
import { type ReactNode } from "react";

import { siteConfig } from "../../site.config";

const font = Lato({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "I'm Thijs van Diessen, a creative software engineer",
  description:
    "I like to design and develop awesome user experiences and am specialized in creating scalable solutions!",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    // Listing icons here replaces the file-based ones, so add apple-icon.png explicitly.
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang={siteConfig.languageTag} className={font.variable}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <body className={font.className}>
        <SiteThemeStyle theme={siteConfig.theme} />
        {/* No NextIntlClientProvider: no client component here has texts, so next-intl stays on the server. */}
        {children}
      </body>
    </html>
  );
}
