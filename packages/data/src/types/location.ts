export interface Location {
  id: string;
  title: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  startTime: string | null;
  ticketLink: string | null;
  /**
   * When this date went on the site: the later of the concert's first publication
   * and the creation of its date item. Only known for the dates of a concert.
   */
  listedAt?: string;
}
