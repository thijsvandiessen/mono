import React from "react";

import { getDocRef } from "../../../utils/getDocRef";
import { loginCheck } from "../../../utils/loginCheck";
import { validateCode, programmas } from "../../../utils/validateCode";

import styles from "../container.module.scss";

export default async function Page() {
  const decodedToken = await loginCheck();
  const dataDocRef = getDocRef(`userData/${decodedToken.uid}`);
  const data = (await dataDocRef.get()).data();

  const a = validateCode(data?.code) === programmas[0];
  const b = validateCode(data?.code) === programmas[1];
  const c = validateCode(data?.code) === programmas[2];
  const e = validateCode(data?.code) === programmas[3];
  const d = validateCode(data?.code) === programmas[4];

  const abc = a || b || c;

  return (
    <main>
      <section className={styles.container}>
        <h1>Tijdlijn</h1>
        {abc ? (
          <div>
            <h2>Vrijdag 8 september</h2>
            <ul>
              <li>(Vanaf 14:00: Check-in hotel Langgenhof, indien van toepassing) </li>
              <li>18:30 - Familiefeest in hotel Langgenhof</li>
              <li>
                Overnachting (optioneel op locatie van diner, zie informatie &gt; ‘overnachtingen’)
              </li>
            </ul>
          </div>
        ) : null}

        <h2>Zaterdag 9 september</h2>
        <ul>
          {abc ? (
            <li>(9:00 - Ontbijt en check out bij hotel Langgenhof, indien van toepassing)</li>
          ) : null}
          {d ? (
            <li>
              9:30 - Verzameling bij de Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ, Italië,
              voor transport naar ceremonielocatie
            </li>
          ) : null}
          {abc ? (
            <li>
              10:15 - Verzameling bij Hotel Langgenhof, Via San Nicolò, 11, 39031 Brunico BZ,
              Italië, voor transport naar ceremonielocatie (met eigen auto of carpoolen)
            </li>
          ) : null}
          {e ? (
            <li>
              10:20 - Verzameling bij Parkplatz Kronplatz, 39031 Brunico BZ, Italië, voor transport
              naar ceremonielocatie
            </li>
          ) : null}
          <li>11:00 - Ceremonie</li>
          <li>12:00 - Receptie met hapjes en taart</li>
          {e ? <li>15:00 - Afscheid en transport terug naar Parkplatz Kronplatz</li> : null}
          {c ? <li>15:00 - Afscheid en transport terug naar startlocatie</li> : null}
          {a || b || d ? (
            <>
              <li>15:00 - Bergtocht</li>
              <li>17:30 - Borrel en diner</li>
              <li>19:30 - Groepstransport van diner- naar feestlocatie</li>
              <li>20:30 - Feest (Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ, Italië)</li>
              <li>
                Overnachting (optioneel op locatie van feest, zie informatie &gt; ‘overnachtingen’)
              </li>
            </>
          ) : null}
        </ul>
        {a || b || d ? (
          <div>
            <h2>Zondag 10 september </h2>
            <ul>
              <li>9:30 - Gezamenlijk ontbijt en napraten</li>
              <li>11:00 - Check-out en afscheid</li>
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
