// The Beats widget's sounds, all made on the spot, and the one pattern it plays.
// A kit has four voices, top row to bottom: a tune, a hi-hat, a snare and a kick.

type Ctx = BaseAudioContext;
type Out = { c: Ctx; to: AudioNode };
type Voice = (o: Out, t: number, f: number) => void;
type Kit = { name: string; bpm: number; /** How late every other step is: 0.5 is straight. */ swing: number; grid: string[]; tune: number[]; voices: [Voice, Voice, Voice, Voice] };

const fade = ({ c, to }: Out, t: number, loud: number, seconds: number, attack = 0.002) => {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + seconds);
  g.connect(to);
  return g;
};
/** A tone, sliding from one pitch to another if asked. */
function tone(o: Out, t: number, type: OscillatorType, f: number, seconds: number, loud: number, { from = f, slide = 0.05, attack = 0.002 } = {}) {
  const osc = o.c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (from !== f) osc.frequency.exponentialRampToValueAtTime(f, t + slide);
  osc.connect(fade(o, t, loud, seconds, attack));
  osc.start(t);
  osc.stop(t + attack + seconds + 0.02);
}
const hisses = new WeakMap<Ctx, AudioBuffer>();
function hiss(o: Out, t: number, type: BiquadFilterType, f: number, seconds: number, loud: number, q = 0.7) {
  let buffer = hisses.get(o.c);
  if (!buffer) {
    buffer = o.c.createBuffer(1, o.c.sampleRate, o.c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    hisses.set(o.c, buffer);
  }
  const src = o.c.createBufferSource();
  const filter = o.c.createBiquadFilter();
  src.buffer = buffer;
  filter.type = type;
  filter.frequency.value = f;
  filter.Q.value = q;
  src.connect(filter).connect(fade(o, t, loud, seconds));
  src.start(t, Math.random() * 0.4);
  src.stop(t + seconds + 0.03);
}
/** The ring of a real cymbal: six squares that don't agree, with the lows cut. */
function metal(o: Out, t: number, seconds: number, loud: number, cut = 7000) {
  const filter = o.c.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = cut;
  filter.connect(fade(o, t, loud, seconds));
  for (const f of [263, 400, 421, 474, 587, 845]) {
    const osc = o.c.createOscillator();
    osc.type = 'square';
    osc.frequency.value = f * 1.6;
    osc.connect(filter);
    osc.start(t);
    osc.stop(t + seconds + 0.03);
  }
}
const clap = (o: Out, t: number, loud: number) => {
  for (const d of [0, 0.011, 0.023]) hiss(o, t + d, 'bandpass', 1300, 0.018, loud, 1.1);
  hiss(o, t + 0.032, 'bandpass', 1200, 0.16, loud, 0.9);
};
const many = (f: number, steps: number[]) => steps.map((s) => f * 2 ** (s / 12));

export const KITS = {
  boom: {
    name: 'Boom', bpm: 140, swing: 0.5,
    grid: ['10010010', '11101111', '00001000', '10010010'],
    tune: many(440, [0, 0, 0, 3, 0, 0, -2, 0]),
    voices: [
      (o, t, f) => (tone(o, t, 'sine', f, 0.5, 0.2), tone(o, t, 'sine', f * 2.76, 0.12, 0.06)),
      (o, t) => metal(o, t, 0.045, 0.16),
      (o, t) => clap(o, t, 1.6),
      (o, t) => tone(o, t, 'sine', 46, 0.62, 0.95, { from: 170, slide: 0.07 }),
    ],
  },
  dusty: {
    name: 'Dusty', bpm: 84, swing: 0.6,
    grid: ['10000100', '11111111', '00100010', '10010100'],
    tune: many(261.63, [0, 0, 0, 0, 0, -5, 0, 0]),
    voices: [
      (o, t, f) => [0, 3, 7, 10].forEach((n, i) => (tone(o, t + i * 0.012, 'sine', f * 2 ** (n / 12), 0.95, 0.085, { attack: 0.008 }), tone(o, t + i * 0.012, 'triangle', f * 2 ** (n / 12) * 2, 0.25, 0.018))),
      (o, t) => hiss(o, t, 'bandpass', 6800, 0.05, 0.3, 0.8),
      (o, t) => (hiss(o, t, 'bandpass', 1900, 0.13, 0.75, 0.6), tone(o, t, 'triangle', 175, 0.1, 0.35, { from: 240 })),
      (o, t) => (tone(o, t, 'sine', 56, 0.2, 0.85, { from: 130, slide: 0.05 }), hiss(o, t, 'lowpass', 900, 0.02, 0.3)),
    ],
  },
  house: {
    name: 'House', bpm: 122, swing: 0.5,
    grid: ['10010010', '01010101', '00100010', '10101010'],
    tune: many(220, [0, 0, 0, 3, 0, 0, 5, 0]),
    voices: [
      (o, t, f) => {
        const soft = o.c.createBiquadFilter();
        soft.type = 'lowpass';
        soft.frequency.setValueAtTime(2600, t);
        soft.frequency.exponentialRampToValueAtTime(500, t + 0.2);
        soft.connect(o.to);
        for (const n of [0, 3, 7, 12]) tone({ c: o.c, to: soft }, t, 'sawtooth', f * 2 ** (n / 12), 0.2, 0.085);
      },
      (o, t) => metal(o, t, 0.17, 0.2, 7600),
      (o, t) => clap(o, t, 1.5),
      (o, t) => (tone(o, t, 'sine', 50, 0.26, 0.95, { from: 210, slide: 0.045 }), hiss(o, t, 'highpass', 3000, 0.008, 0.25)),
    ],
  },
  tabla: {
    // Keherwa, the eight beats under most Baul songs, with an ektara on top.
    name: 'Tabla', bpm: 100, swing: 0.5,
    grid: ['10001000', '00010110', '10101001', '11000010'],
    tune: many(146.83, [0, 0, 0, 0, 7, 0, 0, 0]),
    voices: [
      (o, t, f) => [1, 2, 3, 4, 5.02].forEach((n, i) => tone(o, t, 'triangle', f * n, 0.75 / (1 + i * 0.5), 0.17 / (i + 1), { from: f * n * 1.03, slide: 0.06 })),
      (o, t) => (tone(o, t, 'sine', 640, 0.05, 0.3), hiss(o, t, 'bandpass', 2300, 0.03, 0.45, 1.5)),
      (o, t) => ([1, 2.01, 3.02].forEach((n, i) => tone(o, t, 'sine', 392 * n, 0.34 / (i + 1), 0.3 / (i + 1))), hiss(o, t, 'bandpass', 3200, 0.014, 0.35)),
      (o, t) => tone(o, t, 'sine', 118, 0.42, 0.85, { from: 74, slide: 0.16 }),
    ],
  },
  arcade: {
    name: 'Arcade', bpm: 132, swing: 0.5,
    grid: ['10110110', '01010101', '00100010', '10001010'],
    tune: many(523.25, [0, 0, 4, 7, 0, 12, 7, 0]),
    voices: [
      (o, t, f) => tone(o, t, 'square', f, 0.12, 0.15),
      (o, t) => hiss(o, t, 'highpass', 9000, 0.03, 0.5),
      (o, t) => (hiss(o, t, 'highpass', 1400, 0.1, 0.6), tone(o, t, 'square', 140, 0.05, 0.22, { from: 420 })),
      (o, t) => tone(o, t, 'square', 42, 0.14, 0.62, { from: 260, slide: 0.08 }),
    ],
  },
  kitchen: {
    name: 'Kitchen', bpm: 104, swing: 0.56,
    grid: ['00100101', '10111011', '00100010', '10010100'],
    tune: many(1046.5, [0, 0, 0, 0, 0, -3, 0, 4]),
    voices: [
      // A glass, a spoon, a chopping board and a big pan.
      (o, t, f) => (tone(o, t, 'sine', f, 0.7, 0.16), tone(o, t, 'sine', f * 2.32, 0.3, 0.06), tone(o, t, 'sine', f * 4.25, 0.1, 0.03)),
      (o, t) => (tone(o, t, 'sine', 4150, 0.05, 0.13), tone(o, t, 'sine', 6620, 0.035, 0.1), hiss(o, t, 'highpass', 7000, 0.01, 0.2)),
      (o, t) => (tone(o, t, 'triangle', 820, 0.055, 0.6), tone(o, t, 'sine', 1290, 0.03, 0.3), hiss(o, t, 'bandpass', 1500, 0.02, 0.5)),
      (o, t) => (tone(o, t, 'sine', 92, 0.24, 0.8, { from: 130 }), tone(o, t, 'sine', 233, 0.3, 0.12), tone(o, t, 'sine', 391, 0.2, 0.06)),
    ],
  },
} satisfies Record<string, Kit>;
export type KitId = keyof typeof KITS;
export const isKit = (id: string | null | undefined): id is KitId => !!id && Object.hasOwn(KITS, id);
export const kitOf = (id: KitId): Kit => KITS[id];
const rows = (id: KitId) => KITS[id].grid.map((r) => [...r].map(Number));

/** Plays one row's sound. Also works on a context that isn't the speakers. */
export const voice = (o: Out, kit: KitId, row: number, step: number, t: number) => kitOf(kit).voices[row](o, t, KITS[kit].tune[step]);

/** What's playing, shared by the widget and anything that controls it. */
type State = { kit: KitId; playing: boolean; grid: number[][]; /** Somebody has written their own beat. */ own: boolean; /** Where the knobs and the slider stand, 0 to 1. */ desk: Desk };
/** As they stand here, a kit sounds as written. */
const DESK = { tone: 0.85, echo: 0.25, speed: 0.5, volume: 0.75 };
type Desk = typeof DESK;
export type Control = keyof Desk;
let state: State = { kit: 'dusty', playing: false, grid: rows('dusty'), own: false, desk: DESK };
/** How fast a kit plays with the speed knob where it is. */
export const tempo = ({ kit, desk }: State) => kitOf(kit).bpm * 1.7 ** (desk.speed * 2 - 1);
const listeners = new Set<() => void>();
const put = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
export const beats = {
  get: () => state,
  desk: DESK,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  /** A new kit brings its own beat, unless there's one here somebody wrote. */
  use: (kit: KitId) => {
    put({ kit, ...(state.own ? null : { grid: rows(kit) }) });
    speakers?.tune();
  },
  play: (playing: boolean) => state.playing !== playing && put({ playing }),
  set: (row: number, step: number, v: number) => put({ own: true, grid: state.grid.map((r, i) => (i === row ? r.map((old, c) => (c === step ? v : old)) : r)) }),
  turn: (id: Control, v: number) => {
    put({ desk: { ...state.desk, [id]: Math.min(1, Math.max(0, v)) } });
    speakers?.tune();
  },
  reset: () => {
    put({ own: false, grid: rows(state.kit), desk: DESK });
    speakers?.tune();
  },
};

let speakers: (Out & { c: AudioContext; /** Sets everything to where the desk stands. */ tune: () => void }) | null = null;
/** Only call it from a press or a key: browsers keep quiet until then. */
export function sound() {
  if (!speakers) {
    const c = new AudioContext();
    const squash = c.createDynamicsCompressor();
    const gain = c.createGain();
    squash.threshold.value = -12;
    squash.ratio.value = 4;
    squash.connect(gain).connect(c.destination);
    // Everything goes through the tone filter, and a little of that echoes.
    const tone = c.createBiquadFilter();
    const send = c.createGain();
    const echo = c.createDelay(1);
    const again = c.createGain();
    const dull = c.createBiquadFilter();
    dull.type = tone.type = 'lowpass';
    dull.frequency.value = 2400;
    again.gain.value = 0.42;
    tone.connect(squash);
    tone.connect(send).connect(echo).connect(dull).connect(squash);
    dull.connect(again).connect(echo);
    const tune = (glide = 0.02) => {
      const { desk } = state;
      const to = (p: AudioParam, v: number) => (glide ? p.setTargetAtTime(v, c.currentTime, glide) : (p.value = v));
      to(gain.gain, 0.6 * (desk.volume / DESK.volume) ** 2);
      to(tone.frequency, Math.min(c.sampleRate / 2, 160 * 2 ** (desk.tone * 7.9)));
      to(send.gain, desk.echo ** 2 * 0.9);
      // A step and a half behind, so it falls between the beats.
      to(echo.delayTime, Math.min(1, 45 / tempo(state)));
    };
    tune(0);
    speakers = { c, to: tone, tune };
  }
  if (speakers.c.state !== 'running') void speakers.c.resume();
  return speakers;
}
