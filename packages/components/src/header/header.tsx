import type { ImageSchema } from "@mono/data";
import { Image } from "@mono/next-js";
import classNames from "classnames";
import { type ReactNode } from "react";

import visuallyHidden from "../styles/visuallyHidden.module.css";
import styles from "./styles.module.css";

interface Props {
  className?: string;
  tag?: "header" | "section";
  title?: string;
  body?: ReactNode;
  cover?: ImageSchema;
}

export const Header = ({ title, className, body, cover, tag = "header" }: Props) => {
  const Tag = tag;
  return (
    <Tag
      className={classNames(className, styles.header, {
        [`${styles.withImage}`]: cover?.url,
        [`${styles.withBody}`]: body,
      })}
    >
      <div className={classNames(styles.headerContent)}>
        {title && (
          <h1
            className={classNames({
              [`${visuallyHidden.visuallyHidden}`]: body ?? (body && cover?.url),
            })}
          >
            {title}
          </h1>
        )}
        {body}
      </div>
      {cover?.url && (
        <div className={classNames(styles.headerImageWrapper)}>
          <Image
            className={classNames(styles.headerImage)}
            alt={cover.title}
            src={cover.url}
            width={cover.width ?? 100}
            height={cover.height ?? 100}
            loading="eager"
          />
          <div className={classNames(styles.background)} />
        </div>
      )}
    </Tag>
  );
};
