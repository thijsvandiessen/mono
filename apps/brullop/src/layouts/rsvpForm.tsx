import React from "react";

import { Form } from "../components/form";
import type { FormElements } from "../components/input";
import { GroupInput } from "./groupInput";

import styles from "./form.module.scss";

interface Props {
  data: any;
  onSuccess: string;
}

export const RsvpForm: React.FC<Props> = ({ data, onSuccess }) => {
  const formGroups: FormElements[][] = [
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
        type: "paragraph",
        id: React.useId(),
        message:
          "En ik wil bij deze mijn al dan niet aanwezigheid en details opgeven voor onze bruiloft.",
      },
      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: false,
          type: "textarea",
          id: React.useId(),
          name: "reisgezelschap",
          label: "(En mijn keuzes gelden ook voor de volgende personen):",
          defaultValue: data?.dieet,
        },
      },
    ],
    [
      {
        type: "heading",
        id: React.useId(),
        message: "RSVP",
      },

      {
        type: "paragraph",
        id: React.useId(),
        message:
          "Onder het menu 'informatie' (de knop op het hoofdmenu) ziet u voor welke bruiloftonderdelen u bent uitgenodigd.",
      },
      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: false,
          type: "textarea",
          id: React.useId(),
          name: "aanwezigheid",
          label: "Bijzonderheden over jullie aanwezigheid",
          defaultValue: data?.dieet,
        },
      },
    ],
    [
      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: false,
          type: "textarea",
          id: React.useId(),
          name: "dieet",
          label:
            "Ik / wij hebben de volgende allergieën/ dieetbeperkingen waar rekening mee gehouden moet worden in het menu",
          defaultValue: data?.dieet,
        },
      },
      {
        type: "input",
        id: React.useId(),
        inputField: {
          required: false,
          type: "textarea",
          id: React.useId(),
          name: "vervoer",
          label: "Hoe komen jij/jullie naar Brunico",
          defaultValue: data?.vervoer,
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
