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

  return (
    <main>
      <section className={styles.container}>
        <h1>Locaties &amp; bereikbaarheid</h1>
        <h2>Algemeen: Verplaatsen binnen Bruneck</h2>
        <p>
          In Bruneck is een goed bussysteem van openbare bussen binnen de stad en ook naar diverse
          attracties in de omgeving. De bussen zijn gratis voor de mensen in bezit van een Citypass
          Bruneck: deze krijg je gratis bij elk hotel of airBnB. Ook is er een goede treinverbinding
          met andere steden in de Dolomieten.
        </p>

        {a || b || c ? (
          <>
            <h2>Familiefeest (vrijdag 8 september, 18:30)</h2>
            <p>
              <strong>Adres:</strong> Via San Nicol&ograve;, 11, 39031 Brunico BZ, Itali&euml;
            </p>
            <p>
              Het familiefeest vindt plaats in het Langgenhof Hotel aan de Via San Nicol&ograve; 11
              in Bruneck. Komt u met de auto? U kunt in de parkeergarage van het Langgenhof hotel
              (inrijhoogte: 2,40 meter) of op de parkeerplaats voor het hotel parkeren. Het
              Langgenhof hotel is ook bereikbaar met openbaar vervoer (bus en trein), op 3 minuten
              loopafstand van treinstation Bruneck. Voor tips over hoe naar Bruneck zelf te komen,
              zie: Informatie &gt; &#39;Reizen naar Bruneck&#39;.
            </p>
            <p>
              U kunt ervoor kiezen om voor een eigen bijdrage te overnachten op de locatie van het
              diner. Heeft u ervoor gekozen om gebruik te maken van de overnachting op locatie? Dan
              kunt u om 14:00 inchecken en gebruik maken van de faciliteiten van het hotel
              (waaronder ligweide, zwembad en spa). Wilt u liever zelf een keuze uitzoeken om te
              overnachten? Zie informatie &gt; Overnachtingen &gt; &lsquo;Overnachten in Bruneck en
              omgeving&#39;.
            </p>
          </>
        ) : null}

        <h2>Ceremonie (zaterdag 9 september, 11:00)</h2>
        <p>
          <strong>
            <strong>Adres:</strong>
          </strong>{" "}
          Kronplatz, 39030, Marebbe BZ, Itali&euml;
        </p>
        {a || b || c ? (
          <p>
            <strong>Verzamelen:</strong> Via San Nicol&ograve;, 11, 39031 Brunico BZ, Itali&euml;
            (10:00)
          </p>
        ) : null}

        {e ? (
          <>
            <p>
              <strong>Verzamelen:</strong> Parkplatz Kronplatz, 39031 Brunico BZ, Itali&euml;
              (10:20)
            </p>
            <p>
              De ceremonie vindt plaats op de Kronplatz. Naar de ceremonielocatie toe reizen, is een
              bijzondere reis. Om zeker te zijn dat iedereen op tijd is voor de start van de
              ceremonie, gaan we er samen heen. Zie &lsquo;programma&rsquo; om te kijken hoe jouw
              reis daarnaartoe er uit ziet.
            </p>
            <p>
              Na de ceremonie volgt een receptie met taart en hapjes op dezelfde locatie. Na de
              receptie keren we ook weer samen terug naar Parkplatz Kronplatz. Vanaf daar gaat ieder
              zijn eigen weg. De Parkplatz is bereikbaar met de auto, taxi of met de bus vanaf/naar
              het centrum van Bruneck.
            </p>
          </>
        ) : null}

        {d ? (
          <p>
            <strong>Verzamelen:</strong> Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ,
            Itali&euml; (9:30)
          </p>
        ) : null}

        {a || b || c ? (
          <p>
            De ceremonie vindt plaats op de Kronplatz. Naar de ceremonielocatie toe reizen, is een
            bijzondere reis. Om zeker te zijn dat iedereen op tijd is voor de start van de
            ceremonie, gaan we er samen heen. Zie &lsquo;programma&rsquo; om te kijken hoe jouw reis
            daarnaartoe er uit ziet.
          </p>
        ) : null}

        {c ? (
          <p>
            Na de ceremonie volgt een receptie met taart en hapjes op dezelfde locatie. Na de
            receptie keren we ook weer samen terug naar Parkplatz Kronplatz. Vanaf daar gaat ieder
            zijn eigen weg. Zowel het hotel als de parkplatz zijn bereikbaar met de auto, taxi of
            met de bus vanaf/naar het centrum van Bruneck. Op beide locaties is parkeerplaats
            aanwezig.
          </p>
        ) : null}

        {d ? (
          <>
            <p>
              De ceremonie vindt plaats op de Kronplatz. Naar de ceremonielocatie toe reizen, is een
              bijzondere reis. Om zeker te zijn dat iedereen op tijd is voor de start van de
              ceremonie, gaan we er samen heen. Zie &lsquo;programma&rsquo; om te kijken hoe jouw
              reis daarnaartoe er uit ziet.
            </p>
            <p>
              De verzamelplaats Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ, Itali&euml; is
              bereikbaar met de auto, en je kan je auto daar laten staan (parkeerplaats aanwezig).
              Het is tevens de plek waar we aan het eind van de dag terugkomen voor het feest, en
              waar jullie (indien jullie daarvoor gekozen hebben) zullen overnachten. Met de bus is
              het iets moeilijker bereikbaar: 10 minuten lopen vanaf bushalte Grimaldo of 23 minuten
              lopen vanaf bushalte Abzweigung Greinwalden. Het is dus handiger om met de taxi te
              komen of iemand van de andere gasten met een auto te vragen om je met de auto op te
              pikken bij de bushalte en het laatste stukje te rijden.
            </p>
          </>
        ) : null}
        <h2>Receptie met hapjes en taart (zaterdag 9 september, 12:00)</h2>
        <p>
          <strong>Adres:</strong> Kronplatz, 39030, Marebbe BZ, Itali&euml;
        </p>
        <p>
          De receptie is op dezelfde plaats als de ceremonie. (voor locatie en bereikbaarheid, zie
          &lsquo;Ceremonie&rsquo;)
        </p>

        {a || b || d ? (
          <div>
            <h2>Bergtocht (zaterdag 9 september, 15:00)</h2>
            <p>
              De hike is bergaf, gemiddelde moeilijkheidsgraad, en duurt gemiddeld 1,5 uur, maar wij
              trekken er iets langer voor uit en nemen ook nog een pauze onderweg. De hike vertrekt
              van de locatie van de ceremonie en eindigt bij de locatie van het diner. Doe je niet
              mee met de bergtocht? De diner-locatie is ook met de gondel, auto, taxi of bus
              bereikbaar.
            </p>
            <h2>Borrel en diner (zaterdag 9 september, 17:30)</h2>
            <p>
              <strong>Adres:</strong> Via Egger, 21, 39030 Sorafurcia BZ, Itali&euml;
            </p>
            <p>
              Het diner vindt plaats bij Via Egger, 21, 39030 Sorafurcia BZ, Itali&euml;. Doe je mee
              met de bergtocht? Dan brengen wij je van deur tot deur en wandelen we er samen
              naartoe.{" "}
              {d ? (
                <>
                  Doe je niet mee met de bergtocht? De diner-locatie is ook met de gondel, auto,
                  taxi of bus bereikbaar. Wil je met je eigen auto naar de dinerlocatie, dan moet je
                  die eerst weer ophalen bij de Thalackerweg (niet zo handig), en moet je na het
                  diner ook zelf (als Bob) met je eigen auto naar de feestlocatie (Thalackerweg)
                  rijden, terwijl de rest van de groep in een groepsbus gaat. Handiger is om met de
                  gondel naar Parkplatz Kronplatz of Olang te gaan, en vanaf daar een taxi of bus te
                  pakken naar halte Sorafurcia, Via Egger. Vanaf daar is het diner op 17 minuten
                  wandelafstand (nu wel berg op). Na het diner is er een groepsbus georganiseerd om
                  ons van de locatie van het diner naar de locatie van het feest te brengen.
                </>
              ) : (
                <>
                  Doe je niet mee met de bergtocht? De diner-locatie is ook met de gondel, auto,
                  taxi of bus bereikbaar. Wil je met je eigen auto naar de dinerlocatie, dan moet je
                  die eerst weer ophalen bij de Parkplatz Kronplatz, en moet je na het diner ook
                  zelf (als Bob) met je eigen auto naar de feestlocatie (Thalackerweg) rijden,
                  terwijl de rest van de groep in een groepsbus gaat. Handiger is om met de gondel
                  naar Parkplatz Kronplatz of Olang te gaan, en vanaf daar een taxi of bus te pakken
                  naar halte Sorafurcia, Via Egger. Vanaf daar is het diner op 17 minuten
                  wandelafstand (nu wel berg op). Na het diner is er een groepsbus georganiseerd om
                  ons van de locatie van het diner naar de locatie van het feest te brengen.
                </>
              )}
            </p>
            <h2>Feest (zaterdag 9 september, 20:30)</h2>
            <p>
              <strong>Adres:</strong> Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ, Itali&euml;
            </p>
            <p>
              Het feest vindt plaats op Thalackerweg Nr. 12, 39031 St. Georgen/Bruneck BZ,
              Itali&euml;.{" "}
              {d ? (
                <>
                  Voor een deel van jullie is dit de plek waar we &#39;s ochtends begonnen zijn en
                  waar jullie auto ook staat.
                </>
              ) : null}{" "}
              Neem je deel aan het diner aan de Via Egger? Dan wordt je door groepstransport naar de
              feestlocatie gebracht. Neem je niet deel aan het diner, maar wel aan het feest? Dan
              moet je zelf naar de Thalackerweg komen. Dat kan met auto (er is parkeergelegenheid op
              het terrein), met taxi of met bus, maar met de bus is het wel 10 tot 23 minuten lopen
              vanaf de dichtstbijzijnde bushalte. Na het feest kan je overnachten op de locatie van
              het feest voor een kleine eigen bijdrage (zie informatie &gt; overnachtingen) of een
              taxi nemen naar je eigen slaapplaats (nachtbussen gaan er niet). Als je blijft slapen,
              nemen we de volgende ochtend afscheid en kun je met je eigen auto, carpoolend of met
              de bus terug naar Bruneck, vanaf waar je terug kan naar Innsbruck, Nederland,
              Belgi&euml; of je reis kan voortzetten in de Dolomieten (en hopelijk nog wat kan
              nagenieten).
            </p>
          </div>
        ) : null}
      </section>
    </main>
  );
}
