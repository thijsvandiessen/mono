import type { Messages } from "./nl.js";

export const errorMessage: Messages["ErrorMessage"] = {
  title: "Something went wrong!",
  retry: "Try again",
  reference: "Error reference: {digest}",
};

/* English UI texts for @mono/components. */
export const en: Messages = {
  Button: {
    opensInNewTab: "(opens in a new tab)",
  },
  ConcertListItem: {
    concertPast: "Concert has ended",
    buyTickets: "Buy tickets",
    ticketsSoon: "Ticket link coming soon",
    dateToFollow: "Date to be announced",
    viewConcert: "View concert",
  },
  ConcertPage: {
    agenda: "Agenda",
  },
  ConcertPoster: {
    alt: "Poster for {title}",
    date: "{date} – {time}",
    sound: "Sound of the strings",
  },
  ConcertsPage: {
    upcoming: "Upcoming concerts",
    noUpcoming: "There are no concerts scheduled at the moment. Check back soon!",
    archiveLink: "See concerts we played before",
  },
  ConcertArchivePage: {
    past: "Played before",
    noPast: "There are no concerts in the archive yet.",
  },
  ConcertSeo: {
    upcoming: "{title}: {performer} plays on {date}{venue, select, none {} other { at {venue}}}.",
    past: "{title}: {performer} played on {date}{venue, select, none {} other { at {venue}}}.",
    tickets: "Buy your tickets now.",
  },
  DocumentBlock: {
    title: "document",
    download: "Download document",
  },
  ErrorMessage: errorMessage,
  Footer: {
    navigation: "Navigation",
    followUs: "Follow us",
  },
  MobileMenu: {
    open: "Menu",
    close: "Close menu",
  },
  Navigation: {
    noLink: "No link specified",
    noLabel: "No label specified",
  },
  NotFound: {
    title: "Not found",
    description: "This page could not be found.",
    backHome: "Go back to the homepage",
  },
  PageContent: {
    unknownComponent: "This component does not exist",
  },
  VideoPlaceholder: {
    play: "Play video",
  },
};
