// A small lo-fi band, all made on the spot: an electric piano, a bass, a kalimba for the
// tune and a dusty drum kit, through a tape that's warm, a bit wobbly and echoes.
// Every note on offer fits every chord, so whatever gets written sounds fine.

export const STEPS = 16;
/** Top to bottom: six notes of C major pentatonic. */
export const NOTES = [
  { name: 'G', hz: 783.99 },
  { name: 'E', hz: 659.26 },
  { name: 'D', hz: 587.33 },
  { name: 'C', hz: 523.25 },
  { name: 'A', hz: 440 },
  { name: 'G', hz: 392 },
] as const;
export const DRUMS = ['hat', 'snare', 'kick'] as const;
export const ROWS = NOTES.length + DRUMS.length;

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** Four bars each, as a bass note and the chord over it. */
export const MOODS = {
  morning: [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 67]], [38, [53, 57, 60, 64]], [36, [52, 55, 59, 62]]],
  rain: [[45, [55, 60, 64, 67]], [41, [57, 60, 64, 67]], [36, [55, 59, 62, 64]], [43, [53, 57, 59, 64]]],
  train: [[38, [53, 57, 60, 64]], [43, [53, 59, 64, 69]], [36, [52, 55, 59, 62]], [45, [55, 60, 64, 71]]],
  midnight: [[41, [55, 57, 60, 64]], [43, [55, 57, 60, 62]], [45, [55, 59, 60, 64]], [45, [55, 57, 60, 64]]],
} satisfies Record<string, [number, number[]][]>;
export type Mood = keyof typeof MOODS;
export const MOOD_IDS = Object.keys(MOODS) as Mood[];

/** Where each knob stands, 0 to 1. */
export const KNOBS = { warmth: 0.55, wobble: 0.4, echo: 0.35, vinyl: 0.4, rain: 0, tempo: 0.4 };
export type Knob = keyof typeof KNOBS;
export const KNOB_IDS = Object.keys(KNOBS) as Knob[];
export type Song = { grid: boolean[][]; mood: Mood; knobs: Record<Knob, number> };

const row = (s: string) => [...s].map((c) => c === '1');
export const FIRST: Song = {
  mood: 'morning',
  knobs: KNOBS,
  grid: [
    row('0000000000010000'),
    row('0010000000100000'),
    row('0000010000000000'),
    row('1000000010000000'),
    row('0000000100000100'),
    row('0000000000000000'),
    row('1011101110111011'),
    row('0000100000001000'),
    row('1000001010010000'),
  ],
};
export const isSong = (v: unknown): v is Song => {
  const s = v as Song | null;
  return !!s && Object.hasOwn(MOODS, s.mood) && Array.isArray(s.grid) && s.grid.length === ROWS && s.grid.every((r) => Array.isArray(r) && r.length === STEPS) && !!s.knobs && KNOB_IDS.every((k) => Number.isFinite(s.knobs[k]));
};
export const bpmOf = (tempo: number) => Math.round(58 + tempo * 36);

const pick = <T,>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)];
/** Something new: a short phrase that wanders by small steps, then comes back with a change. */
export function surprise(knobs: Song['knobs'], not?: Mood): Song {
  const tune = NOTES.map(() => Array<boolean>(STEPS).fill(false));
  const rhythm = pick(['10010010', '10100100', '00101001', '10000110', '01001010']);
  let at = 1 + Math.floor(Math.random() * 4);
  const phrase: [number, number][] = [];
  [...rhythm].forEach((c, step) => {
    if (c !== '1') return;
    phrase.push([at, step]);
    at = Math.min(NOTES.length - 1, Math.max(0, at + pick([-2, -1, -1, 1, 1, 2])));
  });
  phrase.forEach(([note, step]) => (tune[note][step] = true));
  phrase.slice(0, -1).forEach(([note, step]) => (tune[note][step + 8] = true));
  tune[pick([1, 3, 4])][pick([13, 14])] = true;
  return {
    knobs,
    mood: pick(MOOD_IDS.filter((m) => m !== not)),
    grid: [
      ...tune,
      row(pick(['1011101110111011', '1010101010101010', '1110111011101110', '0010001000100010'])),
      row(pick(['0000100000001000', '0000100000001001', '0000100100001000'])),
      row(pick(['1000001010010000', '1001000010100000', '1000000010100100', '1010000010000010'])),
    ],
  };
}

