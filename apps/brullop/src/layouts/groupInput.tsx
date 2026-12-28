import React from "react";

import { Input } from "../components/input";
import type { FormElements } from "../components/input";
import { Select } from "../components/select";

interface Props {
  group: FormElements[];
}

export const GroupInput: React.FC<Props> = ({ group }) => {
  return (
    <>
      {group.map((item) => {
        if (item.visible === false) {
          return null;
        }

        if (item.type === "heading" && item.message) {
          return <h2 key={item.id}>{item.message}</h2>;
        }

        if (item.type === "paragraph" && item.message) {
          return <p key={item.id}>{item.message}</p>;
        }

        if (item.type === "select") {
          return <Select key={item.id} {...item} />;
        }

        if (!item.inputField) return null;

        return <Input key={item.id} {...item.inputField} />;
      })}
    </>
  );
};
