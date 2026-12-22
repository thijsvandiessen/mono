import { redirect } from "next/navigation";
import React from "react";

import FileUpload from "../../components/fileUpload";
import { Gallery } from "../../components/gallery";
import { Content } from "../../layouts/content";
import { getDocRef } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";
import { isInvited } from "../../utils/validateCode";

export default async function Page() {
  const decodedToken = await loginCheck();

  const userData = (await getDocRef(`userData/${decodedToken.uid}`).get()).data();

  // The album is for invited guests, not for everyone with an account.
  if (!isInvited(userData?.["code"])) {
    redirect("/");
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