type Ctx = BaseAudioContext;
const fade = (c: Ctx, to: AudioNode, t: number, loud: number, seconds: number, attack = 0.004) => {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + seconds);
  g.connect(to);
  return g;
};
const sine = (c: Ctx, to: AudioNode | AudioParam, t: number, hz: number, seconds: number, type: OscillatorType = 'sine') => {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  o.connect(to as AudioNode);
  o.start(t);
  o.stop(t + seconds + 0.05);
  return o;
};
/** An electric piano: one sine bends another, more at the start than at the end. */
function piano(c: Ctx, to: AudioNode, t: number, hz: number, loud: number, seconds: number) {
  const body = sine(c, fade(c, to, t, loud, seconds, 0.012), t, hz, seconds);
  const bend = c.createGain();
  bend.gain.setValueAtTime(hz * 1.1, t);
  bend.gain.exponentialRampToValueAtTime(hz * 0.12, t + seconds * 0.5);
  bend.connect(body.frequency);
  sine(c, bend, t, hz, seconds);
  sine(c, fade(c, to, t, loud * 0.09, 0.22), t, hz * 7, 0.25);
}
/** A kalimba: a soft note with a short bright tap on top. */
function pluck(c: Ctx, to: AudioNode, t: number, hz: number, loud = 0.24) {
  sine(c, fade(c, to, t, loud, 1.5), t, hz, 1.5);
  sine(c, fade(c, to, t, loud * 0.3, 0.5), t, hz * 2.01, 0.5);
  sine(c, fade(c, to, t, loud * 0.22, 0.09), t, hz * 5.4, 0.1);
}
function bass(c: Ctx, to: AudioNode, t: number, hz: number, seconds: number) {
  const g = fade(c, to, t, 0.34, seconds, 0.02);
  sine(c, g, t, hz, seconds);
  sine(c, fade(c, to, t, 0.07, seconds * 0.6, 0.02), t, hz * 2, seconds, 'triangle');
}
const noises = new WeakMap<Ctx, AudioBuffer>();
const noise = (c: Ctx) => {
  let b = noises.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(c, b);
  }
  return b;
};
function brush(c: Ctx, to: AudioNode, t: number, type: BiquadFilterType, hz: number, seconds: number, loud: number, q = 0.7) {
  const src = c.createBufferSource();
  const f = c.createBiquadFilter();
  src.buffer = noise(c);
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  src.connect(f).connect(fade(c, to, t, loud, seconds, 0.002));
  src.start(t, Math.random() * 1.5);
  src.stop(t + seconds + 0.05);
}
const kit: Record<(typeof DRUMS)[number], (c: Ctx, to: AudioNode, t: number, loud: number) => void> = {
  hat: (c, to, t, loud) => brush(c, to, t, 'bandpass', 7200, 0.045, 0.2 * loud, 0.8),
  snare: (c, to, t, loud) => {
    brush(c, to, t, 'bandpass', 1900, 0.15, 0.5 * loud, 0.6);
    sine(c, fade(c, to, t, 0.16 * loud, 0.09, 0.002), t, 185, 0.1, 'triangle');
  },
  kick: (c, to, t, loud) => {
    const o = sine(c, fade(c, to, t, 0.8 * loud, 0.24, 0.002), t, 120, 0.3);
    o.frequency.exponentialRampToValueAtTime(50, t + 0.06);
  },
};

