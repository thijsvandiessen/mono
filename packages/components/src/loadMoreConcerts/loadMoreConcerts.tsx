"use client";

import { ConcertListItem } from "../concertListItem/index.js";
import React from "react";
import buttonStyles from "../button/styles.module.scss";
import classNames from "classnames";
import styles from "./styles.module.scss";
import { useLoadMoreConcerts } from "@mono/hooks";
import { useTranslations } from "next-intl";

export interface Props {
  initialSkip: number;
  numberOfConcerts: number;
}

export const LoadMoreConcerts = ({ initialSkip, numberOfConcerts }: Props) => {
  const t = useTranslations("LoadMoreConcerts");
  const { concerts, failed, retry, ref } = useLoadMoreConcerts({
    initialSkip,
    numberOfConcerts,
  });

  return (
    <>
      {concerts.map((concert, index) => {
        if (!concert?.id) return;
        return (
          <ConcertListItem key={concert.id} data={concert} isLast={concerts.length - 1 === index} />
        );
      })}

      {numberOfConcerts ? (
        <div ref={ref} className={styles.numberOfConcerts}>
          <p className="text-small">
            {t("progress", { shown: concerts.length + initialSkip, total: numberOfConcerts })}
          </p>
          {failed && (
            <div role="alert">
              <p className="text-small">{t("error")}</p>
              <button
                type="button"
                className={classNames(buttonStyles.button, buttonStyles.secondary, "text-small")}
                onClick={retry}
              >
                {t("retry")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-small">...</p>
      )}
    </>
  );
};
