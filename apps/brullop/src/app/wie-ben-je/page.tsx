import React from "react";

import { ContactForm } from "../../layouts/contactForm";
import { Content } from "../../layouts/content";
import { getDocRef } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";

export default async function Page() {
  const decodedToken = await loginCheck();

  const userDocref = getDocRef(`users/${decodedToken.uid}`);
  const dataDocRef = getDocRef(`userData/${decodedToken.uid}`);

  // Enter new data into the document.
  await userDocref.set({
    user: decodedToken.name ?? "",
    default_email: decodedToken.email ?? "",
  });

  // Read the document.
  const userDoc = (await userDocref.get()).data();
  const userData = (await dataDocRef.get()).data();

  return (
    <main>
      <Content>
        <h1>Hi, {userData?.name ?? userDoc?.default_name ?? "lieve gast"}</h1>

        <ContactForm data={{ ...userDoc, ...userData }} onSuccess="/" />
      </Content>
    </main>
  );
}
