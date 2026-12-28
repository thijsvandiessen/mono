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
        <h1> Overnachtingen</h1>
        {validateCode(data?.code) === programmas[0] ||
        validateCode(data?.code) === programmas[1] ||
        validateCode(data?.code) === programmas[2] ? (
          <div>
            <h2>Overnachting op locatie van familiefeest (8 september)</h2>
            <p>
              Het feest begint op vrijdag 8 september om 18:30 voor een familiefeest in het
              Hotel-restaurant Langgenhof aan de Via San Nicolò 11, 39031 Brunico BZ, Italië. Het is
              mogelijk om op de locatie van ons diner in hetzelfde hotel te overnachten, voor een
              eigen bijdrage per persoon. Als jullie dat niet willen en liever zelf elders een
              overnachting willen organiseren, kan dat ook (zie Overnachtingen &gt; Accommodaties in
              de buurt).
            </p>
            <p>
              Indien jullie geïnteresseerd zijn om eventueel ook al de nacht(en) voor het
              familiefeest (7 september) en de nacht(en) na de bruiloft (9 september) in hetzelfde
              hotel te overnachten, kunnen wij dit met het hotel bespreken en eventueel een plek
              voor jullie reserveren. De voordelen om in het hotel van het familiefeest te blijven,
              zouden zijn dat jullie tijdens jullie verblijf in Bruneck niet van hotel hoeven te
              wisselen, dat jullie nog langer als familie bij elkaar kunnen verblijven, dat jullie
              langer kunnen gebruik maken van de faciliteiten van het hotel (ligweide,
              binnenzwembad, buitenzwembad, sauna, spa), en dat jullie geen tijd hoeven in te
              rekenen om op de ochtend van de 9e vóór de bruiloft uit te checken uit Hotel
              Langgenhof.
            </p>
            <p>
              Indien u op de nacht van de 8e en eventueel meer nachten in het Langgenhof hotel wilt
              overnachten, kunt u dit doorgeven via de RSVP. Heeft u ervoor gekozen om gebruik te
              maken van de overnachting op locatie? Dan kunt u vanaf 14:00 inchecken en gebruik
              maken van de faciliteiten van het hotel. Wilt u liever zelf een keuze uitzoeken om te
              overnachten? Zie Overnachtingen &gt; Accommodaties in de buurt).
            </p>
          </div>
        ) : null}

        {validateCode(data?.code) === programmas[4] ? (
          <div>
            <h2>Overnachting op locatie van feest (9 september)</h2>
            <p>
              Zaterdagochtend verzamelen we om 9:30 aan de Thalackerweg Nr. 12, 39031 St.
              Georgen/Bruneck BZ, Italië en vertrekken vanaf daar samen in een bus naar de
              definitieve bruiloftlocatie. Het is dus aan te raden om de avond daarvoor al in de
              buurt te slapen (zie: Overnachtingen &gt; Accommodaties in de buurt). Tijdens de dag
              veranderen we drie keer van locatie, maar de feestelijkheden eindigen ook weer aan de
              Thalackerweg. Het is mogelijk om op de locatie van het feest te overnachten voor een
              eigen bijdrage van €10 (nader aan te melden via de RSVP). Als jullie dat niet willen
              kunnen jullie natuurlijk ook zelf een overnachting boeken in de buurt (zie:
              Overnachtingen &gt; Accommodaties in de buurt).
            </p>
          </div>
        ) : null}

        {validateCode(data?.code) === programmas[0] ||
        validateCode(data?.code) === programmas[1] ? (
          <div>
            <h2>Overnachting op locatie van feest (9 september)</h2>
            <p>
              Het feest vindt plaats op de Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ,
              Italië. Het is mogelijk om op de locatie van het feest te overnachten voor een eigen
              bijdrage van €10 (nader aan te melden via de RSVP). Als jullie dat niet willen kunnen
              jullie natuurlijk ook zelf een overnachting boeken in de buurt (zie: Overnachtingen
              &gt; Accommodaties in de buurt).
            </p>
          </div>
        ) : null}

        <h2>Accommodaties in de buurt</h2>
        <p>
          Opties voor locaties om te overnachten in de buurt zijn o.a. te vinden via Airbnb
          (appartementen), booking.com (hotels) en jetcamp (campings).{" "}
          <strong>
            Boek niet te laat, want de accommodaties lopen al erg snel vol. Uiteindelijk blijven
            alleen de dure locaties over, waardoor je misschien geen andere keuze meer hebt, dus
            wees dat voor!
          </strong>
        </p>
      </section>
    </main>
  );
}
