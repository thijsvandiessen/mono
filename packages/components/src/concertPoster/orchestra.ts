import { createRandom, stringCount } from "./drawPoster.js";

interface Chord {
  /** MIDI number of the bass note. */
  bass: number;
  /** Semitones of the chord above its bass note. */
  tones: readonly [number, number, number];
}

const minor = [0, 3, 7] as const;
const major = [0, 4, 7] as const;

/** La Folia, the progression many baroque composers wrote variations on, in D minor. */
export const progression: readonly Chord[] = [
  { bass: 38, tones: minor }, // D minor
  { bass: 33, tones: major }, // A
  { bass: 38, tones: minor }, // D minor
  { bass: 36, tones: major }, // C
  { bass: 41, tones: major }, // F
  { bass: 36, tones: major }, // C
  { bass: 38, tones: minor }, // D minor
  { bass: 33, tones: major }, // A
];

/** The A above middle C, in hertz. */
const concertPitch = 440;

/**
 * The pitch of a string in hertz. String 0 is at the top and sounds highest.
 * Like on a harpsichord, two neighbouring strings share a note. The lowest
 * notes are an octave apart, so the bass stays clear.
 */
export const pitchOf = (index: number, { bass, tones }: Chord): number => {
  const course = Math.floor((stringCount - 1 - index) / 2);
  const step = course - 1;
  const interval =
    course === 0
      ? 0
      : 12 + 12 * Math.floor(step / tones.length) + (tones[step % tones.length] ?? 0);
  return concertPitch * 2 ** ((bass + interval - 69) / 12);
};

/*
 * The players of one part: how far each is out of tune (in cents), where they sit
 * and how loud they are. One leads: equally loud players would cancel each other
 * out now and then, which sounds like a tremolo.
 */
const players = [
  { detune: -4, pan: -0.4, vibrato: 4.7, level: 0.35 },
  { detune: 0, pan: 0.05, vibrato: 5.1, level: 1 },
  { detune: 6, pan: 0.35, vibrato: 5.4, level: 0.35 },
] as const;
/** In cents: baroque players kept vibrato for ornaments, so it is barely there. */
const vibratoDepth = 1.5;

/** Seconds until a bowed note is at its loudest. */
const swell = 0.09;
/** Seconds after which a note is silent. */
const noteLength = 1.8;
/** Where the quill plucks, as a part of the string: near the end, for a bright and nasal sound. */
const quillPosition = 1 / 9;
/** Seconds before the same string can sound again. */
const minimumInterval = 0.15;

export interface Orchestra {
  /** Plays a string: a harpsichord pluck together with a short bowed note. */
  play: (index: number, energy: number) => void;
  /** Moves all strings to the next chord of the progression. The first call starts it. */
  nextChord: () => void;
  /** Everything it plays goes through here, so it can fade in and out. */
  volume: AudioParam;
}

/** The echo of a small room with a wooden floor: noise that dies out quickly. */
const createRoom = (context: BaseAudioContext) => {
  const length = Math.round(context.sampleRate * 0.7);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (const channel of [0, 1]) {
    const random = createRandom(`room-${channel}`);
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      samples[i] = (random() * 2 - 1) * (1 - i / length) ** 3;
    }
  }
  const room = context.createConvolver();
  room.buffer = buffer;
  return room;
};

const createFilter = (
  context: BaseAudioContext,
  type: BiquadFilterType,
  frequency: number,
  gain = 0,
  q = 1,
) => {
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.gain.value = gain;
  filter.Q.value = q;
  return filter;
};

const createGain = (context: BaseAudioContext, value: number) => {
  const gain = context.createGain();
  gain.gain.value = value;
  return gain;
};

/** The overtones of a string that is plucked near its end. */
const createHarpsichordWave = (context: BaseAudioContext) => {
  const overtones = Array.from({ length: 40 }, (_, n) =>
    n === 0 ? 0 : Math.sin(n * Math.PI * quillPosition) / n,
  );
  return context.createPeriodicWave(
    new Float32Array(overtones.length),
    new Float32Array(overtones),
  );
};

/** Connects the nodes one after the other. */
const chain = (...nodes: AudioNode[]) => {
  nodes.reduce((from, to) => from.connect(to));
};

/**
 * A synthesized baroque orchestra, without any audio files: every string of the
 * poster is a harpsichord note, doubled by a few players on gut strings.
 */
