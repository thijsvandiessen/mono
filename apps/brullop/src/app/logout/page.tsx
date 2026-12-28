"use client";
import { logger } from "@mono/utils";
import { signOut } from "firebase/auth";
import React from "react";

import { firebaseAuth } from "../../utils/firebase";

export default function Page() {
  const [message, setMessage] = React.useState("loading");

  React.useEffect(() => {
    const logout = async () => {
      try {
        await signOut(firebaseAuth());
        document.cookie = "idToken=; path=/; max-age=0";
        setMessage("Je bent uitgelogd");
      } catch (error) {
        logger.error(error);
        setMessage("Uitloggen is niet gelukt");
      }
    };
    void logout();
  }, []);

  return (
    <main>
      <h1>{message}</h1>
    </main>
  );
}
