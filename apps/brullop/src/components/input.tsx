import React from "react";

import { InputFalse } from "./inputFalse";

import styles from "./input.module.scss";

type InputType = "text" | "email" | "number" | "checkbox" | "password" | "textarea" | "hidden";

export interface InputField {
  type: InputType;
  required: boolean;
  name: string;
  id: string;
  label: string;
  autoComplete?: string;
  defaultValue?: string;
  defaultChecked?: boolean;
  value?: string;
  placeHolder?: string;
  pattern?: string;
  title?: string;
}

export type FormElements = {
  type: "input" | "heading" | "select" | "paragraph";
  visible?: boolean;
  id: string;
  inputField?: InputField;
  message?: string;
  options?: string[];
};

export const Input: React.FC<InputField> = (props) => {
  if (props.type === "hidden") {
    return <input {...props} />;
  }

  return (
    <fieldset className={styles.field}>
      <label className={styles.label} htmlFor={props.id}>
        {props.label}
      </label>
      {props.type === "checkbox" && <InputFalse {...props} />}
      {props.type === "textarea" ? (
        <textarea className={styles.input} {...props} />
      ) : (
        <input className={styles.input} {...props} />
      )}
    </fieldset>
  );
};
