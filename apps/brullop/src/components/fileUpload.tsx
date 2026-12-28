"use client";

import { logger, now } from "@mono/utils";
import { getStorage, ref, uploadBytes } from "firebase/storage";
import React from "react";

import { firebaseApp } from "../utils/firebase";

export default function FileUpload() {
  const [message, setMessage] = React.useState("");

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const files = new FormData(form)
      .getAll("file")
      .filter((file) => file instanceof File && file.size > 0) as File[];
    if (files.length === 0) return;

    const storage = getStorage(firebaseApp);
    setMessage("Bezig met uploaden");

    try {
      await Promise.all(
        files.map((file) =>
          uploadBytes(ref(storage, `${now().toISOString()} - ${file.name}`), file, {
            contentType: file.type,
          }),
        ),
      );
      form.reset();
      setMessage("Bedankt voor het uploaden");
    } catch (error) {
      logger.error(error);
      setMessage("Er is iets fout gegaan");
    }
  };

  return (
    <div>
      <h1>Gedeeld fotoalbum</h1>

      {message && <p>{message}</p>}
      <form onSubmit={(event) => void onSubmit(event)}>
        <input accept="image/*" type="file" name="file" aria-label="Foto's" multiple />
        <button type="submit">Upload</button>
      </form>
    </div>
  );
}
