import type { Concert } from "@mono/data";
import classNames from "classnames";
import type { ReactNode } from "react";

import { ConcertListItem } from "../concertListItem/index.js";
import { ConcertRegisterItem } from "../concertRegisterItem/index.js";

import styles from "./styles.module.css";

export interface ConcertsProps {
  title: string;
  concerts: Concert[];
  emptyMessage: string;
  footer?: ReactNode;
  /** `register` has a large date and a ticket button per concert, `timeline` a line beside them. */
  variant?: "timeline" | "register";
}

export const Concerts = ({
  title,
  concerts,
  emptyMessage,
  footer,
  variant = "timeline",
}: ConcertsProps) => (
  <div className={classNames(styles.concerts)}>
    <h2
      className={classNames(styles.header, {
        [`${styles.registerHeader}`]: variant === "register",
      })}
    >
      {title}
    </h2>
    {concerts.length > 0 ? (
      concerts.map((concert, index) =>
        variant === "register" ? (
          <ConcertRegisterItem key={concert.id} data={concert} />
        ) : (
          <ConcertListItem key={concert.id} data={concert} isLast={concerts.length - 1 === index} />
        ),
      )
    ) : (
      <p className={styles.text}>{emptyMessage}</p>
    )}
    {footer}
  </div>
);
