import { type Locale, locales, messages } from "@mono/components";
import { type SiteTheme, themeToCss } from "@mono/site-config";
import type { Preview } from "@storybook/react-vite";
import { NextIntlClientProvider } from "next-intl";

import { siteConfig as example } from "../../example/site.config";
import { siteConfig as lundiBleu } from "../../lundi-bleu/site.config";
import { siteConfig as vandiessen } from "../../vandiessen/site.config";

const themes: Record<string, SiteTheme> = {
  "lundi-bleu": lundiBleu.theme,
  example: example.theme,
  vandiessen: vandiessen.theme,
};

const preview: Preview = {
  parameters: {
    // Same rule set as the e2e scans in e2e/support/axe.ts: WCAG 2.2 level A and AA.
    a11y: {
      options: {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    locale: {
      description: "Language of the component texts",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [...locales],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Site theme (colors and fonts)",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: Object.keys(themes),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: "nl",
    theme: "lundi-bleu",
  },
  decorators: [
    (Story, { globals }) => {
      const locale = (globals.locale ?? "nl") as Locale;
      const theme = themes[globals.theme as string] ?? lundiBleu.theme;
      return (
        <NextIntlClientProvider
          locale={locale}
          timeZone="Europe/Amsterdam"
          messages={messages[locale]}
        >
          <style>{themeToCss(theme)}</style>
          <Story />
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
