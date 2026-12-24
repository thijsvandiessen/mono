import { type PosterPalette, parseColor } from "@mono/site-config";

/** Everything the drawing depends on, so the server and the browser draw the same poster. */
export interface PosterSpec {
  kicker: string;
  brand: string[];
  title: string;
  /** Lines in the white box. A concert without a date has none. */
  dates: { date: string; venue?: string }[];
  website: string;
  palette: PosterPalette;
  /** See `moonPhase`. */
  phase: number;
  /** Decides how each string vibrates, for example the concert's slug. */
  seed: string;
}

/** The units the poster is drawn in; scale the context to get another size. */
export const posterWidth = 1000;
export const posterHeight = 1414;

export const moon = { x: 500, y: 850, radius: 215 };
export const stringCount = 21;

const stringGap = (moon.radius * 2) / (stringCount + 1);
export const stringY = (index: number) => moon.y - moon.radius + stringGap * (index + 1);

/** How a string moves on top of its resting shape. `energy` is 0 for a string at rest. */
export interface StringMotion {
  energy: number;
  /** Seconds since the string was plucked. */
  age: number;
  /** Where it was plucked, from 0 (left) to 1 (right): it bends most there. */
  position: number;
  /** 1 when it was pulled down, -1 when it was pulled up. */
  direction: number;
}

export const atRest: StringMotion = { energy: 0, age: 0, position: 0.5, direction: 1 };

/** How far a string that has just been plucked bends. */
const maxBend = 52;
/** Swings per second: slow enough to follow with the eye. */
const swingRate = 2.4;

/** How far a string is from its resting place at `x`. It is fixed at both sides of the poster. */
export const bendAt = (x: number, { energy, age, position, direction }: StringMotion): number => {
  if (!energy) return 0;
  const peak = Math.min(0.9, Math.max(0.1, position));
  // Moves the top of the sine from the middle to where the string was plucked.
  const u = (x / posterWidth) ** (Math.log(0.5) / Math.log(peak));
  const swing = Math.cos(2 * Math.PI * swingRate * age);
  return maxBend * energy * direction * swing * Math.sin(Math.PI * u);
};

/** A small seeded random generator (mulberry32 over an FNV-1a hash). */
export const createRandom = (seed: string) => {
  let state = 2_166_136_261;
  for (const char of seed) state = Math.imul(state ^ (char.codePointAt(0) ?? 0), 16_777_619);
  return () => {
    state = Math.trunc(state + 0x6d_2b_79_f5);
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
};

const withAlpha = (color: string, alpha: number) =>
  `rgba(${parseColor(color).map(Math.round).join(", ")}, ${alpha})`;

export const drawBackground = (ctx: CanvasRenderingContext2D, { palette, seed }: PosterSpec) => {
  const random = createRandom(`${seed}-background`);
  const jitter = () => (random() - 0.5) * 260;

  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, posterWidth, posterHeight);

  const corners = [
    [120, 120],
    [880, 160],
    [160, 1080],
    [900, 1300],
  ] as const;
  corners.forEach(([left, top], index) => {
    const [x, y] = [left + jitter(), top + jitter()];
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 860);
    const color = palette.glows[index] ?? palette.background;
    // Eased stops: a linear fade shows a visible edge.
    for (const stop of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
      glow.addColorStop(stop, withAlpha(color, Math.cos((stop * Math.PI) / 2) ** 2));
    }
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, posterWidth, posterHeight);
  });
};

/** The lit part of the moon at height `dy` from its centre, as offsets from the middle. */
export const litSpan = (phase: number, dy: number): [number, number] => {
  const edge = Math.sqrt(Math.max(0, moon.radius ** 2 - dy ** 2));
  const terminator = Math.cos(2 * Math.PI * phase) * edge;
  return phase < 0.5 ? [terminator, edge] : [-edge, -terminator];
};

