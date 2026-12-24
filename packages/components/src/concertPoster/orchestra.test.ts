import { describe, expect, it } from "vitest";

import { stringCount } from "./drawPoster.js";
import { pitchOf, progression } from "./orchestra.js";

const pitchesOf = (chord: (typeof progression)[number]) =>
  Array.from({ length: stringCount }, (_, i) => pitchOf(i, chord));

/** The names of the notes, whatever their octave. */
const notesOf = (chord: (typeof progression)[number]) => {
  const names = ["A", "Bb", "B", "C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#"];
  const notes = pitchesOf(chord).map(
    (pitch) => names[((Math.round(12 * Math.log2(pitch / 440)) % 12) + 12) % 12],
  );
  return [...new Set(notes)].toSorted();
};

describe("pitchOf", () => {
  it.each(progression)("goes from high at the top to low at the bottom in %o", (chord) => {
    const pitches = pitchesOf(chord);
    expect(pitches).toEqual(pitches.toSorted((a, b) => b - a));
    expect(pitches.at(-1)).toBeGreaterThanOrEqual(55);
    expect(pitches[0]).toBeLessThan(1400);
  });

  it("is tuned to A = 440", () => {
    expect(progression.map(pitchesOf)[0]).toContainEqual(expect.closeTo(440, 3));
  });
});

describe("progression", () => {
  it("starts in D minor and ends on its dominant", () => {
    const notes = progression.map(notesOf);
    expect(notes[0]).toEqual(["A", "D", "F"]);
    expect(notes.at(-1)).toEqual(["A", "C#", "E"]);
  });
});
