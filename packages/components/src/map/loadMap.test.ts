// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadMap } from "./loadMap.js";

const google = vi.hoisted(() => {
  const infoWindow = {
    close: vi.fn(),
    setHeaderContent: vi.fn(),
    setContent: vi.fn(),
    open: vi.fn(),
  };
  const addEventListener = vi.fn();
  const createMarker = vi.fn();

  class InfoWindow {
    close = infoWindow.close;
    setHeaderContent = infoWindow.setHeaderContent;
    setContent = infoWindow.setContent;
    open = infoWindow.open;
  }
  class AdvancedMarkerElement {
    addEventListener = addEventListener;
    constructor(options: unknown) {
      createMarker(options);
    }
  }
  return {
    infoWindow,
    addEventListener,
    createMarker,
    setOptions: vi.fn(),
    Map: vi.fn(),
    InfoWindow,
    AdvancedMarkerElement,
  };
});

vi.mock("@googlemaps/js-api-loader", () => ({
  setOptions: google.setOptions,
  importLibrary: () => Promise.resolve(google),
}));

const pin = { lat: 52.36, lng: 4.9, title: "Amstelkerk", description: "Amstelveld 10" };

const load = (element: HTMLElement) => loadMap({ element, pin, googleMapsApiKey: "key" });

const attachedElement = () => {
  const element = document.createElement("div");
  document.body.append(element);
  return element;
};

describe("loadMap", () => {
  beforeEach(() => {
    google.Map.mockClear();
    google.createMarker.mockClear();
    google.addEventListener.mockClear();
  });

  it("shows a map around the pin and sets the loader's options once", async () => {
    // loadMap remembers that it set the options, so load a copy no other test used.
    vi.resetModules();
    google.setOptions.mockClear();
    const { loadMap: freshLoadMap } = await import("./loadMap.js");
    const element = attachedElement();
    await freshLoadMap({ element, pin, googleMapsApiKey: "key" });
    await freshLoadMap({ element: attachedElement(), pin, googleMapsApiKey: "key" });

    const position = { lat: pin.lat, lng: pin.lng };
    expect(google.setOptions).toHaveBeenCalledExactlyOnceWith({ key: "key" });
    expect(google.Map).toHaveBeenCalledWith(
      element,
      expect.objectContaining({ center: position, mapId: "DEMO_MAP_ID" }),
    );
    expect(google.createMarker).toHaveBeenCalledWith(
      expect.objectContaining({ position, title: pin.title }),
    );
  });

  it("shows the address when the pin is clicked", async () => {
    await load(attachedElement());
    const [event, onClick] = google.addEventListener.mock.calls[0] ?? [];
    expect(event).toBe("gmp-click");
    (onClick as () => void)();

    expect(google.infoWindow.setHeaderContent).toHaveBeenCalledWith(pin.title);
    expect(google.infoWindow.setContent).toHaveBeenCalledWith(pin.description);
    expect(google.infoWindow.open).toHaveBeenCalled();
  });

  it("creates no map when its element has left the page", async () => {
    await load(document.createElement("div"));
    expect(google.Map).not.toHaveBeenCalled();
  });
});
