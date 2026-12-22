import React from "react";

import type { InputField } from "./input";

import styles from "./input.module.scss";

export const InputFalse: React.FC<InputField> = (props) => {
  return (
    <input className={styles.input} {...props} id={React.useId()} type="hidden" value="false" />
  );
};
