import { Link } from "@mono/next-js";
import { slugFormatter } from "@mono/utils";
import classNames from "classnames";
import { useTranslations } from "next-intl";
import React from "react";

import styles from "./styles.module.scss";

export interface NavigationSubMenuItemProps {
  slug?: string | null;
  label?: string | null;
  onClick: () => void;
}

export const NavigationSubMenuItem = ({ slug, label, onClick }: NavigationSubMenuItemProps) => {
  const t = useTranslations("Navigation");
  if (!slug) return <li className={classNames(styles.navItem)}>{t("noLink")}</li>;
  if (!label) return <li className={classNames(styles.navItem)}>{t("noLabel")}</li>;

  return (
    <li className={classNames(styles.navItem)}>
      <Link
        className={classNames(styles.link, "text-large")}
        href={slugFormatter({ slug })}
        onClick={onClick}
      >
        {label}
      </Link>
    </li>
  );
};
