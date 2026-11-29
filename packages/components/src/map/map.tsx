"use client";
import React, { Suspense, lazy, useEffect, useRef, useState } from "react";

export interface Pin {
  lat: number;
  lng: number;
  title: string;
  description: string;
}

interface Dimensions {
  width: string; // css unit
  height: string; // css unit
}

export interface Props {
  id: string;
  pin: Pin;
  googleMapsApiKey: string;
  // Cloud-console Map ID. Required by AdvancedMarkerElement; falls back to
  // Google's demo id, which is watermarked and meant for development only.
  mapId?: string;
  dimensions: Dimensions;
}

const GoogleMapView = lazy(() => import("./googleMap.jsx"));

// Start loading a little before the map scrolls into view.
const observerOptions: IntersectionObserverInit = { rootMargin: "200px" };

export const Map = (props: Props) => {
  const { dimensions } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (isInView || !element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setIsInView(true);
    }, observerOptions);
    observer.observe(element);

    return () => observer.disconnect();
  }, [isInView]);

  const placeholder = (
    <div
      ref={ref}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        background: "lightgray",
      }}
    />
  );

  if (!isInView) return placeholder;

  return (
    <Suspense fallback={placeholder}>
      <GoogleMapView {...props} />
    </Suspense>
  );
};
