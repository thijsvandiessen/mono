import classNames from "classnames";

import styles from "./styles.module.css";

export const SoundOff = ({ className }: { className?: string }) => (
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
      d="m16.5 9.5 5 5m0-5-5 5"
    />
  </svg>
);
