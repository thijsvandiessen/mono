"use client";
import { type LoggerOptions, logger as defaultLogger } from "@mono/utils";
import React, { useEffect, useRef } from "react";

import { loadMap } from "./loadMap.js";
import type { Props } from "./map.jsx";

// Loaded lazily by `Map` once it scrolls into view, so this module and the
// Google Maps script stay out of the initial bundle.
const GoogleMapView = ({
  id,
  pin,
  googleMapsApiKey,
  mapId,
  dimensions,
  logger = defaultLogger,
}: Props & LoggerOptions) => {
  const ref = useRef<HTMLDivElement>(null);
  const { lat, lng, title, description } = pin;

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    // Each map gets its own element, as Google Maps can't be removed from one.
    const element = document.createElement("div");
    element.style.height = "100%";
    container.append(element);

    loadMap({
      element,
      pin: { lat, lng, title, description },
      googleMapsApiKey,
      mapId,
    }).catch((error: unknown) => logger.error("Loading Google Maps failed", error));

    return () => element.remove();
  }, [lat, lng, title, description, googleMapsApiKey, mapId, logger]);

  return (
    <div
      id={id}
      ref={ref}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        background: "lightgray",
      }}
    />
  );
};

export default GoogleMapView;
