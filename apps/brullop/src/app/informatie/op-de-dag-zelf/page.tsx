import React from "react";

import { getDocRef } from "../../../utils/getDocRef";
import { loginCheck } from "../../../utils/loginCheck";
import { validateCode, programmas } from "../../../utils/validateCode";

import styles from "../container.module.scss";

export default async function Page() {
  const decodedToken = await loginCheck();
  const dataDocRef = getDocRef(`userData/${decodedToken.uid}`);
  const data = (await dataDocRef.get()).data();

  return (
    <main>
      <section className={styles.container}>
        <h1>Op de dag zelf</h1>

        <h2>Felicitaties</h2>
        <p>
          Het bruidspaar zal gedurende de dag rondlopen om felicitaties in ontvangst te nemen. Je
          hoeft dus niet in de rij te staan.
        </p>

        <h2>Verrassingen, speeches en (muzikale) acts</h2>
        <p>
          Op de trouwdag zullen enkele personen een speech houden. Mocht jij ook het bruidspaar
          willen toespreken of ons willen verrassen met een andere (muzikale) act, neem dan contact
          op met onze weddingplanner.
        </p>

        <h2>Foto&apos;s</h2>
        <p>
          Gedurende de ceremonie is er een fotograaf aanwezig. Het bruidspaar verzoekt jullie om
          tijdens de ceremonie geen foto&apos;s te nemen en de liefde met eigen ogen te aanschouwen.{" "}
          {validateCode(data?.code) === programmas[0] ||
          validateCode(data?.code) === programmas[1] ||
          validateCode(data?.code) === programmas[4] ? (
            <>
              Foto&apos;s tijdens de receptie, bergtocht, diner, en het feest zijn heel erg welkom.
              We vinden het alleen maar leuk als jullie ook veel zelf vastleggen. Voel je vrij om je
              eigen leuke plaatjes te schieten. Wel vinden we het leuk om de foto&apos;s die jullie
              maken, ook te krijgen. Upload je foto&apos;s na bruiloft naar onze dropbox (jullie
              ontvangen nog een link).
            </>
          ) : null}
        </p>
      </section>
    </main>
  );
}
