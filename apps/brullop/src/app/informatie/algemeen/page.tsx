import React from "react";

import styles from "../container.module.scss";

export default function Page() {
  return (
    <main>
      <section className={styles.container}>
        <h1> Algemene informatie</h1>

        <h2>RSVP</h2>
        <p>
          Om onze bruiloft te organiseren moeten afspraken met locaties, catering en leveranciers
          worden gemaakt. Die zijn afhankelijk van het aantal personen. We horen daarom graag aan
          welke onderdelen u deel zal nemen. Daarom vragen we u de RSVP in te vullen (verzonden per
          e-mail). Gelieve deze in te vullen voor 30 april 2023. Bedankt voor jullie medewerking!
        </p>

        <h2>Kinderen</h2>
        <p>
          Hoewel we dol zijn op kinderen, geven we er de voorkeur aan om onze huwelijksdag zonder
          kleintjes te vieren.
        </p>

        <h2>Cadeau</h2>
        <p>
          Op zoek naar een cadeautip? Wij willen geen cadeaus. Ons cadeau is dat jullie deze reis
          afleggen en samen met ons deze dag komen vieren.
        </p>

        <h2>Vragen</h2>
        <p>
          Wij kijken er ontzettend naar uit om jullie te mogen verwelkomen op 9 september a.s.! Neem
          vooral contact met ons op bij onduidelijkheden of vragen. Samen gaan we er een
          onvergetelijke dag van maken!
        </p>
      </section>
    </main>
  );
}
