import { describe, expect, it } from "vitest";

import { stringCount } from "./drawPoster.js";
import { pitchOf } from "./orchestra.js";
import { type Chord, songOf, songs } from "./songs.js";

const pitchesOf = (chord: Chord) =>
  Array.from({ length: stringCount }, (_, i) => pitchOf(i, chord));

/** The names of the notes, whatever their octave. */
const notesOf = (chord: Chord) => {
  const names = ["A", "Bb", "B", "C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#"];
  const notes = pitchesOf(chord).map(
    (pitch) => names[((Math.round(12 * Math.log2(pitch / 440)) % 12) + 12) % 12],
  );
  return [...new Set(notes)].toSorted();
};

describe("pitchOf", () => {
  it.each(Object.values(songs).flat())(
    "goes from high at the top to low at the bottom in %o",
    (chord) => {
      const pitches = pitchesOf(chord);
      expect(pitches).toEqual(pitches.toSorted((a, b) => b - a));
      expect(pitches.at(-1)).toBeGreaterThanOrEqual(55);
      expect(pitches[0]).toBeLessThan(1600);
    },
  );

  it("is tuned to A = 440", () => {
    expect(pitchesOf(songs.folia[0])).toContainEqual(expect.closeTo(440, 3));
  });
});

describe("songs", () => {
  it("plays La Folia from D minor to its dominant", () => {
    const notes = songs.folia.map(notesOf);
    expect(notes[0]).toEqual(["A", "D", "F"]);
    expect(notes.at(-1)).toEqual(["A", "C#", "E"]);
  });

  it("gives a concert its own song, the same on every visit", () => {
    const seeds = Array.from({ length: 40 }, (_, i) => `/concerten/${i}`);
    expect(new Set(seeds.map(songOf))).toEqual(new Set(Object.keys(songs)));
    expect(seeds.map(songOf)).toEqual(seeds.map(songOf));
  });
});
