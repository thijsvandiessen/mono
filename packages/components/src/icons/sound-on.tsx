import classNames from "classnames";

import styles from "./styles.module.css";

export const SoundOn = ({ className }: { className?: string }) => (
  <svg
    className={classNames(className, styles.icon)}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width="24px"
    height="24px"
    aria-hidden="true"
  >
    <path fill="currentColor" d="M3 9v6h4l6 5V4L7 9H3z" />
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"
    />
  </svg>
);
