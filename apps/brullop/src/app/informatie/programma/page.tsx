import React from "react";

import { Bergtocht } from "../../../components/bergtocht";
import { Ceremonie } from "../../../components/ceremonie";
import { CeremonieFam } from "../../../components/ceremonieFam";
import { CeremonieKort } from "../../../components/ceremonieKort";
import { CeremonieVolledig } from "../../../components/ceremonieVolledig";
import { CeremonieVrienden } from "../../../components/ceremonieVrienden";
import { Familiediner } from "../../../components/familiediner";
import { Feest } from "../../../components/feest";
import { Ontbijt } from "../../../components/ontbijt";
import { Receptie } from "../../../components/receptie";
import { ReceptieFam } from "../../../components/receptieFam";
import { ReceptieKort } from "../../../components/receptieKort";
import { Vriendendiner } from "../../../components/vriendendiner";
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
        <h1>Programma</h1>

        {/* a */}
        {validateCode(data?.code) === programmas[0] ? (
          <>
            <Familiediner />
            <Ceremonie />
            <CeremonieVolledig />
            <Receptie />
            <Bergtocht />
            <Vriendendiner />
            <Feest />
            <Ontbijt />
          </>
        ) : null}

        {/* b */}
        {validateCode(data?.code) === programmas[1] ? (
          <>
            <Familiediner />
            <Ceremonie />
            <CeremonieVolledig />
            <Receptie />
            <Bergtocht />
            <Vriendendiner />
            <Feest />
            <Ontbijt />
          </>
        ) : null}

        {/* c */}
        {validateCode(data?.code) === programmas[2] ? (
          <>
            <Familiediner />
            <Ceremonie />
            <CeremonieVolledig />
            <CeremonieFam />
            <Receptie />
            <ReceptieFam />
          </>
        ) : null}

        {/* e */}
        {validateCode(data?.code) === programmas[3] ? (
          <>
            <Ceremonie />
            <CeremonieKort />
            <Receptie />
            <ReceptieKort />
          </>
        ) : null}

        {/* d */}
        {validateCode(data?.code) === programmas[4] ? (
          <>
            <Ceremonie />
            <CeremonieVrienden />
            <Receptie />
            <Bergtocht />
            <Vriendendiner />
            <Feest />
            <Ontbijt />
          </>
        ) : null}
      </section>
    </main>
  );
}
