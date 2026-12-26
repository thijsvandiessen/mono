"use client";

import { type Logger, logger as defaultLogger } from "@mono/utils";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

type Props = {
  /** `digest` is set for a server error: the ID of its line in the server log. */
  error: Error & { digest?: string };
  reset: () => void;
  /** Where to report the error. Defaults to the console. */
  logger?: Logger;
};

export const ErrorMessage = ({ error, reset, logger = defaultLogger }: Props) => {
  const t = useTranslations("ErrorMessage");
  useEffect(() => {
    logger.error(error);
  }, [error, logger]);

  return (
    <div>
      <h2>{t("title")}</h2>
      {error.digest && <p>{t("reference", { digest: error.digest })}</p>}
      <button
        onClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      >
        {t("retry")}
      </button>
    </div>
  );
};
