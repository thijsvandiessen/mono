import React from "react";

import { Content } from "../../layouts/content";
import { RsvpForm } from "../../layouts/rsvpForm";
import { getDocRef } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";

export default async function Page() {
  const decodedToken = await loginCheck();

  const userDocref = getDocRef(`users/${decodedToken.uid}`);
  const dataDocRef = getDocRef(`userData/${decodedToken.uid}`);

  // Read the document.
  const userDoc = (await userDocref.get()).data();
  const userData = (await dataDocRef.get()).data();

  return (
    <main>
      <Content>
        <h1>
          Hi,{" "}
          {userData?.name ??
            userData?.invite_name ??
            userDoc?.user ??
            userDoc?.invite_name ??
            "lieve gast"}
        </h1>

        <RsvpForm data={{ ...userDoc, ...userData }} onSuccess={"/thanks"} />
      </Content>
    </main>
  );
}
