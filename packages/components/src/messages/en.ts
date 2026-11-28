import type { Messages } from "./nl.js";

/* English UI texts for @mono/components. */
export const en: Messages = {
  ConcertListItem: {
    concertPast: "Concert has ended",
    buyTickets: "Buy tickets",
    ticketsSoon: "Ticket link coming soon",
    viewConcert: "View concert",
  },
  ConcertPage: {
    agenda: "Agenda",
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
  ErrorMessage: {
    title: "Something went wrong!",
    retry: "Try again",
  },
  Footer: {
    navigation: "Navigation",
    followUs: "Follow us",
  },
  LoadMoreConcerts: {
    progress: "{shown} of {total} concerts",
    error: "Loading more concerts failed.",
    retry: "Try again",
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
