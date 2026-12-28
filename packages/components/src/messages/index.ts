import "./appConfig.js";
import type { Locale } from "@mono/site-config";

import { en, errorMessage as enErrorMessage } from "./en.js";
import { type Messages, nl, errorMessage as nlErrorMessage } from "./nl.js";

export { type Locale, locales } from "@mono/site-config";
export type { Messages } from "./nl.js";

/** UI texts of @mono/components per locale. */
export const messages: Record<Locale, Messages> = { nl, en };

/** Only the texts of `ErrorMessage`, for a `global-error.tsx`: that is part of every page. */
export const errorMessages: Record<Locale, Pick<Messages, "ErrorMessage">> = {
  nl: { ErrorMessage: nlErrorMessage },
  en: { ErrorMessage: enErrorMessage },
};