const traceLitPart = (ctx: CanvasRenderingContext2D, phase: number) => {
  const steps = Array.from({ length: 91 }, (_, i) => -Math.cos((i / 90) * Math.PI) * moon.radius);
  ctx.beginPath();
  for (const dy of steps) ctx.lineTo(moon.x + litSpan(phase, dy)[0], moon.y + dy);
  for (const dy of steps.toReversed()) ctx.lineTo(moon.x + litSpan(phase, dy)[1], moon.y + dy);
  ctx.closePath();
};

/*
 * A string is straight, except where it crosses the moon: there it vibrates in
 * a standing wave. Several faint copies show the blur of a moving string.
 */
const drawString = (
  ctx: CanvasRenderingContext2D,
  index: number,
  harmonic: number,
  motion: StringMotion,
) => {
  const y = stringY(index);
  const edge = Math.sqrt(moon.radius ** 2 - (y - moon.y) ** 2);
  const amplitude = stringGap * (0.85 + motion.energy * 1.2);
  const copies = 7;
  // A string at rest is straight outside the moon, so two points are enough there.
  const outerSteps = motion.energy ? 16 : 1;
  const lineTo = (x: number, offset = 0) => ctx.lineTo(x, y + offset + bendAt(x, motion));

  for (let copy = 0; copy < copies; copy += 1) {
    const swing = Math.cos((copy / (copies - 1)) * Math.PI);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let step = 1; step <= outerSteps; step += 1) {
      lineTo((step / outerSteps) * (moon.x - edge));
    }
    for (let step = 1; step <= 72; step += 1) {
      const u = step / 72;
      lineTo(moon.x - edge + u * edge * 2, Math.sin(u * Math.PI * harmonic) * amplitude * swing);
    }
    for (let step = 1; step <= outerSteps; step += 1) {
      lineTo(moon.x + edge + (step / outerSteps) * (posterWidth - moon.x - edge));
    }
    ctx.stroke();
  }
};

export const drawMoon = (
  ctx: CanvasRenderingContext2D,
  { palette, phase, seed }: PosterSpec,
  motions: StringMotion[] = [],
) => {
  const random = createRandom(seed);
  const harmonics = Array.from({ length: stringCount }, () => 1 + Math.floor(random() * 6));
  const drawStrings = () =>
    harmonics.forEach((harmonic, i) => drawString(ctx, i, harmonic, motions[i] ?? atRest));

  const halo = ctx.createRadialGradient(moon.x, moon.y, 120, moon.x, moon.y, 430);
  halo.addColorStop(0, withAlpha(palette.moon, 0.3));
  halo.addColorStop(1, withAlpha(palette.moon, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, moon.y - 430, posterWidth, 860);

  ctx.lineWidth = 1;
  ctx.strokeStyle = withAlpha(palette.moon, 0.2);
  drawStrings();

  ctx.save();
  traceLitPart(ctx, phase);
  ctx.fillStyle = withAlpha(palette.moon, 0.26);
  ctx.fill();
  ctx.clip();
  ctx.lineWidth = 2;
  ctx.strokeStyle = withAlpha(palette.moon, 0.8);
  drawStrings();
  ctx.restore();
};

interface TextStyle {
  size: number;
  color: string;
  family: string;
  /** Space between letters, as a part of the size. */
  tracking?: number;
  /** Outline that makes the letters heavier, as a part of the size. */
  weight?: number;
}

const segmenter = new Intl.Segmenter();
const lettersOf = (text: string) => Array.from(segmenter.segment(text), ({ segment }) => segment);

/* Letter by letter, as `ctx.letterSpacing` is not available in every browser. */
const measure = (ctx: CanvasRenderingContext2D, text: string, style: TextStyle) => {
  ctx.font = `700 ${style.size}px ${style.family}`;
  const gap = style.size * (style.tracking ?? 0);
  return lettersOf(text).reduce((width, char) => width + ctx.measureText(char).width + gap, -gap);
};

const drawText = (ctx: CanvasRenderingContext2D, text: string, y: number, style: TextStyle) => {
  let x = (posterWidth - measure(ctx, text, style)) / 2;
  ctx.fillStyle = style.color;
  ctx.strokeStyle = style.color;
  ctx.lineWidth = style.size * (style.weight ?? 0);
  ctx.lineJoin = "round";
  for (const char of lettersOf(text)) {
    ctx.fillText(char, x, y);
    if (style.weight) ctx.strokeText(char, x, y);
    x += ctx.measureText(char).width + style.size * (style.tracking ?? 0);
  }
};

/** The style, made smaller when the text would be wider than `width`. */
const fit = (ctx: CanvasRenderingContext2D, text: string, style: TextStyle, width: number) => ({
  ...style,
  size: Math.min(style.size, (style.size * width) / measure(ctx, text, style)),
});

const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length));

