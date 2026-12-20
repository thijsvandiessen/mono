import { getLocation } from "@mono/data";
import React from "react";

import { LocationDetailView } from "./locationDetailView.jsx";

export interface Props {
  id: string;
  /** Leave out while the date of the concert is not known yet. */
  startTime?: string | null;
}

export const LocationDetail = async ({ id, startTime }: Props) => {
  const { data } = await getLocation({ id });
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
  if (!data || !googleMapsApiKey) return null;

  return (
    <LocationDetailView
      data={{ ...data, startTime: startTime ?? null }}
      googleMapsApiKey={googleMapsApiKey}
      mapId={mapId}
    />
  );
};
