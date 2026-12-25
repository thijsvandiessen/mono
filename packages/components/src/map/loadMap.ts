import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

import type { Pin } from "./map.jsx";

interface Props {
  element: HTMLElement;
  pin: Pin;
  googleMapsApiKey: string;
  mapId?: string;
}

let hasOptions = false;

/** Loads the Google Maps script and shows a map with one pin in `element`. */
export const loadMap = async ({ element, pin, googleMapsApiKey, mapId }: Props): Promise<void> => {
  // The loader accepts its options once, before the first library.
  if (!hasOptions) {
    hasOptions = true;
    setOptions({ key: googleMapsApiKey });
  }

  const [{ InfoWindow, Map }, { AdvancedMarkerElement }] = await Promise.all([
    importLibrary("maps"),
    importLibrary("marker"),
  ]);
  // The map can have left the page while the script was loading.
  if (!element.isConnected) return;

  const position = { lat: pin.lat, lng: pin.lng };
  const map = new Map(element, {
    center: position,
    zoom: 14,
    mapId: mapId || "DEMO_MAP_ID",
    mapTypeControl: false,
  });

  const marker = new AdvancedMarkerElement({
    map,
    position,
    title: pin.title,
    gmpClickable: true,
  });

  const infoWindow = new InfoWindow({
    ariaLabel: `${pin.title} - ${pin.description}`,
  });

  marker.addEventListener("gmp-click", () => {
    infoWindow.close();
    infoWindow.setHeaderContent(pin.title);
    infoWindow.setContent(pin.description);
    infoWindow.open(map, marker);
  });
};
