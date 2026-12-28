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
        <h1>Dresscode</h1>
        {/* a, b, c */}
        {validateCode(data?.code) === programmas[0] ||
        validateCode(data?.code) === programmas[1] ||
        validateCode(data?.code) === programmas[2] ? (
          <>
            <p>
              <strong>Familiefeest: Cocktail</strong>
            </p>
            <p>Chique en feestelijk. Heren in pak, dames in chique jurk of pantalons.</p>
          </>
        ) : null}

        <p>
          <strong>Ceremonie: Summer Chic</strong>
        </p>
        <p>
          Feestelijke gelegenheidskleding in fleurige kleuren. Heren geen jeans en t-shirt, maar
          colbert niet verplicht (mag wel, maar alleen overhemd mag eveneens). Dames in chique jurk
          of pantalons. Jurken mogen kort, maar zeker ook lang zijn.
        </p>
        <p>
          <strong>Receptie: Summer Chic</strong>
        </p>
        <p>De receptie is aansluitend op de ceremonie. U draagt hier dus hetzelfde.</p>

        {validateCode(data?.code) === programmas[0] ||
        validateCode(data?.code) === programmas[1] ||
        validateCode(data?.code) === programmas[4] ? (
          <>
            <p>
              <strong>Bergtocht: Activewear</strong>
            </p>
            <p>
              Voor de bergtocht kleden we op de receptie-locatie om van ceremonie-kledij naar
              wandelkleding.
            </p>
            <p>
              Neem naar de ceremonie een rugzakje mee met daarin een gevulde waterfles en de
              wandelkleding die je wilt dragen: In elk geval stevige (wandel)schoenen, sokken,
              broek, shirt, een outdoorjasje, en eventueel een extra trui. De tassen kunnen op de
              ceremonielocatie worden afgegeven aan de garderobe. Als het zo ver is, wisselen we de
              inhoud om; de wandelkleding gaat aan, en de ceremoniekleding (incl. schoenen) gaan in
              de rugtas en nemen jullie zelf op jullie rug mee op de trektocht. Alleen de colbertjes
              van de heren kunnen worden achtergelaten (en zullen door iemand van de organisatie
              naar de locatie van het feest worden getransporteerd).
            </p>
            <p>
              <strong>Vriendendiner: Activewear</strong>
            </p>
            <p>
              Het diner is aansluitend op de bergtocht. Je draagt hier dus hetzelfde, maar geneer je
              niet: Deze outfit past perfect bij de plek en de casual sfeer in deze berghut!
            </p>
            <p>
              <strong>Feest: Feestelijk en Chic</strong>
            </p>
            <p>
              Bereid je voor op een chique en glamoureus avondfeest! Zelfs van wat glitters en
              sparkles schuwen wij niet weg. Dames; De rokken mogen zo kort (of lang!) als je wil.
              Heren: geen jeans. Grijp je kans om op je mooist te zijn!
            </p>
          </>
        ) : null}
      </section>
    </main>
  );
}
