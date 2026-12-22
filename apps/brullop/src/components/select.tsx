import React from "react";

import type { FormElements } from "./input";

import styles from "./input.module.scss";

export const Select: React.FC<FormElements> = (props) => {
  return (
    <fieldset className={styles.field}>
      <label className={styles.label} htmlFor={props.id}>
        {props?.inputField?.label}
      </label>
      <select className={styles.select} id={props.id} name="invite_name">
        <option disabled>Kies je naam</option>

        {props.options?.map((name) => (
          <option value={name} key={name}>
            {name}
          </option>
        ))}
      </select>
    </fieldset>
  );
};
