import { createRandom } from "./drawPoster.js";

export interface Chord {
  /** MIDI number of the bass note. */
  bass: number;
  /** Semitones of the chord above its bass note. */
  tones: readonly [number, number, number];
}

const minor = (bass: number): Chord => ({ bass, tones: [0, 3, 7] });
const major = (bass: number): Chord => ({ bass, tones: [0, 4, 7] });
const diminished = (bass: number): Chord => ({ bass, tones: [0, 3, 6] });

/* The bass notes, from low to high. */
const [A, Bb, B, C, D, E, F, Fs, G] = [33, 34, 35, 36, 38, 40, 41, 42, 43] as const;

/**
 * Chord progressions of the baroque, all in D. They are centuries old, so free
 * to use. Each strum of a poster plays the next chord.
 */
export const songs = {
  /** The theme many composers wrote variations on. */
  folia: [minor(D), major(A), minor(D), major(C), major(F), major(C), minor(D), major(A)],
  /** Pachelbel's Canon, the only one in D major. */
  canon: [major(D), major(A), minor(B), minor(Fs), major(G), major(D), major(G), major(A)],
  /** Falling fifths, best known from Handel's Passacaglia. */
  passacaglia: [
    minor(D),
    minor(G),
    major(C),
    major(F),
    major(Bb),
    diminished(E),
    major(A),
    minor(D),
  ],
  /** The progression under Greensleeves. */
  romanesca: [major(F), major(C), minor(D), major(A), major(F), major(C), major(A), minor(D)],
  /** The slowly falling bass of baroque laments. */
  lament: [minor(D), major(C), major(Bb), major(A)],
} satisfies Record<string, [Chord, ...Chord[]]>;

export type SongName = keyof typeof songs;

const songNames = Object.keys(songs) as SongName[];

/** The song of a concert: always the same one for the same seed. */
export const songOf = (seed: string): SongName =>
  songNames[Math.floor(createRandom(`${seed}-chords`)() * songNames.length)] ?? "folia";