/** A loop of sound that fills `seconds`, written once and played round and round. */
function loop(c: Ctx, to: AudioNode, seconds: number, write: (d: Float32Array, rate: number) => void) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  write(b.getChannelData(0), c.sampleRate);
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = 0;
  src.buffer = b;
  src.loop = true;
  src.connect(g).connect(to);
  src.start();
  return g.gain;
}

/** The studio: where the band plugs in, and what the knobs are wired to. */
export function studio(c: Ctx, out: AudioNode) {
  const bus = c.createGain();
  const ducked = c.createGain();
  const drums = c.createGain();
  const warm = c.createBiquadFilter();
  warm.type = 'lowpass';
  warm.Q.value = 0.4;
  // The tape doesn't run quite evenly: one slow drift, one quick flutter.
  const tape = c.createDelay(0.1);
  tape.delayTime.value = 0.02;
  const drift = c.createGain();
  const flutter = c.createGain();
  sine(c, drift, 0, 0.55, 1e6);
  sine(c, flutter, 0, 5.3, 1e6);
  drift.connect(tape.delayTime);
  flutter.connect(tape.delayTime);
  const press = c.createWaveShaper();
  press.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i - 512) / 512) * 1.7) / 1.35);
  const level = c.createDynamicsCompressor();
  level.threshold.value = -16;
  level.ratio.value = 3;
  ducked.connect(bus);
  drums.connect(bus);
  bus.connect(warm).connect(tape).connect(press).connect(level).connect(out);

  const send = c.createGain();
  const echo = c.createDelay(2);
  const again = c.createGain();
  const dull = c.createBiquadFilter();
  dull.type = 'lowpass';
  dull.frequency.value = 1900;
  again.gain.value = 0.42;
  send.connect(echo).connect(dull).connect(bus);
  dull.connect(again).connect(echo);
  // A small, soft room.
  const room = c.createConvolver();
  const air = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate);
  for (const ch of [0, 1]) {
    const d = air.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
  }
  room.buffer = air;
  const wet = c.createGain();
  wet.gain.value = 0.16;
  room.connect(wet).connect(bus);
  for (const to of [send, room]) ducked.connect(to);

  const vinyl = loop(c, level, 7, (d, rate) => {
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.012;
    for (let n = 0; n < 90; n++) {
      const at = Math.floor(Math.random() * (d.length - 200));
      const loud = Math.random() ** 3 * 0.55 + 0.05;
      const long = rate * (0.0004 + Math.random() * 0.0012);
      for (let i = 0; i < long * 5 && at + i < d.length; i++) d[at + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / long);
    }
  });
  const rain = loop(c, level, 9, (d, rate) => {
    let [low, high] = [0, 0];
    for (let i = 0; i < d.length; i++) {
      const v = Math.random() * 2 - 1;
      low += (v - low) * 0.22;
      high += (low - high) * 0.03;
      d[i] = (low - high) * 0.32;
    }
    // Drops on a window.
    for (let n = 0; n < 240; n++) {
      const at = Math.floor(Math.random() * (d.length - 2000));
      const hz = 900 + Math.random() * 2600;
      const loud = Math.random() ** 2 * 0.12;
      for (let i = 0; i < 1400; i++) d[at + i] += Math.sin((i / rate) * hz * 6.283) * loud * Math.exp(-i / (rate * 0.004));
    }
  });

  const set = (knobs: Song['knobs'], glide = 0.03) => {
    const to = (p: AudioParam, v: number) => (glide ? p.setTargetAtTime(v, c.currentTime, glide) : (p.value = v));
    to(warm.frequency, 9000 * 2 ** (-4 * knobs.warmth));
    to(drift.gain, knobs.wobble ** 2 * 0.0042);
    to(flutter.gain, knobs.wobble ** 2 * 0.00022);
    to(send.gain, knobs.echo * 0.7);
    to(echo.delayTime, 45 / bpmOf(knobs.tempo));
    to(vinyl, knobs.vinyl ** 1.5 * 0.9);
    to(rain, knobs.rain ** 1.3 * 0.8);
  };

  /** One step, as it stands in the song: `n` counts on, `step` seconds long. */
  const step = (song: Song, n: number, t: number, seconds: number) => {
    const at = n % STEPS;
    const [root, chord] = MOODS[song.mood][Math.floor(n / 8) % 4];
    const beat = n % 8;
    const late = () => Math.random() * 0.012;
    if (beat === 0) chord.forEach((k, i) => piano(c, ducked, t + i * 0.022 + late(), midi(k), 0.085, seconds * 6));
    if (beat === 5) chord.slice(1).forEach((k, i) => piano(c, ducked, t + i * 0.012 + late(), midi(k), 0.05, seconds * 2.4));
    if (beat === 0) bass(c, ducked, t, midi(root), seconds * 2.6);
    if (beat === 3) bass(c, ducked, t + late(), midi(root), seconds * 1.4);
    if (beat === 6) bass(c, ducked, t + late(), midi(root + 7), seconds * 1.4);
    NOTES.forEach(({ hz }, i) => song.grid[i][at] && pluck(c, ducked, t + late(), hz, 0.17 + Math.random() * 0.05));
    DRUMS.forEach((id, i) => {
      if (!song.grid[NOTES.length + i][at]) return;
      kit[id](c, drums, t + (id === 'snare' ? 0.012 : 0), (at % 4 ? 0.75 : 1) * (0.9 + Math.random() * 0.1));
      if (id === 'kick') {
        // Everything else makes room for it.
        ducked.gain.setTargetAtTime(0.62, t, 0.008);
        ducked.gain.setTargetAtTime(1, t + 0.07, 0.11);
      }
    });
  };
  /** One row, by hand. */
  const play = (i: number, t = c.currentTime) => (i < NOTES.length ? pluck(c, ducked, t, NOTES[i].hz) : kit[DRUMS[i - NOTES.length]](c, drums, t, 1));
  const hush = (on: boolean) => {
    if (on) [vinyl, rain].forEach((p) => p.setTargetAtTime(0, c.currentTime, 0.15));
  };
  return { set, step, play, hush };
}

