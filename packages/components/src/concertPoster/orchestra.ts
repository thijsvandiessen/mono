import { createRandom, stringCount } from "./drawPoster.js";

/*
 * Semitones above the lowest string, from bottom to top: a wide open chord in
 * the bass, closer together higher up. All notes are of one major pentatonic
 * scale, so any strings sound good together.
 */
const chord = [
  0, 7, 12, 16, 19, 21, 24, 26, 28, 31, 33, 36, 38, 40, 43, 45, 48, 50, 52, 55, 57,
] as const;
/** D2 in hertz, in reach of the cellos and double basses. */
const lowestNote = 73.42;

/** The pitch of a string in hertz. String 0 is at the top and sounds highest. */
export const pitchOf = (index: number): number =>
  lowestNote * 2 ** ((chord[stringCount - 1 - index] ?? 0) / 12);

/** The players of one part: how far each is out of tune (in cents) and where they sit. */
const players = [
  { detune: -9, pan: -0.5, vibrato: 4.9 },
  { detune: 1, pan: 0.05, vibrato: 5.4 },
  { detune: 8, pan: 0.45, vibrato: 5.9 },
] as const;

/** Seconds a bowed note takes to fade out after its swell. */
const release = 3.2;
/** Seconds before the same string can sound again. */
const minimumInterval = 0.15;

export interface Orchestra {
  /** Plays a string: a pluck, followed by the section that takes over the note. */
  play: (index: number, energy: number) => void;
  /** Everything it plays goes through here, so it can fade in and out. */
  volume: AudioParam;
}

/** The echo of a hall: noise that dies out. */
const createHall = (context: BaseAudioContext) => {
  const length = Math.round(context.sampleRate * 2.6);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (const channel of [0, 1]) {
    const random = createRandom(`hall-${channel}`);
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      samples[i] = (random() * 2 - 1) * (1 - i / length) ** 3.2;
    }
  }
  const hall = context.createConvolver();
  hall.buffer = buffer;
  return hall;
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

/** Connects the nodes one after the other. */
const chain = (...nodes: AudioNode[]) => {
  nodes.reduce((from, to) => from.connect(to));
};

/**
 * A synthesized string orchestra, without any audio files: every string of the
 * poster is a part played by a few slightly different players in a hall.
 */
export const createOrchestra = (context: BaseAudioContext): Orchestra => {
  const input = createGain(context, 1.6);
  const output = createGain(context, 1);
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.005;
  limiter.release.value = 0.3;

  // The resonances of a wooden body, which make a sawtooth sound like a string.
  const body = [
    createFilter(context, "highpass", 45),
    createFilter(context, "peaking", 280, 4, 1.4),
    createFilter(context, "peaking", 480, 3, 1.6),
    createFilter(context, "peaking", 1300, -5, 0.9),
    createFilter(context, "peaking", 2700, 3, 1.1),
    createFilter(context, "highshelf", 6000, -9),
  ];
  const dry = createGain(context, 0.7);
  // The limiter lets short peaks through, so leave some room for them.
  chain(input, ...body, dry, output, limiter, createGain(context, 0.75), context.destination);
  chain(body.at(-1) ?? input, createHall(context), createGain(context, 0.55), output);

  const lastPlayed = new Map<number, { time: number; voice: GainNode }>();

  const play = (index: number, energy: number) => {
    const now = context.currentTime;
    const last = lastPlayed.get(index);
    if (last && now - last.time < minimumInterval) return;
    // A string has one sound at a time.
    last?.voice.gain.setTargetAtTime(0, now, 0.06);

    const pitch = pitchOf(index);
    const end = now + 0.35 + release;
    const voice = createGain(context, 1);
    voice.connect(input);
    lastPlayed.set(index, { time: now, voice });

    // The higher the note, the less bright it may be, or it gets shrill.
    const tone = createFilter(context, "lowpass", pitch * 2, 0, 0.5);
    tone.frequency.setTargetAtTime(Math.min(5200, pitch * 5 + 500), now, 0.18);
    tone.frequency.setTargetAtTime(Math.min(1800, pitch * 2 + 200), now + 0.6, 1);
    const bow = createGain(context, 0);
    bow.gain.setValueAtTime(0, now);
    bow.gain.linearRampToValueAtTime(0.075 * energy, now + 0.35);
    bow.gain.setTargetAtTime(0, now + 0.35, release / 5);
    chain(tone, bow, voice);

    players.forEach(({ detune, pan, vibrato }, player) => {
      const part = context.createOscillator();
      part.type = "sawtooth";
      part.frequency.value = pitch;
      part.detune.value = detune;
      const seat = context.createStereoPanner();
      seat.pan.value = pan;
      chain(part, seat, tone);

      // Vibrato starts once the note is there, as with a real player.
      const wobble = context.createOscillator();
      wobble.frequency.value = vibrato + (index % 4) * 0.13;
      const depth = createGain(context, 0);
      depth.gain.setValueAtTime(0, now + 0.15);
      depth.gain.linearRampToValueAtTime(9, now + 0.8);
      wobble.connect(depth).connect(part.detune);

      // Nobody starts at exactly the same moment.
      const start = now + player * 0.012;
      part.start(start);
      wobble.start(start);
      part.stop(end);
      wobble.stop(end);
      if (player === 0) part.addEventListener("ended", () => voice.disconnect());
    });

    const pluck = context.createOscillator();
    pluck.type = "triangle";
    pluck.frequency.value = pitch;
    const finger = createGain(context, 0);
    finger.gain.setValueAtTime(0, now);
    finger.gain.linearRampToValueAtTime(0.16 * energy, now + 0.006);
    finger.gain.setTargetAtTime(0, now + 0.006, 0.13);
    chain(pluck, finger, voice);
    pluck.start(now);
    pluck.stop(now + 1);
  };

  return { play, volume: output.gain };
};
