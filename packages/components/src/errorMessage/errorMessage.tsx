"use client";

import { type Logger, logger as defaultLogger } from "@mono/utils";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

type Props = {
  error: Error;
  reset: () => void;
  /** Where to report the error. Defaults to the console. */
  logger?: Logger;
};

export const ErrorMessage = ({ error, reset, logger = defaultLogger }: Props) => {
  const t = useTranslations("ErrorMessage");
  useEffect(() => {
    // Log the error to an error reporting service
    logger.error(error);
  }, [error, logger]);

  return (
    <div>
      <h2>{t("title")}</h2>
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