export const createOrchestra = (context: BaseAudioContext): Orchestra => {
  const input = createGain(context, 2.6);
  const output = createGain(context, 1);
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.005;
  limiter.release.value = 0.3;

  // The resonances of a wooden body, which make a sawtooth sound like a string. Gut
  // is warmer than steel, so there is little left at the top.
  const body = [
    createFilter(context, "highpass", 45),
    createFilter(context, "peaking", 280, 4, 1.4),
    createFilter(context, "peaking", 480, 3, 1.6),
    createFilter(context, "peaking", 1300, -5, 0.9),
    createFilter(context, "peaking", 2300, 2, 1.1),
    createFilter(context, "highshelf", 3800, -14),
  ];
  const dry = createGain(context, 0.8);
  // The harpsichord goes around the body: its brightness is what sets it apart.
  const harpsichord = createGain(context, 3.2);
  const room = createRoom(context);
  // The limiter lets short peaks through, so leave some room for them.
  chain(input, ...body, dry, output, limiter, createGain(context, 0.75), context.destination);
  chain(body.at(-1) ?? input, room, createGain(context, 0.4), output);
  chain(harpsichord, dry);
  harpsichord.connect(room);

  const quill = createHarpsichordWave(context);
  const lastPlayed = new Map<number, { time: number; voices: GainNode[] }>();
  let chord = progression[0]!;
  let strums = 0;

  const nextChord = () => {
    chord = progression[strums % progression.length]!;
    strums += 1;
  };

  const play = (index: number, energy: number) => {
    const now = context.currentTime;
    const last = lastPlayed.get(index);
    if (last && now - last.time < minimumInterval) return;
    // A string has one sound at a time.
    last?.voices.forEach((voice) => voice.gain.setTargetAtTime(0, now, 0.03));

    const pitch = pitchOf(index, chord);
    const end = now + noteLength;
    const bowed = createGain(context, 1);
    bowed.connect(input);
    const plucked = createGain(context, 1);
    plucked.connect(harpsichord);
    lastPlayed.set(index, { time: now, voices: [bowed, plucked] });

    // The higher the note, the less bright it may be, or it gets shrill.
    const tone = createFilter(context, "lowpass", Math.min(3200, pitch * 4 + 300), 0, 0.5);
    tone.frequency.setTargetAtTime(Math.min(1400, pitch * 2 + 150), now + swell, 0.25);
    const bow = createGain(context, 0);
    bow.gain.setValueAtTime(0, now);
    bow.gain.linearRampToValueAtTime(0.1 * energy, now + swell);
    bow.gain.setTargetAtTime(0, now + swell, 0.28);
    chain(tone, bow, bowed);

    players.forEach(({ detune, pan, vibrato, level }, player) => {
      const part = context.createOscillator();
      part.type = "sawtooth";
      part.frequency.value = pitch;
      part.detune.value = detune;
      const seat = context.createStereoPanner();
      seat.pan.value = pan;
      chain(part, seat, createGain(context, level), tone);

      const wobble = context.createOscillator();
      wobble.frequency.value = vibrato;
      const depth = createGain(context, vibratoDepth);
      wobble.connect(depth).connect(part.detune);

      // Nobody starts at exactly the same moment.
      const start = now + player * 0.008;
      part.start(start);
      wobble.start(start);
      part.stop(end);
      wobble.stop(end);
      if (player === 0) part.addEventListener("ended", () => bowed.disconnect());
    });

    // Low strings ring longer than high ones.
    const ring = Math.min(0.34, 0.12 + 22 / pitch);
    const pluck = context.createOscillator();
    pluck.setPeriodicWave(quill);
    pluck.frequency.value = pitch;
    // Neighbouring strings share a note, but are never perfectly in tune.
    pluck.detune.value = index % 2 ? 2 : -2;
    const quillTone = createFilter(context, "lowpass", 9000, 0, 0.5);
    quillTone.frequency.setTargetAtTime(Math.min(4500, pitch * 6 + 600), now, 0.12);
    const finger = createGain(context, 0);
    finger.gain.setValueAtTime(0, now);
    finger.gain.linearRampToValueAtTime(0.13 * energy, now + 0.002);
    finger.gain.setTargetAtTime(0, now + 0.002, ring);
    chain(pluck, quillTone, finger, plucked);
    pluck.start(now);
    pluck.stop(end);
    pluck.addEventListener("ended", () => plucked.disconnect());
  };

  return { play, nextChord, volume: output.gain };
};
