import React from "react";

import { Card } from "../components/card";
import { InfoBlocks } from "../components/infoBlocks";
import { getDocRef } from "../utils/getDocRef";
import { loginCheck } from "../utils/loginCheck";
import { isInvited, validateCode } from "../utils/validateCode";

export default async function Page() {
  const decodedToken = await loginCheck();
  const userDocref = getDocRef(`userData/${decodedToken.uid}`);
  const userDoc = (await userDocref.get()).data();
  const group = validateCode(userDoc?.code);

  return (
    <main>
      {isInvited(userDoc?.code) ? <InfoBlocks /> : null}
      {group === "no code" ? (
        <Card title="Wie ben je" url="/wie-ben-je">
          <p>Vul hier je code in</p>
        </Card>
      ) : null}
      {group === "wrong" ? (
        <Card title="Wie ben je" url="/wie-ben-je">
          <p>Je hebt een verkeerde code ingevuld. Pas hem hier aan</p>
        </Card>
      ) : null}
    </main>
  );
}
