"use client";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import React, { useMemo } from "react";

import { initMap } from "./initMap.js";
import type { Props } from "./map.jsx";

// Loaded lazily by `Map` once it scrolls into view, so this module and the
// Google Maps script stay out of the initial bundle.
const GoogleMapView = ({ id, pin, googleMapsApiKey, mapId, dimensions }: Props) => {
  const { isLoaded } = useJsApiLoader({
    id,
    googleMapsApiKey,
  });

  // Passed to the Map constructor, so it has to keep a stable identity.
  const options = useMemo<google.maps.MapOptions>(
    () => ({
      mapId: mapId || "DEMO_MAP_ID",
      mapTypeControl: false,
    }),
    [mapId],
  );

  if (!isLoaded)
    return (
      <div
        style={{
          width: dimensions.width,
          height: dimensions.height,
          background: "lightgray",
        }}
      />
    );

  return (
    <GoogleMap
      id={id}
      mapContainerStyle={{
        width: dimensions.width,
        height: dimensions.height,
      }}
      options={options}
      zoom={14}
      onLoad={(map) => initMap({ googleMap: map, pin })}
      center={{
        lat: pin.lat,
        lng: pin.lng,
      }}
    />
  );
};

export default GoogleMapView;
