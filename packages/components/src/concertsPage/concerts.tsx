import type { Concert } from "@mono/data";
import classNames from "classnames";
import type { ReactNode } from "react";

import { ConcertListItem } from "../concertListItem/index.js";

import styles from "./styles.module.scss";

export interface ConcertsProps {
  title: string;
  concerts: Concert[];
  emptyMessage: string;
  footer?: ReactNode;
}

export const Concerts = ({ title, concerts, emptyMessage, footer }: ConcertsProps) => (
  <div className={classNames(styles.concerts)}>
    <h2 className={styles.header}>{title}</h2>
    {concerts.length > 0 ? (
      concerts.map((concert, index) => (
        <ConcertListItem key={concert.id} data={concert} isLast={concerts.length - 1 === index} />
      ))
    ) : (
      <p className={styles.text}>{emptyMessage}</p>
    )}
    {footer}
  </div>
);
