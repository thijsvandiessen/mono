"use client";

import { type Logger, logger as defaultLogger } from "@mono/utils";
import { useTranslations } from "next-intl";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { SoundOff, SoundOn } from "../icons/index.js";
import {
  type PosterSpec,
  atRest,
  drawBackground,
  drawMoon,
  drawTexts,
  posterHeight,
  posterWidth,
  stringCount,
  stringY,
} from "./drawPoster.js";
import type { Orchestra } from "./orchestra.js";

import styles from "./styles.module.css";

interface Props {
  spec: PosterSpec;
  /**
   * The same poster as an image: shown until the canvas is ready, and read by
   * search engines. The canvas covers it, so nobody misses it when it fails.
   */
  children: ReactNode;
  /** Where to report a poster or sound that fails. Defaults to the console. */
  logger?: Logger;
}

/** Seconds between two strings in a strum. */
const strumInterval = 0.06;
const strumEnergy = 0.7;
/** Part of the energy a string keeps per second. */
const decay = 0.3;
/* Below this a string is at rest. A strum is over within 5 seconds, as WCAG 2.2.2 asks. */
const minimumEnergy = 0.01;
/** How close to a string the pointer plucks it. */
const reach = 8;

interface Point {
  x: number;
  y: number;
}

interface Strings {
  /** Plucks every string between two points. */
  pluck: (from: Point, to: Point) => void;
  /** Plucks all strings, from top to bottom. */
  strum: () => void;
}

interface Sound {
  context: AudioContext;
  orchestra: Promise<Orchestra>;
}

/* Most visitors never turn the sound on, so its code is only loaded when they do. */
const loadOrchestra = async (context: AudioContext, seed: string): Promise<Orchestra> => {
  const [{ createOrchestra }, { songOf, songs }] = await Promise.all([
    import("./orchestra.js"),
    import("./songs.js"),
  ]);
  return createOrchestra(context, songs[songOf(seed)]);
};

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
export const LivePoster = ({ spec, children, logger = defaultLogger }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stringsRef = useRef<Strings | null>(null);
  const pointerRef = useRef<Point | null>(null);
  const soundRef = useRef<Sound | null>(null);
  /* The orchestra while the sound is on. A ref, so switching it does not restart the animation. */
  const audibleRef = useRef<Orchestra | null>(null);
  /* What the visitor last chose, for when the sound is still loading. */
  const wantsSoundRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isAudible, setIsAudible] = useState(false);
  const t = useTranslations("ConcertPoster");

  useEffect(
    () => () => {
      soundRef.current?.context.close().catch(() => undefined);
      soundRef.current = null;
      audibleRef.current = null;
    },
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      let motions = Array.from({ length: stringCount }, () => atRest);
      let previous: number | undefined;
      let strumTime = 0;
      let strummed = stringCount;
      let isStrumAudible = false;

      const draw = (timestamp: number) => {
        const elapsed = Math.min(0.1, (timestamp - (previous ?? timestamp)) / 1000);
        previous = timestamp;

        motions = motions.map((motion) => {
          const energy = motion.energy * decay ** elapsed;
          return energy < minimumEnergy ? atRest : { ...motion, energy, age: motion.age + elapsed };
        });

        strumTime += elapsed;
        while (strummed < stringCount && strumTime >= strummed * strumInterval) {
          motions[strummed] = { ...atRest, energy: strumEnergy };
          if (isStrumAudible) audibleRef.current?.play(strummed, strumEnergy);
          strummed += 1;
        }

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(background, 0, 0);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        drawMoon(ctx, spec, motions);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(texts, 0, 0);

        // Stop when every string is at rest, so an idle poster costs nothing.
        const isMoving = strummed < stringCount || motions.some(({ energy }) => energy > 0);
        frame = isMoving ? requestAnimationFrame(draw) : 0;
        if (!isMoving) previous = undefined;
      };

      // Draws the strings at rest, so the poster is there even when its image is not.
      frame = requestAnimationFrame(draw);
      if (isStill) return;

      const animate = () => {
        if (!frame) frame = requestAnimationFrame(draw);
      };

      const startStrum = (withSound: boolean) => {
        isStrumAudible = withSound;
        if (withSound) audibleRef.current?.nextChord();
        strummed = 0;
        strumTime = 0;
        animate();
      };

      const pluck = (from: Point, to: Point) => {
        const top = Math.min(from.y, to.y) - reach;
        const bottom = Math.max(from.y, to.y) + reach;
        const direction = to.y < from.y ? -1 : 1;
        let isHit = false;
        motions = motions.map((motion, i) => {
          if (stringY(i) < top || stringY(i) > bottom) return motion;
          isHit = true;
          audibleRef.current?.play(i, 1);
          return { energy: 1, age: 0, position: to.x / posterWidth, direction };
        });
        if (isHit) animate();
      };

      stringsRef.current = { pluck, strum: () => startStrum(true) };
      setIsReady(true);

      // A strum each time the poster comes into view shows that the strings can move.
      // It is silent: sound only follows something the visitor does.
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.at(-1)?.isIntersecting) startStrum(false);
        },
        { threshold: 0.4 },
      );
      observer.observe(canvas);
    };

    start().catch((error: unknown) => logger.error("Drawing the poster failed", error));

    return () => {
      isCancelled = true;
      stringsRef.current = null;
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [spec, logger]);

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const point = {
      x: ((event.clientX - left) / width) * posterWidth,
      y: ((event.clientY - top) / height) * posterHeight,
    };
    const from = pointerRef.current ?? point;
    pointerRef.current = point;
    // Moving along a string would hold it in place, so only crossing one plucks it.
    if (Math.abs(point.y - from.y) < 1) return;
    stringsRef.current?.pluck(from, point);
  };

  const handleClick = () => stringsRef.current?.strum();

  const switchSound = async ({ context, orchestra: loading }: Sound, next: boolean) => {
    const [orchestra] = await Promise.all([loading, next && context.resume()]);
    // The visitor switched it again, or left, while the sound was loading.
    if (wantsSoundRef.current !== next || soundRef.current?.context !== context) return;
    audibleRef.current = next ? orchestra : null;
    orchestra.volume.setTargetAtTime(next ? 1 : 0, context.currentTime, 0.05);
    if (next) stringsRef.current?.strum();
  };

  const handleSoundClick = () => {
    const next = !isAudible;
    setIsAudible(next);
    wantsSoundRef.current = next;

    // Browsers only allow sound that starts with a click, so nothing is created before.
    if (next && !soundRef.current) {
      const context = new AudioContext();
      soundRef.current = { context, orchestra: loadOrchestra(context, spec.seed) };
    }
    const sound = soundRef.current;
    if (!sound) return;
    switchSound(sound, next).catch((error: unknown) => {
      logger.error("Playing the strings failed", error);
      // Start over at the next click, as the code may load then.
      if (soundRef.current !== sound) return;
      soundRef.current = null;
      audibleRef.current = null;
      wantsSoundRef.current = false;
      setIsAudible(false);
      sound.context.close().catch(() => undefined);
    });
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
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      />
      {isReady && (
        <button
          type="button"
          className={styles.sound}
          aria-label={t("sound")}
          aria-pressed={isAudible}
          title={t("sound")}
          onClick={handleSoundClick}
        >
          {isAudible ? <SoundOn /> : <SoundOff />}
        </button>
      )}
    </div>
  );
};
