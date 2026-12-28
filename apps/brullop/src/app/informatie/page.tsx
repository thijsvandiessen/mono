import Link from "next/link";
import React from "react";

import { InfoBlocks } from "../../components/infoBlocks";
import { getDocRef } from "../../utils/getDocRef";
import { loginCheck } from "../../utils/loginCheck";
import { isInvited, validateCode } from "../../utils/validateCode";

export default async function Page() {
  const decodedToken = await loginCheck();
  const userDocref = getDocRef(`userData/${decodedToken.uid}`);
  const userDoc = (await userDocref.get()).data();
  const group = validateCode(userDoc?.code);

  return (
    <main>
      {group === "no code" ? (
        <p>
          <Link href="/wie-ben-je">Vul eerst je code in </Link>
        </p>
      ) : null}
      {group === "wrong" ? (
        <p>
          <Link href="/wie-ben-je">Je hebt een verkeerde code ingevuld. Pas hem hier aan</Link>
        </p>
      ) : null}
      {isInvited(userDoc?.code) ? <InfoBlocks /> : null}
    </main>
  );
}
