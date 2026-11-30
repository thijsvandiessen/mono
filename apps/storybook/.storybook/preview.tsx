// Components ship no theme, so the stories use Lundi Bleu's (its fonts come from
// staticDirs in main.ts). Without one the a11y panel checks the wrong colours.
import "../../lundi-bleu/src/app/theme.css";
import { type Locale, locales, messages } from "@mono/components";
import type { Preview } from "@storybook/react-vite";
import { NextIntlClientProvider } from "next-intl";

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
  },
  initialGlobals: {
    locale: "nl",
  },
  decorators: [
    (Story, { globals }) => {
      const locale = (globals.locale ?? "nl") as Locale;
      return (
        <NextIntlClientProvider
          locale={locale}
          timeZone="Europe/Amsterdam"
          messages={messages[locale]}
        >
          <Story />
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
