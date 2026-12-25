"use client";

import { Image, type ImageProps } from "@mono/next-js";
import { useEffect, useRef, useState } from "react";

export interface Props extends ImageProps {
  /** Class of the element around the image, which disappears together with it. */
  containerClassName?: string;
}

/** An image the page can do without: when it can't be loaded, nothing is shown in its place. */
export const OptionalImage = ({ containerClassName, alt, ...props }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    // The image can already have failed before React listened for the error.
    const image = containerRef.current?.querySelector("img");
    if (image?.complete && image.currentSrc && image.naturalWidth === 0) setIsBroken(true);
  }, []);

  if (isBroken) return null;

  return (
    <div ref={containerRef} className={containerClassName}>
      <Image {...props} alt={alt} onError={() => setIsBroken(true)} />
    </div>
  );
};
