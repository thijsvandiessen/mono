import React from "react";

import { Form } from "../components/form";
import type { FormElements } from "../components/input";
import { GroupInput } from "./groupInput";

import styles from "./form.module.scss";

interface Props {
  data: any;
  onSuccess: string;
}

export const ContactForm: React.FC<Props> = ({ data, onSuccess }) => {
  const formGroups: [FormElements[]] = [
    [
      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: true,
          type: "text",
          id: React.useId(),
          name: "name",
          label: "Mijn naam is:",
          autoComplete: "name",
          defaultValue: data?.name ?? data?.invite_name,
        },
      },

      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: true,
          type: "text",
          id: React.useId(),
          name: "code",
          label: "Wat is de code?",
          defaultValue: data?.code,
        },
      },
    ],
  ];
  return (
    <Form existingData={data} successPage={onSuccess} className={styles.form || ""}>
      {formGroups.map((group) => (
        <GroupInput key={group[0]?.id} group={group} />
      ))}
    </Form>
  );
};
