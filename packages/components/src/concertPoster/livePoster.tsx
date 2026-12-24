"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef } from "react";

import {
  type PosterSpec,
  type StringMotion,
  drawBackground,
  drawMoon,
  drawTexts,
  posterHeight,
  posterWidth,
  stringCount,
  stringY,
} from "./drawPoster.js";

import styles from "./styles.module.css";

interface Props {
  spec: PosterSpec;
  /** The same poster as an image: shown until the canvas is ready, and read by search engines. */
  children: ReactNode;
}

/** Seconds between two strings when the poster comes into view. */
const strumInterval = 0.04;
/** Part of the energy a string keeps per second. */
const decay = 0.18;
const minimumEnergy = 0.004;

const createLayer = (draw: (ctx: CanvasRenderingContext2D) => void, scale: number) => {
  const layer = document.createElement("canvas");
  layer.width = posterWidth * scale;
  layer.height = posterHeight * scale;
  const ctx = layer.getContext("2d");
  if (ctx) {
    ctx.scale(scale, scale);
    draw(ctx);
  }
  return layer;
};

/** The poster as a canvas whose strings can be plucked with the pointer. */
export const LivePoster = ({ spec, children }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pluckRef = useRef<((from: number, to: number) => void) | null>(null);
  const pointerRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    // Without motion the image underneath is all there is to see.
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let isCancelled = false;

    const start = async () => {
      const family = getComputedStyle(canvas).fontFamily;
      // The canvas can't draw with a font that has not been loaded yet.
      await document.fonts.load(`700 16px ${family}`);
      if (isCancelled) return;

      const scale = Math.min(2, (canvas.clientWidth * devicePixelRatio) / posterWidth) || 1;
      canvas.width = posterWidth * scale;
      canvas.height = posterHeight * scale;

      // Only the strings move, so the rest is drawn once.
      const background = createLayer((layer) => drawBackground(layer, spec), scale);
      const texts = createLayer((layer) => drawTexts(layer, spec, family), scale);
      const energies = Array.from({ length: stringCount }, () => 0);
      let startTime: number | undefined;
      let previous = 0;
      let strummed = stringCount;

      const draw = (timestamp: number) => {
        startTime ??= timestamp;
        const time = (timestamp - startTime) / 1000;
        const elapsed = Math.min(0.1, time - previous);
        previous = time;

        while (strummed < stringCount && time > strummed * strumInterval) {
          energies[strummed] = 0.7;
          strummed += 1;
        }

        const motions = energies.map((energy): StringMotion => ({ energy, time }));
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(background, 0, 0);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        drawMoon(ctx, spec, motions);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(texts, 0, 0);

        energies.forEach((energy, i) => {
          const next = energy * decay ** elapsed;
          energies[i] = next < minimumEnergy ? 0 : next;
        });
        // Stop when every string is at rest, so an idle poster costs nothing.
        const isMoving = strummed < stringCount || motions.some(({ energy }) => energy > 0);
        frame = isMoving ? requestAnimationFrame(draw) : 0;
        if (!isMoving) {
          startTime = undefined;
          previous = 0;
        }
      };

      pluckRef.current = (from, to) => {
        const [top, bottom] = [Math.min(from, to), Math.max(from, to)];
        energies.forEach((_, i) => {
          if (stringY(i) >= top && stringY(i) <= bottom) energies[i] = 1;
        });
        if (!frame && energies.some(Boolean)) frame = requestAnimationFrame(draw);
      };

      // One strum, the first time the poster is in view.
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          strummed = 0;
          if (!frame) frame = requestAnimationFrame(draw);
        },
        { threshold: 0.4 },
      );
      observer.observe(canvas);
    };

    start().catch((error: unknown) => console.error("Drawing the poster failed", error));

    return () => {
      isCancelled = true;
      pluckRef.current = null;
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [spec]);

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const { top, height } = event.currentTarget.getBoundingClientRect();
    const y = ((event.clientY - top) / height) * posterHeight;
    // Every string between two events is plucked, however fast the pointer moves.
    pluckRef.current?.(pointerRef.current ?? y, y);
    pointerRef.current = y;
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
  };

  return (
    <div className={styles.root}>
      {children}
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-hidden="true"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      />
    </div>
  );
};
