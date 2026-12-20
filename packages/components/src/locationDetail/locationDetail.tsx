import { getLocation } from "@mono/data";
import { env } from "@mono/utils";
import React from "react";

import { LocationDetailView } from "./locationDetailView.jsx";

export interface Props {
  id: string;
  /** Leave out while the date of the concert is not known yet. */
  startTime?: string | null;
}

export const LocationDetail = async ({ id, startTime }: Props) => {
  const { data } = await getLocation({ id });
  const googleMapsApiKey = env.googleMapsApiKey();
  const mapId = env.googleMapsMapId();
  if (!data || !googleMapsApiKey) return null;

  return (
    <LocationDetailView
      data={{ ...data, startTime: startTime ?? null }}
      googleMapsApiKey={googleMapsApiKey}
      mapId={mapId}
    />
  );
};
