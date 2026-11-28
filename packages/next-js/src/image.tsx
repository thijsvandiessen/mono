import type { ComponentProps, ImgHTMLAttributes } from "react";
import NextImage from "next/image.js";

export type ImageProps = ComponentProps<typeof NextImage> & ImgHTMLAttributes<HTMLImageElement>;

// React 19 passes `ref` as a regular prop, so it reaches NextImage through the spread.
export const Image = (props: ImageProps) => <NextImage {...props} />;