/** Splits a text in at most two lines: at a dash, or else as equal in width as possible. */
export const balanceLines = (text: string, maxLength: number): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const dash = words.findIndex((word) => /^[-–—]$/.test(word));
  if (dash > 0 && dash < words.length - 1) {
    return [words.slice(0, dash).join(" "), words.slice(dash + 1).join(" ")];
  }
  if (text.length <= maxLength || words.length < 2) return [words.join(" ")];
  const splits = words.slice(1).map((_, i) => {
    return [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")];
  });
  return splits.reduce((best, lines) => (longest(lines) < longest(best) ? lines : best));
};

export const drawTexts = (ctx: CanvasRenderingContext2D, spec: PosterSpec, family: string) => {
  const { palette } = spec;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const caps = { family, tracking: 0.05, weight: 0.03 };
  drawText(ctx, spec.kicker.toUpperCase(), 108, { ...caps, size: 44, color: palette.text });

  let y = 118;
  for (const line of spec.brand) {
    const text = line.toUpperCase();
    const style = fit(
      ctx,
      text,
      { ...caps, size: 176, color: palette.brand, tracking: 0.07, weight: 0.055 },
      860,
    );
    y += style.size * 0.88;
    drawText(ctx, text, y, style);
  }

  ctx.fillStyle = withAlpha(palette.text, 0.6);
  ctx.fillRect(posterWidth / 2 - 210, y + 42, 420, 2);

  const lines = balanceLines(spec.title.toUpperCase(), 24);
  y += lines.length > 1 ? 48 : 60;
  for (const line of lines) {
    const size = lines.length > 1 ? 48 : 58;
    y += size * 1.05;
    drawText(ctx, line, y, fit(ctx, line, { ...caps, size, color: palette.text }, 860));
  }

  if (spec.dates.length > 0) {
    const rowHeight = spec.dates.some(({ venue }) => venue) ? 88 : 52;
    const height = spec.dates.length * rowHeight + 36;
    const top = 1306 - height;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(90, top, 820, height);
    spec.dates.forEach(({ date, venue }, index) => {
      const row = top + 18 + index * rowHeight;
      const text = date.toUpperCase();
      const dateStyle = { ...caps, size: 33, color: palette.accent, weight: 0.02 };
      drawText(ctx, text, row + 38, fit(ctx, text, dateStyle, 750));
      if (!venue) return;
      const venueStyle = { family, size: 27, color: palette.ink };
      drawText(ctx, venue, row + 74, fit(ctx, venue, venueStyle, 750));
    });
  }

  drawText(ctx, spec.website.toUpperCase(), 1370, { ...caps, size: 36, color: "#ffffff" });
};

/**
 * Draws the poster of a concert: the moon (lundi, the day of the moon) as it
 * stands on the night of the concert, made of vibrating strings.
 */
export const drawPoster = (ctx: CanvasRenderingContext2D, spec: PosterSpec, fontFamily: string) => {
  drawBackground(ctx, spec);
  drawMoon(ctx, spec);
  drawTexts(ctx, spec, fontFamily);
};
