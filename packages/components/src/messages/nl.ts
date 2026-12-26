/* Apart from the rest, so the global error page only ships these texts. */
export const errorMessage = {
  title: "Iets ging verkeerd!",
  retry: "Probeer opnieuw",
  reference: "Foutcode: {digest}",
};

/*
 * Dutch UI texts for @mono/components. `nl` is the reference catalog: every
 * other locale must provide the same keys (enforced by the `Messages` type).
 * Texts use ICU message syntax, see https://next-intl.dev/docs/usage/messages.
 */
export const nl = {
  Button: {
    opensInNewTab: "(opent in een nieuw tabblad)",
  },
  ConcertListItem: {
    concertPast: "Concert voorbij",
    buyTickets: "Koop nu kaarten",
    ticketsSoon: "Link voor de kaartverkoop volgt spoedig",
    dateToFollow: "Datum volgt",
    viewConcert: "Bekijk concert",
  },
  ConcertPage: {
    agenda: "Agenda",
  },
  ConcertPoster: {
    alt: "Poster van {title}",
    date: "{date} – {time} uur",
    sound: "Geluid van de snaren",
  },
  ConcertsPage: {
    upcoming: "Aankomende concerten",
    noUpcoming: "Er staan op dit moment geen concerten gepland. Kom binnenkort terug!",
    archiveLink: "Bekijk eerder gespeelde concerten",
  },
  ConcertArchivePage: {
    past: "Eerder gespeeld",
    noPast: "Er staan nog geen concerten in het archief.",
  },
  ConcertSeo: {
    upcoming: "{title}: {performer} speelt op {date}{venue, select, none {} other { in {venue}}}.",
    past: "{title}: {performer} speelde op {date}{venue, select, none {} other { in {venue}}}.",
    tickets: "Koop nu kaarten.",
  },
  DocumentBlock: {
    title: "document",
    download: "Download document",
  },
  ErrorMessage: errorMessage,
  Footer: {
    navigation: "Navigatie",
    followUs: "Volg ons",
  },
  MobileMenu: {
    open: "Menu",
    close: "Sluit menu",
  },
  Navigation: {
    noLink: "Geen link opgegeven",
    noLabel: "Geen label opgegeven",
  },
  NotFound: {
    title: "Niet gevonden",
    description: "Deze pagina is niet gevonden.",
    backHome: "Ga terug naar de homepage",
  },
  PageContent: {
    unknownComponent: "Dit onderdeel bestaat niet",
  },
  VideoPlaceholder: {
    play: "Start video",
  },
};

type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

/** The shape every locale catalog has to match. */
export type Messages = DeepString<typeof nl>;
