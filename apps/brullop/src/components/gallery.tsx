import { env } from "@mono/utils";
import { getDownloadURL, getStorage } from "firebase-admin/storage";
import Image from "next/image";
import React from "react";

import { Blocks } from "../layouts/blocks";
import { adminApp } from "../utils/firebaseAdmin";

import styles from "./gallery.module.scss";

export const Gallery = async () => {
  // Listed with the service account, so the storage rules don't have to let browsers read the album.
  // The delimiter leaves out subfolders, which aren't part of the album.
  const [files] = await getStorage(adminApp())
    .bucket(env.firebaseStorageBucket())
    .getFiles({ delimiter: "/" });

  const images = await Promise.all(
    files.map(async (file) => ({ path: file.name, url: await getDownloadURL(file) })),
  );

  return (
    <div>
      <h1>afbeeldingen</h1>

      <Blocks columns={3}>
        {images.map(({ path, url }) => (
          <Image key={path} className={styles["image"]} src={url} alt="" width={300} height={200} />
        ))}
      </Blocks>
    </div>
  );
};
