import { html, render } from "lit-html";

import { querySparql, type SparqlBinding } from "./querySparql";

import "./styles.css";

const popesQuery = `
#List of popes
#added before 2016-10

SELECT ?link ?linkLabel ?picture ?age ?dateOfBirth ?dateOfDeath
WHERE
{
  ?link wdt:P31 wd:Q5 ;
    p:P39 [ ps:P39 wd:Q19546 ; pq:P580 ?startTime ] .
  OPTIONAL { ?link wdt:P569 ?dateOfBirth }
  OPTIONAL { ?link wdt:P18 ?picture }
  OPTIONAL { ?link wdt:P570 ?dateOfDeath }
  BIND(YEAR(?dateOfDeath) - YEAR(?dateOfBirth) as ?age)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "[AUTO_LANGUAGE],fr,en" }
}
ORDER BY DESC(?startTime)`;

const year = (date?: { value: string }) => (date ? new Date(date.value).getFullYear() : null);

const popeList = (popes: SparqlBinding[]) => html`
  <ul>
    ${popes.map(
      (pope) =>
        html`<li>
          ${pope["linkLabel"]?.value} - ${year(pope["dateOfBirth"])} - ${year(pope["dateOfDeath"])}
        </li>`,
    )}
  </ul>
`;

async function loadPopes() {
  try {
    return popeList(await querySparql(popesQuery));
  } catch (error) {
    console.error(error);
    return html`<p>Could not load the timeline.</p>`;
  }
}

const page = (timeline: unknown) => html`
  <h1>Hello World</h1>
  <div>${timeline}</div>
`;

render(page("loading"), document.body);
render(page(await loadPopes()), document.body);
