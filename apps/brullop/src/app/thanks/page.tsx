import { env } from "@mono/utils";
import sgMail from "@sendgrid/mail";
import React from "react";

import { Card } from "../../components/card";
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
  const userData = (await dataDocRef.get()).data();

  sgMail.setApiKey(env.sendgridApiKey() ?? "");

  const mailAdress = decodedToken.email;
  const text = `Hi ${userData?.["name"]}, bedankt voor je reactie!

Dit zijn de gegevens die je hebt ingevuld:

reisgezelschap: ${userData?.["reisgezelschap"]}
aanwezigheid: ${userData?.["aanwezigheid"]}
email: ${mailAdress}
dieet: ${userData?.["dieet"]}
vervoer: ${userData?.["vervoer"]}
`;
  const msg = {
    to: mailAdress ?? "",
    from: env.mailFrom() ?? "",
    subject: "Onze bruiloft - RSVP",
    text,
  };

  let message: string;

  try {
    await sgMail.send(msg);
    message = `Het mailtje is successvol verstuurd naar ${mailAdress}`;
  } catch {
    message = "Ik kon het mailtje niet versturen";
  }

  return (
    <main>
      <Content>
        <h1>
          Bedankt voor het invullen, je ontvangt een bevestegingsmail met je opgegeven keuzes.
        </h1>

        <Card title="Bekijk je programma" url="/">
          <p>Je kunt altijd je rsvp nog wijzegingen</p>
        </Card>

        <hr />
        <p>{message}</p>
      </Content>
    </main>
  );
}
