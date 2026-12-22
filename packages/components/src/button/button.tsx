import { Link } from "@mono/next-js";
import classNames from "classnames";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import visuallyHidden from "../styles/visuallyHidden.module.css";
import styles from "./styles.module.css";

export interface Props {
  className?: string;
  href?: string;
  children: ReactNode;
  target?: "_blank";
  rel?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  suffix?: string;
  variant?: "primary" | "secondary" | "tertiary";
}

export const Button = ({
  className,
  href = "",
  children,
  target,
  rel,
  leftIcon,
  rightIcon,
  suffix,
  variant = "primary",
}: Props) => {
  const t = useTranslations("Button");

  return (
    <Link
      className={classNames(className, styles.button, styles[variant], "text-small")}
      href={href}
      target={target}
      rel={rel}
    >
      {leftIcon}
      {children && (
        <span>
          {children}
          {suffix && (
            <>
              {" "}
              <span className={styles.suffix}>{suffix}</span>
            </>
          )}
          {/* Screen reader users are told up front that the link leaves this tab. */}
          {target === "_blank" && (
            <span className={visuallyHidden.visuallyHidden}>{t("opensInNewTab")}</span>
          )}
        </span>
      )}
      {rightIcon}
    </Link>
  );
};