/** How late every other step is, as a part of two. */
const SWING = 0.57;
export const stepTimes = (tempo: number) => {
  const two = 60 / bpmOf(tempo);
  return [two * SWING, two * (1 - SWING)] as const;
};

/** Keeps the band in time, a little ahead of what you hear. */
export function band(c: AudioContext, out: AudioNode, song: () => Song) {
  const desk = studio(c, out);
  const coming: { n: number; t: number; long: number }[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;
  let next = 0;
  let n = 0;
  const ahead = () => {
    // A hidden tab's clock only ticks once a second.
    const until = c.currentTime + (document.hidden ? 2.2 : 0.14);
    while (next < until) {
      const s = song();
      const pair = stepTimes(s.knobs.tempo);
      const long = pair[n % 2];
      desk.step(s, n, next, (pair[0] + pair[1]) / 2);
      coming.push({ n, t: next, long });
      if (coming.length > 64) coming.shift();
      next += long;
      n += 1;
    }
  };
  desk.set(song().knobs, 0);
  desk.hush(true);
  return {
    ...desk,
    get playing() {
      return !!timer;
    },
    start() {
      if (timer) return;
      desk.set(song().knobs);
      [n, next] = [0, c.currentTime + 0.08];
      coming.length = 0;
      ahead();
      timer = setInterval(ahead, 40);
    },
    stop() {
      clearInterval(timer);
      timer = undefined;
      desk.hush(true);
    },
    /** How many steps in we are, counting parts of one; null when it's not playing. */
    where() {
      if (!timer) return null;
      const now = c.currentTime;
      for (let i = coming.length - 1; i >= 0; i--) if (coming[i].t <= now) return coming[i].n + Math.min(0.999, (now - coming[i].t) / coming[i].long);
      return 0;
    },
  };
}
export type Band = ReturnType<typeof band>;
