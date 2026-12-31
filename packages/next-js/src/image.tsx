import NextImage, { type ImageProps } from "next/image.js";

export type { ImageProps } from "next/image.js";

// React 19 passes `ref` as a regular prop, so it reaches NextImage through the spread.
export const Image = (props: ImageProps) => <NextImage {...props} />;
