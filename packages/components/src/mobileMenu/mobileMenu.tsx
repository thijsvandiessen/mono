"use client";

import type { NavigationData } from "@mono/data";
import { useDimensions, useHrefClick } from "@mono/hooks";
import classNames from "classnames";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Cross, Hamburger } from "../icons/index.js";
import { MobileMenuItems } from "../mobileMenuItems/index.js";

import styles from "./styles.module.scss";

export const MobileMenu = ({ escapedMenuString }: { escapedMenuString: string }) => {
  const t = useTranslations("MobileMenu");
  const general = JSON.parse(escapedMenuString) as NavigationData;
  const [open, setOpen] = useState(false);
  useHrefClick(() => setOpen(false));
  const { width } = useDimensions();

  const handleClick = () => {
    setOpen(!open);
  };

  useEffect(() => {
    if (width < 768) {
      globalThis.document.body.classList.toggle("noscroll", open);
    } else {
      globalThis.document.body.classList.remove("noscroll");
    }
  }, [open, width]);

  return (
    <div className={classNames(styles.root)}>
      <button
        className={classNames(styles.menuButton)}
        type="button"
        onClick={handleClick}
        aria-label={t("open")}
      >
        <Hamburger className={classNames(styles.menuIcon)} />
      </button>
      {open && (
        <div className={classNames(styles.overlay)}>
          <div className={classNames(styles.heading)}>
            <button
              className={classNames(styles.menuButton)}
              type="button"
              onClick={handleClick}
              aria-label={t("close")}
            >
              <Cross className={classNames(styles.menuIcon)} />
            </button>
          </div>
          <MobileMenuItems general={general} />
        </div>
      )}
    </div>
  );
};
