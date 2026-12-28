"use client";
import { logger } from "@mono/utils";
import type { DocumentData } from "firebase-admin/firestore";
import { doc, getFirestore, setDoc } from "firebase/firestore";
import React from "react";

import { firebaseApp, firebaseAuth } from "../utils/firebase";
import { Button } from "./button";
import { InfoMessage } from "./infoMessage";

interface Props {
  children: React.ReactNode;
  className: string;
  successPage: string;
  existingData: DocumentData;
}

export const Form: React.FC<Props> = ({ children, className, successPage, existingData }) => {
  const [message, setMessage] = React.useState<string>("");

  const onSubmitHandler = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(event.currentTarget));

    try {
      const auth = firebaseAuth();
      await auth.authStateReady();
      if (!auth.currentUser) {
        globalThis.location.assign("/login");
        return;
      }

      await setDoc(doc(getFirestore(firebaseApp), "userData", auth.currentUser.uid), {
        ...existingData,
        ...data,
      });
      globalThis.location.replace(successPage);
    } catch (error) {
      logger.error(error);
      setMessage("Er ging iets mis, probeer het opnieuw");
    }
  };

  return (
    <form className={className} onSubmit={(event) => void onSubmitHandler(event)} autoComplete="on">
      <InfoMessage message={message} />
      {children}
      <Button type="submit">Opslaan</Button>
    </form>
  );
};
