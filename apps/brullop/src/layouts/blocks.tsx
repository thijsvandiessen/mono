import classNames from "classnames";
import React from "react";

import styles from "./blocks.module.scss";

interface Props {
  columns: number;
  children: React.ReactNode;
}

export const Blocks: React.FC<Props> = ({ children, columns }) => {
  return (
    <section
      className={classNames(styles.content, {
        [styles.content__three || ""]: columns !== 2,
        [styles.content__two || ""]: columns === 2,
      })}
    >
      {children}
    </section>
  );
};
