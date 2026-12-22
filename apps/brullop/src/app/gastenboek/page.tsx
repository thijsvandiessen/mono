import { redirect } from "next/navigation";
import React from "react";

import FileUpload from "../../components/fileUpload";
import { Gallery } from "../../components/gallery";
import { Content } from "../../layouts/content";
import { getDocRef } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";

export default async function Page() {
  const decodedToken = await loginCheck();

  const userDocref = getDocRef(`users/${decodedToken.uid}`);

  // Read the document.
  const userDoc = (await userDocref.get()).data();

  if (!userDoc?.default_email) {
    redirect("/login");
  }

  return (
    <main>
      <Content>
        <FileUpload />

        <Gallery />
      </Content>
    </main>
  );
}
