import { getStorage, ref, listAll, getDownloadURL } from "firebase/storage";
import Image from "next/image";
import React from "react";

import { Blocks } from "../layouts/blocks";
import { firebaseApp } from "../utils/firebase";

import styles from "./gallery.module.scss";

export const Gallery = async () => {
  const storage = getStorage(firebaseApp);

  // Create a reference under which you want to list
  const listRef = ref(storage);

  // Find all the prefixes and items.
  const list = await listAll(listRef);

  const images = await Promise.all(
    list.items.map(async (item) => ({ path: item.fullPath, url: await getDownloadURL(item) })),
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
