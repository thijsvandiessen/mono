"use client";

import type { NavigationItem } from "@mono/data";
import { useEscapeKey, useOutsideClick } from "@mono/hooks";
import classNames from "classnames";
import React, {
  type FocusEvent,
  type PointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { NavigationSubMenuItem } from "../navigationSubMenuItem/index.js";
import type { SubMenuProps } from "./navigationSubMenu.types.js";

import styles from "./styles.module.scss";

// Grace period before a hover-opened menu closes, so a pointer that briefly
// leaves the menu (e.g. moving diagonally to an item) doesn't lose it.
const CLOSE_DELAY_MS = 200;

/**
 * - "hover": opened by a mouse hovering it, closes when the mouse leaves.
 * - "pinned": opened by a click, tap or keyboard, stays open until dismissed.
 */
type OpenState = "closed" | "hover" | "pinned";

export const NavigationSubMenu = ({ label, item }: SubMenuProps) => {
  const submenu = JSON.parse(item) as NavigationItem[];
  const [state, setState] = useState<OpenState>("closed");
  const visible = state !== "closed";
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const cancelClose = () => clearTimeout(closeTimer.current);
  const close = () => {
    cancelClose();
    setState("closed");
  };

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const ref = useOutsideClick<HTMLLIElement>(close);
  useEscapeKey(() => {
    if (!visible) return;
    close();
    buttonRef.current?.focus();
  });

  const hasItems = (submenu?.length ?? 0) > 0;

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !hasItems) return;
    cancelClose();
    setState((current) => (current === "closed" ? "hover" : current));
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || state !== "hover") return;
    cancelClose();
    closeTimer.current = setTimeout(() => setState("closed"), CLOSE_DELAY_MS);
  };

  const handleClick = () => {
    cancelClose();
    // A click on a menu the mouse just opened keeps it open rather than
    // toggling it shut under the cursor.
    setState((current) => (current === "pinned" ? "closed" : "pinned"));
  };

  const handleBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    if (state === "pinned") close();
  };

  if (!label) return null;

  return (
    // Hover and focus-leave only add to the button, which is the keyboard and screen-reader control.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <li
      className={classNames(styles.listItem)}
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
    >
      <button
        ref={buttonRef}
        className={classNames(styles.button, "text-large")}
        disabled={!hasItems}
        type="button"
        aria-expanded={visible}
        aria-controls={visible ? listId : undefined}
        onClick={handleClick}
      >
        {label}
      </button>
      {visible && (
        <>
          <ul id={listId} className={classNames(styles.list)}>
            {submenu?.map((subItem) => (
              <NavigationSubMenuItem
                key={subItem.id}
                slug={subItem.slug}
                label={subItem.label}
                onClick={close}
              />
            ))}
          </ul>
          <div className={classNames(styles.arrow)} />
        </>
      )}
    </li>
  );
};
