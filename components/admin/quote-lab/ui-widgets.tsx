'use client';

import { useEffect, useId, useReducer, useRef, useSyncExternalStore, type ComponentType, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { beats, kitOf, sound, tempo, voice, type Control } from './drums';
import { Deck } from './deck';
import { SwingScene } from './swing-scene';
import { AS_IS, inkAt, timesAt, tube, tweaks, weightAt, type Dial } from './tweaks';
import './ui-widgets.css';

// Small pieces of finished interface, all drawn on one 210 × 90 face so any of
// them fits any word. Each plays by itself, hands over the moment it's touched,
// and goes back to playing when it's been left alone for a while.

export type WidgetProps = { on: boolean; still: boolean };
type P = { x: number; y: number };

const W = 210;
const H = 90;
const TAU = Math.PI * 2;
/** How long after the last touch it starts playing by itself again. */
const LEFT_ALONE = 5000;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const f = (n: number) => n.toFixed(2);
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixed = (a: string, b: string, t: number) => rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], clamp(t))));
const mix = (a: string, b: string, t: number) => `rgb(${mixed(a, b, t).join(' ')})`;
/** Reads eased keyframes, [seconds, value], round and round. */
const loop = (keys: [number, number][]) => (t: number) => {
  const at = t % keys[keys.length - 1][0];
  const i = keys.findIndex(([k]) => k > at);
  const [[t0, a], [t1, b]] = [keys[i - 1], keys[i]];
  return lerp(a, b, smooth((at - t0) / (t1 - t0)));
};

let audio: AudioContext | null = null;
function note(freq: number, seconds = 0.4, loud = 0.07) {
  audio ??= new AudioContext();
  void audio.resume();
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(loud, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

/** Runs while the widget is on, and redraws it every frame. */
function useFrames(on: boolean, step: (dt: number, now: number) => void) {
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!on) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      latest.current(Math.min(0.05, Math.max(0, now - last) / 1000), now);
      last = now;
      draw();
    });
    return () => cancelAnimationFrame(raf);
  }, [on]);
}

/** One value from 0 to 1, moved by the demo until somebody takes it. */
function useValue({ on, still }: WidgetProps, start: number, demo: (t: number) => number, settle?: (v: number) => number) {
  const s = useRef({ v: start, to: start, t: 0, touched: -Infinity, held: false }).current;
  useFrames(on, (dt, now) => {
    const auto = !still && !s.held && now - s.touched > LEFT_ALONE;
    if (auto) {
      s.t += dt;
      s.to = demo(s.t);
    }
    s.v = still ? s.to : s.v + (s.to - s.v) * (1 - Math.exp(-dt * (auto ? 7 : 20)));
  });
  return {
    v: s.v,
    t: s.t,
    set: (to: number) => {
      s.to = clamp(to);
      s.touched = performance.now();
    },
    add: (d: number) => {
      s.to = clamp(s.to + d);
      s.touched = performance.now();
    },
    hold: () => {
      s.held = true;
    },
    drop: () => {
      s.held = false;
      s.touched = performance.now();
      if (settle) s.to = settle(s.to);
    },
  };
}

type FaceProps = {
  name: string;
  /** Read out in place of a bare number. */
  says?: string;
  now?: number;
  bg: string;
  /** Taller than the rest, cut off flat at the bottom, with its own controls inside. */
  tall?: number;
  grab?: 'grab' | 'pointer' | 'none' | 'crosshair';
  onDown?: (p: P) => void;
  /** d is how far it moved since the last one. */
  onDrag?: (p: P, d: P) => void;
  onHover?: (p: P) => void;
  onLeave?: () => void;
  onUp?: () => void;
  /** Arrow keys give ±1; Enter and Space give 0. */
  onKey?: (dir: number) => void;
  children: ReactNode;
};
function Face({ name, says, now, bg, tall, grab = 'grab', onDown, onDrag, onHover, onLeave, onUp, onKey, children }: FaceProps) {
  const last = useRef<P | null>(null);
  const at = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * (tall ?? H) };
  };
  const end = () => {
    if (last.current) onUp?.();
    last.current = null;
  };
  return (
    <svg
      className="ui-face"
      data-grab={grab}
      viewBox={`0 0 ${W} ${tall ?? H}`}
      style={{ background: bg, ...(tall && { aspectRatio: W / tall, borderRadius: `4.8% 4.8% 0 0 / ${1000 / tall}% ${1000 / tall}% 0 0` }) }}
      role={tall ? 'group' : now === undefined ? 'button' : 'slider'}
      tabIndex={tall ? undefined : 0}
      aria-label={name}
      aria-valuemin={now === undefined ? undefined : 0}
      aria-valuemax={now === undefined ? undefined : 100}
      aria-valuenow={now === undefined ? undefined : Math.round(now * 100)}
      aria-valuetext={now === undefined ? undefined : says}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = at(e);
        onDown?.(last.current);
      }}
      onPointerMove={(e) => {
        const p = at(e);
        if (last.current) onDrag?.(p, { x: p.x - last.current.x, y: p.y - last.current.y });
        else onHover?.(p);
        if (last.current) last.current = p;
      }}
      onPointerLeave={onLeave}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e: KeyboardEvent) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Enter: 0, ' ': 0 }[e.key];
        if (d === undefined) return;
        e.preventDefault();
        onKey?.(d);
      }}
    >
      {children}
    </svg>
  );
}

type TProps = { x: number; y: number; s?: number; w?: number; a?: 'start' | 'middle' | 'end'; c?: string; o?: number; face?: 'Text' | 'Display' | 'Mono' | 'Chunky'; children: ReactNode };
const T = ({ x, y, s = 13, w = 600, a = 'start', c = '#fff', o = 1, face = 'Text', children }: TProps) => (
  <text x={x} y={y} fontSize={s} textAnchor={a} fill={c} opacity={o} style={{ fontFamily: `'Type of Joy ${face}', sans-serif`, fontWeight: w, letterSpacing: s > 20 ? '-0.03em' : '-0.01em' }}>
    {children}
  </text>
);

/* ---------- life ---------- */

const STATIONS: [number, string][] = [
  [89.6, 'Baul'],
  [93.2, 'Jazz'],
  [98.4, 'Tagore'],
  [102.8, 'Night bus'],
  [106.2, 'Just rain'],
];
const tuneTo = (mhz: number) => (mhz - 88) / 20;
const nearest = (mhz: number) => STATIONS.reduce((a, b) => (Math.abs(b[0] - mhz) < Math.abs(a[0] - mhz) ? b : a));

function Tuner(p: WidgetProps) {
  const q = useValue(
    p,
    tuneTo(98.4),
    loop([
      [0, tuneTo(98.4)],
      [1.6, tuneTo(98.4)],
      [2.8, tuneTo(102.8)],
      [4.4, tuneTo(102.8)],
      [6, tuneTo(93.2)],
      [7.6, tuneTo(93.2)],
      [8.8, tuneTo(98.4)],
    ]),
    // Lands on a station if it's let go near one.
    (v) => {
      const [mhz] = nearest(88 + v * 20);
      if (Math.abs(mhz - 88 - v * 20) > 0.9) return v;
      [1, 1.25, 1.5].forEach((k, i) => setTimeout(() => note(220 * 2 ** ((mhz - 88) / 12) * k, 0.6, 0.04), i * 90));
      return tuneTo(mhz);
    },
  );
  const mhz = 88 + q.v * 20;
  const [on, name] = nearest(mhz);
  const clear = clamp(1 - Math.abs(on - mhz) / 0.7);
  return (
    <Face name="Radio" says={`${mhz.toFixed(1)}, ${name}`} now={q.v} bg="#1d1916" onDown={q.hold} onDrag={(_, d) => q.add(-d.x / 20 / 5.5)} onUp={q.drop} onKey={(d) => q.add(d * 0.02)}>
      <T x={14} y={37} s={30} w={500} face="Display">
        {mhz.toFixed(1)}
      </T>
      <g transform="translate(0 2)">
        <T x={196} y={19} a="end" c="#ffb224" o={0.5 + clear * 0.5}>
          {clear > 0.25 ? name : 'Between'}
        </T>
        {/* Signal: five bars that fall apart between stations. */}
        {[0, 1, 2, 3, 4].map((i) => {
          const h = 3 + i * 2;
          const live = clear * 5 > i + 0.5;
          return <rect key={i} x={171 + i * 5.4} y={37 - h} width={3.4} height={h} rx={1} fill={live ? '#ffb224' : '#4a423a'} />;
        })}
      </g>
      {Array.from({ length: 101 }, (_, i) => {
        const at = 88 + i * 0.2;
        const x = 105 + (at - mhz) * 27.5;
        if (x < -2 || x > 212) return null;
        const whole = i % 5 === 0;
        const fade = 1 - Math.abs(x - 105) / 125;
        return (
          <g key={i} opacity={fade}>
            <rect x={x - 0.6} y={whole ? 56 : 62} width={1.2} height={whole ? 14 : 8} rx={0.6} fill={whole ? '#fff' : '#9b8f84'} />
            {whole && (
              <T x={x} y={83} s={9} w={500} a="middle" c="#9b8f84">
                {Math.round(at)}
              </T>
            )}
          </g>
        );
      })}
      {STATIONS.map(([at]) => (
        <circle key={at} cx={105 + (at - mhz) * 27.5} cy={50} r={1.8} fill="#ffb224" />
      ))}
      <rect x={103.8} y={46} width={2.4} height={28} rx={1.2} fill="#ff4a2b" />
    </Face>
  );
}

// Kolkata's Blue Line, and one of its stops is named after Tagore.
const STOPS = ['Netaji Bhavan', 'Rabindra Sadan', 'Maidan', 'Park Street', 'Esplanade'];
const ROUTE: P[] = [
  { x: 20, y: 70 },
  { x: 62, y: 70 },
  { x: 82, y: 50 },
  { x: 190, y: 50 },
];
const LEGS = ROUTE.slice(1).map((b, i) => Math.hypot(b.x - ROUTE[i].x, b.y - ROUTE[i].y));
const LONG = LEGS.reduce((a, b) => a + b);
const along = (v: number) => {
  let d = clamp(v) * LONG;
  const i = LEGS.findIndex((l, k) => (d <= l || k === LEGS.length - 1 ? true : ((d -= l), false)));
  const [a, b] = [ROUTE[i], ROUTE[i + 1]];
  return { x: lerp(a.x, b.x, d / LEGS[i]), y: lerp(a.y, b.y, d / LEGS[i]), turn: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
};

function MetroLine(p: WidgetProps) {
  const last = STOPS.length - 1;
  const ride: [number, number][] = [[0, 0]];
  for (let i = 0; i <= last; i++) {
    const t = ride[ride.length - 1][0];
    if (i) ride.push([t + 1.5, i / last]);
    ride.push([ride[ride.length - 1][0] + 1, i / last]);
  }
  ride.push([ride[ride.length - 1][0] + 1.6, 0]);
  const q = useValue(p, 0.25, loop(ride), (v) => Math.round(v * last) / last);
  const here = Math.round(q.v * last);
  const near = Math.abs(q.v * last - here) < 0.12;
  const next = near ? here : Math.min(last, Math.ceil(q.v * last));
  const d = `M${ROUTE.map((r) => `${r.x} ${r.y}`).join('L')}`;
  // The front of the train, with the car behind it on its own bit of track.
  const cars = [0.05, -0.05].map((o) => along(clamp(q.v, 0.05, 0.95) + o));
  const nearestOnRoute = (at: P) => {
    let best = [Infinity, 0];
    for (let i = 0; i <= 80; i++) {
      const r = along(i / 80);
      const far = Math.hypot(r.x - at.x, r.y - at.y);
      if (far < best[0]) best = [far, i / 80];
    }
    return best[1];
  };
  return (
    <Face name="Metro" says={STOPS[next]} now={q.v} bg="#1746d1" onDown={(at) => (q.hold(), q.set(nearestOnRoute(at)))} onDrag={(at) => q.set(nearestOnRoute(at))} onUp={q.drop} onKey={(k) => q.add(k / last)}>
      <T x={14} y={25} s={16} w={600}>
        {STOPS[next]}
      </T>
      <T x={196} y={25} s={13} w={500} a="end" o={0.75}>
        {near ? 'Here' : `${Math.max(1, Math.ceil((next - q.v * last) * 2))} min`}
      </T>
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.32} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${f(q.v * LONG)} 999`} />
      {STOPS.map((stop, i) => {
        const r = along(i / last);
        return <circle key={stop} cx={r.x} cy={r.y} r={6} fill={i <= q.v * last + 0.05 ? '#1746d1' : '#dfe6ff'} stroke="#fff" strokeWidth={3} />;
      })}
      {cars.map((c, i) => (
        <g key={i} transform={`translate(${f(c.x)} ${f(c.y)}) rotate(${f(c.turn)})`}>
          <rect x={-9.5} y={-8} width={19} height={16} rx={4.5} fill="#ffd60a" stroke="#1746d1" strokeWidth={2} />
          <rect x={-5} y={-3.5} width={4} height={7} rx={1.2} fill="#1746d1" />
          <rect x={1} y={-3.5} width={4} height={7} rx={1.2} fill="#1746d1" />
        </g>
      ))}
    </Face>
  );
}

const SKY: [number, string, string][] = [
  [0, '#0a1030', '#1d2656'],
  [5, '#1a2354', '#6a4787'],
  [6.5, '#4c62b0', '#ff9d70'],
  [9, '#2f84e4', '#9bd2ff'],
  [14, '#1f78ea', '#8accff'],
  [17, '#3f79d2', '#ffcf86'],
  [19, '#54388a', '#ff7448'],
  [21, '#121843', '#43306e'],
  [24, '#0a1030', '#1d2656'],
];
function Day(p: WidgetProps) {
  const start = useRef(0.27);
  const q = useValue(p, start.current, (t) => (start.current + smooth((t % 14) / 14)) % 1);
  const id = useId();
  const hour = q.v * 23.99;
  const k = SKY.findIndex(([h]) => h > hour);
  const [a, b] = [SKY[k - 1], SKY[k]];
  const t = (hour - a[0]) / (b[0] - a[0]);
  const curve = (v: number) => ({ x: 14 + v * 182, y: 63 + 17 * Math.cos(v * TAU) });
  const sun = curve(q.v);
  const up = clamp((63 - sun.y) / 6 + 0.5);
  const line = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => curve(lerp(from, to, i / 40))).reduce((d, c, i) => `${d}${i ? 'L' : 'M'}${f(c.x)} ${f(c.y)}`, '');
  const word = hour < 5 ? 'Asleep' : hour < 7.5 ? 'Waking up' : hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 20 ? 'Golden hour' : hour < 22 ? 'Evening' : 'Night';
  return (
    <Face name="Time of day" says={`${Math.floor(hour)}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}, ${word}`} now={q.v} bg="#0a1030" onDown={(at) => (q.hold(), q.set((at.x - 14) / 182))} onDrag={(at) => q.set((at.x - 14) / 182)} onUp={q.drop} onKey={(d) => q.add(d / 24)}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix(a[1], b[1], t)} />
        <stop offset="1" stopColor={mix(a[2], b[2], t)} />
      </linearGradient>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {[
        [96, 12],
        [104, 30],
        [80, 44],
        [184, 46],
        [30, 50],
        [126, 46],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 0.8 : 1.2} fill="#fff" opacity={clamp(1 - up * 2) * 0.8} />
      ))}
      <T x={14} y={32} s={25} w={500} face="Display">
        {String(Math.floor(hour)).padStart(2, '0')}:{String(Math.floor((hour % 1) * 60)).padStart(2, '0')}
      </T>
      <T x={196} y={23} a="end">
        {word}
      </T>
      <path d={line(0, 1)} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />
      <path d={line(0, q.v)} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <path d="M0 63H210" stroke="#fff" strokeOpacity={0.35} strokeDasharray="1 4" strokeLinecap="round" />
      <circle cx={sun.x} cy={sun.y} r={15} fill="#fff" opacity={0.18 * up} />
      <circle cx={sun.x} cy={sun.y} r={8} fill={mix('#c6d0ff', '#fff6d0', up)} />
    </Face>
  );
}

// The beat maker, flat and quiet on slate: a dot for every hit, and under them
// three circles and a bar to turn.
const BEATS_H = 101;
const ROW = 15.5;
const DECK = 75;
const DESK_Y = 90;
/** Each stands in a column of the beat. */
const KNOBS: { id: Control; name: string; x: number }[] = [
  { id: 'tone', name: 'Tone', x: 24.5 },
  { id: 'echo', name: 'Echo', x: 47.5 },
  { id: 'speed', name: 'Speed', x: 70.5 },
];
const SLIDE = [106.5, 195.5];
/** Joy's palette, the loader tube's colours with a red and a violet. Only ever a spark on the grey, never a whole surface. */
const HUE = { yellow: '#ffc400', red: '#ff3d00', pink: '#ffc2e7', violet: '#5300ff', mint: '#3cfecf', lime: '#d8f31f' };
const PALE = '#c9cdcf';
/** What a dot flares up in as it sounds: tune, hi-hat, snare, kick. */
const INKS = [HUE.mint, HUE.pink, HUE.yellow, HUE.red];
/** Silent until it's pressed, then it plays until the widget closes or it's told to stop. */
function Beats({ on, still }: WidgetProps) {
  const { kit, playing, grid, desk } = useSyncExternalStore(beats.subscribe, beats.get, beats.get);
  const s = useRef({
    /** How far through the silent beat it is, in steps. */
    at: 0,
    step: 0,
    paint: 1,
    /** The knob or slider in hand. */
    held: null as Control | null,
    hit: Array.from({ length: 4 }, () => Array<number>(8).fill(0)),
    /** When the next step sounds, which one it is, and the ones on their way. */
    next: null as number | null,
    i: 0,
    coming: [] as { step: number; t: number }[],
  }).current;
  useEffect(() => {
    if (!on) return;
    return () => void beats.play(false);
  }, [on]);
  const land = (step: number) => {
    s.step = step;
    grid.forEach((r, i) => r[step] && (s.hit[i][step] = 1));
  };
  useFrames(on, (dt) => {
    s.hit.forEach((r) => r.forEach((v, i) => (r[i] = v * Math.exp(-dt * 3.5))));
    const { swing } = kitOf(kit);
    const long = 60 / tempo(beats.get());
    if (playing) {
      const out = sound();
      const now = out.c.currentTime;
      // A late frame must never be heard, so steps are lined up a little ahead.
      if (s.next === null || s.next < now) s.next = now + 0.05;
      while (s.next < now + 0.14) {
        for (let r = 0; r < 4; r++) if (grid[r][s.i]) voice(out, kit, r, s.i, s.next);
        s.coming.push({ step: s.i, t: s.next });
        s.next += long * (s.i % 2 ? 1 - swing : swing);
        s.i = (s.i + 1) % 8;
      }
      while (s.coming.length && s.coming[0].t <= now) land(s.coming.shift()!.step);
      return;
    }
    s.next = null;
    s.coming.length = 0;
    if (still) return;
    s.at += (dt * 2) / long;
    const step = Math.floor(s.at) % 8;
    if (step !== s.step) land(step);
    // Pressing play starts the bar from the top.
    s.i = 0;
  });
  const put = (at: P, first: boolean) => {
    const c = Math.floor((at.x - 13) / 23);
    const r = Math.floor((at.y - 9.75) / ROW);
    if (c < 0 || c > 7 || r < 0 || r > 3) return;
    const lit = beats.get().grid[r][c];
    if (first) s.paint = lit ? 0 : 1;
    if (lit === s.paint) return;
    beats.set(r, c, s.paint);
    if (s.paint) {
      const out = sound();
      voice(out, kit, r, c, out.c.currentTime);
      s.hit[r][c] = 1;
    }
  };
  const move = (at: P, d: P) => {
    const id = s.held;
    if (!id) return put(at, false);
    beats.turn(id, id === 'volume' ? (at.x - SLIDE[0]) / (SLIDE[1] - SLIDE[0]) : beats.get().desk[id] + (d.x - d.y) / 70);
  };
  const down = (at: P) => {
    sound();
    s.held = at.y < DECK ? null : at.x > 95 ? 'volume' : KNOBS[clamp(Math.floor((at.x - 13) / 23), 0, 2)].id;
    if (s.held) move(at, { x: 0, y: 0 });
    else put(at, true);
    beats.play(true);
  };
  const control = (id: Control, name: string) => ({
    role: 'slider',
    tabIndex: 0,
    className: 'ui-control',
    'aria-label': name,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(desk[id] * 100),
    onKeyDown: (e: KeyboardEvent) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      beats.turn(id, desk[id] + d * 0.05);
    },
  });
  return (
    <Face name="Beat maker" bg="#383c3f" grab="pointer" tall={BEATS_H} onDown={down} onDrag={move}>
      <g
        role="button"
        tabIndex={0}
        className="ui-control"
        aria-label="Beat: press a dot to add or remove a hit, Space to play or stop"
        aria-pressed={playing}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          sound();
          beats.play(!playing);
        }}
      >
        {/* Where it is in the bar. */}
        <rect x={14.5 + s.step * 23} y={9} width={20} height={62.5} fill="#484c50" />
        {grid.map((r, i) =>
          r.map((lit, c) => {
            const hit = s.hit[i][c];
            return <circle key={`${i}-${c}`} className="ui-cell" data-lit={lit || undefined} cx={24.5 + c * 23} cy={17 + i * ROW} r={lit ? 4.6 + hit * hit * 1.8 : 1.1} fill={lit ? mix(PALE, INKS[i], hit * 1.6) : '#7b7e80'} />;
          }),
        )}
      </g>
      {/* The bigger the circle, the more of it. */}
      {KNOBS.map(({ id, name, x }) => (
        <g key={id} {...control(id, name)}>
          <circle cx={x} cy={DESK_Y} r={8.5} fill="#44484b" />
          <circle cx={x} cy={DESK_Y} r={f(2 + desk[id] * 6.5)} fill="#8a8d8f" />
        </g>
      ))}
      <g {...control('volume', 'Volume')}>
        <rect x={SLIDE[0]} y={DECK} width={SLIDE[1] - SLIDE[0]} height={BEATS_H - DECK} fill="transparent" />
        <rect x={SLIDE[0]} y={DESK_Y - 2} width={SLIDE[1] - SLIDE[0]} height={4} fill="#44484b" />
        <rect x={SLIDE[0]} y={DESK_Y - 2} width={f((SLIDE[1] - SLIDE[0]) * desk.volume)} height={4} fill="#fff" />
      </g>
    </Face>
  );
}

/* ---------- service ---------- */

const SLATE = '#383c3f';
const QUIET = '#8a8d8f';

// A form that asks for too much, on two decks. On top, press a field and it goes,
// and the ones that stay take the room. Underneath, a note on what makes that fine.
const FORM = [
  { ask: 'Full name', note: 'Ask their name once they’re in', ink: HUE.pink },
  { ask: 'Email', note: '', ink: '#ffffff' },
  { ask: 'Password', note: 'A link by email does the job', ink: HUE.mint },
  { ask: 'Repeat password', note: 'Let them see what they typed', ink: HUE.red },
  { ask: 'Phone', note: 'Nobody was ever going to call', ink: HUE.yellow },
  { ask: 'Country', note: 'The browser already knows', ink: HUE.lime },
];
const BEFORE = { note: 'Six questions just to say hello', ink: '#8a8d8f' };
const AFTER = { note: 'One question, same account', ink: '#ffffff' };
const EMAIL = 1;
const ALL = FORM.map((_, i) => i);
const ORDER = [3, 5, 4, 0, 2];
const TYPED = 'hi@you.com';
const FORM_DECK = 77;
type Box = { x: number; y: number; w: number; h: number };
/** Two to a row for as long as there are two. */
const layout = (ids: number[]): Record<number, Box> => {
  if (ids.length === 1) return { [ids[0]]: { x: 10, y: 17, w: 190, h: 46 } };
  const rows = ids.length === 2 ? [[ids[0]], [ids[1]]] : Array.from({ length: Math.ceil(ids.length / 2) }, (_, r) => ids.slice(r * 2, r * 2 + 2));
  const h = (62 - (rows.length - 1) * 4) / rows.length;
  return Object.fromEntries(rows.flatMap((row, r) => row.map((id, c) => [id, { x: 10 + c * 97, y: 10 + r * (h + 4), w: row.length === 1 ? 190 : 93, h }])));
};
const SIDES = ['x', 'y', 'w', 'h'] as const;
function SignUp({ on, still }: WidgetProps) {
  const s = useRef<{ left: number[]; why: Map<number, number>; box: (Box & { v: Box; o: number; said: number })[]; wait: number; sent: number; end: number; over: number; touched: number; note: typeof BEFORE; old: typeof BEFORE; roll: number } | null>(null);
  s.current ??= {
    left: ALL,
    /** Seconds left of the reason each one is giving. */
    why: new Map(),
    box: ALL.map((i) => ({ ...layout(ALL)[i], v: { x: 0, y: 0, w: 0, h: 0 }, o: 1, said: 0 })),
    wait: 1.5,
    sent: -1,
    end: 0,
    over: -1,
    touched: -Infinity,
    /** The note showing, the one before it, and how far one has rolled over the other. */
    note: BEFORE,
    old: BEFORE,
    roll: 1,
  };
  const q = s.current;
  const last = q.left.length === 1;
  /** Still here, and not on its way out. */
  const staying = () => q.left.filter((i) => !q.why.has(i));

  const say = (note: typeof BEFORE) => {
    if (note === q.note) return;
    Object.assign(q, { old: q.note, note, roll: 0 });
  };
  const drop = (id: number, byHand: boolean) => {
    if (id === EMAIL || q.why.has(id) || !q.left.includes(id)) return;
    q.why.set(id, 0.8);
    say(FORM[id]);
    if (byHand) note(262 * 2 ** ((ALL.length - staying().length) / 6), 0.35, 0.03);
  };
  const next = () => drop(ORDER.find((i) => staying().includes(i)) ?? -1, true);
  useFrames(on, (dt, now) => {
    if (!still && now - q.touched > LEFT_ALONE && q.left.length > 1) {
      q.wait -= dt;
      if (q.wait <= 0) {
        drop(ORDER.find((i) => staying().includes(i)) ?? -1, false);
        q.wait = 2.3;
      }
    }
    q.why.forEach((t, id) => {
      if (t > dt) return void q.why.set(id, t - dt);
      q.why.delete(id);
      q.left = q.left.filter((i) => i !== id);
    });
    if (q.left.length > 1) q.sent = -1;
    else if ((q.sent += dt) > 5) {
      q.left = ALL;
      q.wait = 2.2;
      say(BEFORE);
    } else if (q.sent > 1.9) say(AFTER);
    q.roll += (1 - q.roll) * (still ? 1 : 1 - Math.exp(-dt * 11));
    const k = still ? 1 : 1 - Math.exp(-dt * 12);
    q.end += ((q.left.length === 1 ? 1 : 0) - q.end) * k;
    const spots = layout(q.left);
    q.box.forEach((b, i) => {
      const spot = spots[i];
      // Coming back, it grows out of its own place.
      if (spot && b.o < 0.02) Object.assign(b, { x: spot.x + spot.w / 2, y: spot.y, w: 0, h: spot.h, v: { x: 0, y: 0, w: 0, h: 0 } });
      const to = spot ?? { x: b.x + b.w / 2, y: b.y, w: 0, h: b.h };
      b.o += ((spot ? 1 : 0) - b.o) * (still ? 1 : 1 - Math.exp(-dt * 16));
      b.said += ((q.why.has(i) ? 1 : 0) - b.said) * k;
      for (const side of SIDES) {
        if (still) b[side] = to[side];
        else
          for (let n = 0; n < 4; n++) {
            b.v[side] += ((to[side] - b[side]) * 230 - b.v[side] * 25) * (dt / 4);
            b[side] += b.v[side] * (dt / 4);
          }
      }
    });
  });

  const under = (p: P) => q.left.find((i) => p.x > q.box[i].x && p.x < q.box[i].x + q.box[i].w && p.y > q.box[i].y && p.y < q.box[i].y + q.box[i].h) ?? -1;
  const inside = q.sent > 1.9;
  return (
    <Face
      name="Sign-up"
      bg={SLATE}
      grab="pointer"
      tall={BEATS_H}
      onHover={(p) => (q.over = under(p))}
      onLeave={() => (q.over = -1)}
      onDown={(p) => {
        q.touched = performance.now();
        if (p.y > FORM_DECK) next();
        else drop(under(p), true);
      }}
    >
      <g
        role="button"
        tabIndex={0}
        className="ui-control"
        aria-label={`${last ? 'Only the email is left' : `${q.left.length} fields: press one to take it out`}. ${q.note.note}`}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          q.touched = performance.now();
          next();
        }}
      >
        {q.box.map((b, i) => {
          if (b.o < 0.02 || b.w < 1) return null;
          const { ask, ink } = FORM[i];
          const mine = i === EMAIL;
          const done = mine && last;
          const stays = q.left.includes(i);
          const said = b.said > 0.5;
          const typed = q.sent > 0.5 ? TYPED.slice(0, Math.floor((q.sent - 0.5) * 11)) : '';
          const words = done ? (inside ? 'You’re in' : typed || ask) : ask;
          const size = Math.min(b.h * (done ? 0.42 : 0.5), (b.w - 22) / (words.length * 0.5), 19);
          const pad = mine ? lerp(7, 18, q.end) : 7 + b.said * size * 0.9;
          const end = { x: b.x + b.w - b.h / 2, y: b.y + b.h / 2, r: Math.max(0, (b.h / 2 - 5) * q.end) };
          return (
            <g key={i} opacity={f(stays ? b.o : b.o * b.o)}>
              <rect x={f(b.x)} y={f(b.y)} width={f(b.w)} height={f(b.h)} rx={f(lerp(4, b.h / 2, mine ? q.end : 0))} fill={mine ? mix('#4b4f52', '#ffffff', q.end) : q.over === i || said ? '#5b6063' : '#4b4f52'} />
              {stays && !mine && <circle cx={f(b.x + 7 + size * 0.28)} cy={f(b.y + b.h / 2)} r={f(size * 0.28 * b.said)} fill={ink} />}
              <T x={b.x + pad} y={b.y + b.h / 2 + size * 0.34} s={size} w={500} c={done ? (typed || inside ? '#111' : QUIET) : '#eceeef'}>
                {stays && words}
                {!done && !said && stays && <tspan fill={HUE.red}> *</tspan>}
                {done && !inside && Math.floor(q.sent * 2.5) % 2 === 0 && <tspan fill={HUE.red}>|</tspan>}
              </T>
              {mine && end.r > 1 && (
                <g transform={`translate(${f(end.x)} ${f(end.y)}) scale(${f(end.r / 19)})`}>
                  <circle r={19} fill={inside ? HUE.mint : '#17191a'} className="ui-fade" />
                  <path d={inside ? 'M-7 0.5L-2 5.5L7.5 -5' : 'M-7 0H7M1.5 -5.5L7 0L1.5 5.5'} fill="none" stroke={inside ? '#111' : '#fff'} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          );
        })}
      </g>
      <svg y={FORM_DECK} width={W} height={BEATS_H - FORM_DECK}>
        <rect width={W} height={BEATS_H - FORM_DECK} fill="#24272a" />
        {[q.old, q.note].map((n, i) => {
          const o = i ? q.roll : 1 - q.roll;
          return (
            <g key={i} transform={`translate(0 ${f((i - q.roll) * 16)})`} opacity={f(o * o)}>
              <circle cx={15} cy={12} r={3} fill={n.ink} />
              <T x={24} y={15.7} s={10.5} w={500}>
                {n.note}
              </T>
            </g>
          );
        })}
      </svg>
    </Face>
  );
}

// The quote's own desk. One dial for how heavy its letters are, one for how many colours
// fit across it, a switch that lights all of it, and a slider that turns the colours.
const DIALS = [{ id: 'weight', x: 37, name: 'How heavy the letters are' }, { id: 'spread', x: 98, name: 'How many colours fit across' }] as const;
const DIAL_Y = 37;
const SWITCH = { x: 139, y: 24, w: 54, h: 26 };
const HUES = { from: 21, to: 189, y: 83 };
const CLICKS = 24;
const arc = (x: number, y: number, r: number, v: number) => {
  const at = (k: number) => `${f(x + Math.sin((k - 0.5) * TAU * 0.75) * r)} ${f(y - Math.cos((k - 0.5) * TAU * 0.75) * r)}`;
  return `M${at(0)}A${r} ${r} 0 ${v * 0.75 > 0.5 ? 1 : 0} 1 ${at(v)}`;
};
type Hand = Dial | 'all';
function Desk({ on, still }: WidgetProps) {
  const id = useId();
  const s = useRef({
    t: 0,
    held: null as Hand | null,
    /** What it was last pressed on, and when. */
    last: { id: null as Hand | null, at: -Infinity },
    near: false,
    /** Everything follows what it's set to on a spring, a little past it and back. */
    now: { ...AS_IS, all: 0, press: 0 } as Record<Dial | 'all' | 'press', number>,
    v: { hue: 0, spread: 0, weight: 0, all: 0, press: 0 } as Record<Dial | 'all' | 'press', number>,
  }).current;
  useFrames(on, (dt) => {
    if (!tweaks.owned()) {
      s.t = s.near || still ? 0 : s.t + dt;
      const k = smooth(clamp((s.t - 0.35) / 0.5));
      tweaks.show({ hue: 0.5 + k * 0.3 * Math.sin((s.t - 0.35) * 1.5), spread: 0.5 + k * 0.22 * Math.sin((s.t - 0.35) * 2.1), weight: 0.6 - k * 0.18 * (1 - Math.cos((s.t - 0.35) * 2.4)), all: s.t > 1.2 && s.t % 6 < 4.4 });
    }
    const set = tweaks.get();
    const to = { ...set, all: set.all ? 1 : 0, press: s.held && s.held !== 'all' ? 1 : 0 };
    for (const key of Object.keys(s.now) as (keyof typeof s.now)[]) {
      if (still) s.now[key] = to[key];
      else
        for (let n = 0; n < 4; n++) {
          s.v[key] += ((to[key] - s.now[key]) * (key === 'all' ? 420 : 620) - s.v[key] * (key === 'all' ? 24 : 27)) * (dt / 4);
          s.now[key] += s.v[key] * (dt / 4);
        }
    }
  });
  useEffect(() => {
    if (!on) {
      s.t = 0;
      s.near = false;
      tweaks.show({});
    }
  }, [on, s]);

  const put = (key: Dial, v: number) => {
    const [was, to] = [tweaks.get()[key], clamp(v)];
    tweaks.put({ [key]: to });
    // It clicks as it turns.
    if (Math.floor(was * CLICKS) !== Math.floor(to * CLICKS)) note(700 + to * 900, 0.035, 0.03);
  };
  const flip = () => {
    const all = !tweaks.get().all;
    tweaks.put({ all });
    note(all ? 523 : 392, 0.16, 0.05);
    note(all ? 784 : 262, 0.26, 0.035);
  };
  const along = (x: number) => (x - HUES.from) / (HUES.to - HUES.from);
  const down = (p: P) => {
    const what: Hand = p.y > 68 ? 'hue' : p.x > 130 ? 'all' : p.x > 67 ? 'spread' : 'weight';
    const again = s.last.id === what && performance.now() - s.last.at < 320;
    s.last = { id: what, at: performance.now() };
    if (what === 'all') return flip();
    s.held = what;
    if (again) put(what, AS_IS[what]);
    else if (what === 'hue') put('hue', along(p.x));
  };
  const drag = (p: P, d: P) => {
    if (s.held === 'hue') put('hue', along(p.x));
    else if (s.held && s.held !== 'all') put(s.held, tweaks.get()[s.held] + (d.x - d.y) / 90);
  };
  const control = (key: Dial, name: string) => ({
    role: 'slider',
    tabIndex: 0,
    className: 'ui-control',
    'aria-label': name,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(tweaks.get()[key] * 100),
    onKeyDown: (e: KeyboardEvent) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      put(key, tweaks.get()[key] + d * 0.05);
    },
  });
  const { hue, spread, weight, all } = s.now;
  const lit = clamp(all);
  const stops = tube(hue);
  const times = timesAt(spread);
  const thumb = { x: lerp(HUES.from, HUES.to, clamp(hue)), long: Math.min(7, Math.abs(s.v.hue) * 2.2) };
  const fast = Math.min(8, Math.abs(s.v.all) * 0.9);
  /** The tube lying across something `wide`, as often as it is across the quote. */
  const wash = (key: string, x: number, wide: number, n: number) => (
    <linearGradient id={`${id}-${key}`} gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1={f(x + wide / 2 - wide / 2 / n)} x2={f(x + wide / 2 - wide / 2 / n + (2 * wide) / n)} y1={0} y2={0}>
      {stops.map(([at, c], i) => <stop key={i} offset={at} style={{ stopColor: c }} />)}
    </linearGradient>
  );
  return (
    <Face
      name="Colour and weight"
      bg={SLATE}
      grab="pointer"
      tall={BEATS_H}
      onHover={() => (s.near = true)}
      onLeave={() => (s.near = false)}
      onDown={down}
      onDrag={drag}
      onUp={() => (s.held = null)}
    >
      <defs>
        {/* Around the middle of its own dial. */}
        {wash('cap', -12.5, 25, times)}
        {wash('on', SWITCH.x, SWITCH.w, 1)}
        <linearGradient id={`${id}-hues`}>
          {Array.from({ length: 13 }, (_, i) => <stop key={i} offset={i / 12} style={{ stopColor: inkAt(i / 12) }} />)}
        </linearGradient>
      </defs>
      {DIALS.map(({ id: key, x, name }) => {
        const v = s.now[key];
        const turn = (v - 0.5) * 270;
        const size = 1 - 0.05 * (s.held === key ? clamp(s.now.press, 0, 1.4) : 0);
        return (
          <g key={key} {...control(key, name)}>
            <path d={arc(x, DIAL_Y, 27, 1)} fill="none" stroke="#4b4f52" strokeWidth={2.6} strokeLinecap="round" />
            <path d={arc(x, DIAL_Y, 27, clamp(v, 0.001))} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
            <g transform={`translate(${x} ${DIAL_Y}) scale(${f(size)})`}>
              <circle r={22} fill="#24272a" />
              {key === 'spread' && <circle r={12.5} fill={`url(#${id}-cap)`} />}
              <circle cx={f(Math.sin((turn * Math.PI) / 180) * 17.6)} cy={f(-Math.cos((turn * Math.PI) / 180) * 17.6)} r={2.1} fill="#fff" />
              {key === 'weight' && (
                <T x={0} y={6.4} s={23} w={Math.round(clamp(weightAt(v), 300, 900))} a="middle" face="Display">
                  a
                </T>
              )}
            </g>
          </g>
        );
      })}
      <g
        role="switch"
        tabIndex={0}
        className="ui-control"
        aria-label="Light the whole quote"
        aria-checked={tweaks.get().all}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          flip();
        }}
      >
        <rect x={SWITCH.x} y={SWITCH.y} width={SWITCH.w} height={SWITCH.h} rx={SWITCH.h / 2} fill="#24272a" />
        <rect x={SWITCH.x} y={SWITCH.y} width={SWITCH.w} height={SWITCH.h} rx={SWITCH.h / 2} fill={`url(#${id}-on)`} opacity={f(lit)} />
        <rect x={f(lerp(SWITCH.x + 3, SWITCH.x + SWITCH.w - 23, clamp(all, -0.05, 1.05)) - fast / 2)} y={SWITCH.y + 3} width={f(20 + fast)} height={20} rx={10} fill={mix('#8a8d8f', '#ffffff', lit)} />
      </g>
      <g {...control('hue', 'Which colours')}>
        <rect x={HUES.from - 8} y={HUES.y - 3} width={HUES.to - HUES.from + 16} height={6} rx={3} fill={`url(#${id}-hues)`} />
        <rect x={f(thumb.x - 10 - thumb.long / 2)} y={HUES.y - 10 + thumb.long / 5} width={f(20 + thumb.long)} height={f(20 - thumb.long * 0.4)} rx={10} fill="#fff" />
        <circle cx={f(thumb.x)} cy={HUES.y} r={f(5 + 1.5 * (s.held === 'hue' ? clamp(s.now.press) : 0))} style={{ fill: inkAt(hue) }} />
      </g>
    </Face>
  );
}

// One call, three places. Nobody gets a perfect hour; there's one that's kind to
// all of them. The taller the tick, the better that hour is over there.
const PLACES = [
  { name: 'Kolkata', ahead: 4.5, ink: HUE.yellow },
  { name: 'Copenhagen', ahead: 0, ink: HUE.mint },
  { name: 'New York', ahead: -6, ink: HUE.pink },
];
const kind = (hour: number) => 1 - smooth(clamp(Math.max(9 - hour, hour - 17) / 5));
const local = (t: number, ahead: number) => (((t + ahead) % 24) + 24) % 24;
const clock = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
function Meet(p: WidgetProps) {
  const q = useValue(
    p,
    3 / 23,
    loop([
      [0, 3 / 23],
      [1, 3 / 23],
      [2.8, 20 / 23],
      [3.3, 20 / 23],
      [4.6, 14 / 23],
      [8, 14 / 23],
      [9.2, 3 / 23],
    ]),
    (v) => Math.round(v * 23) / 23,
  );
  const t = Math.round(q.v * 23);
  const all = PLACES.every(({ ahead }) => kind(local(t, ahead)) > 0.6);
  const X = (h: number) => 79 + h * 3.45;
  return (
    <Face name="Find an hour for everyone" says={`${PLACES.map(({ name, ahead }) => `${name} ${clock(local(t, ahead))}`).join(', ')}${all ? ': good for everyone' : ''}`} now={q.v} bg={SLATE} onDown={(at) => (q.hold(), q.set((at.x - 79) / 79.35))} onDrag={(at) => q.set((at.x - 79) / 79.35)} onUp={q.drop} onKey={(d) => q.add(d / 23)}>
      {PLACES.map(({ name, ahead, ink }, r) => {
        const y = 21 + r * 24;
        const now = local(t, ahead);
        const ok = kind(now) > 0.6;
        return (
          <g key={name}>
            <T x={13} y={y + 3.4} s={9.8} w={500} c={all ? '#fff' : '#b9bcbe'}>
              {name}
            </T>
            {Array.from({ length: 24 }, (_, h) => {
              const good = kind(local(h, ahead));
              const near = Math.max(0, 1 - Math.abs(h - q.v * 23) / 2.5);
              const tall = 2 + good * 10 + near * 6;
              return <rect key={h} x={f(X(h) - 0.9)} y={f(y - tall / 2)} width={1.7} height={f(tall)} fill={h === t ? (all ? ink : '#fff') : mix('#5d6265', '#b4b8ba', good * (0.45 + near * 0.55))} />;
            })}
            <T x={197} y={y + 4} s={12} w={500} a="end" c={ok ? '#fff' : QUIET}>
              {clock(now)}
            </T>
          </g>
        );
      })}
    </Face>
  );
}

// A bakery's dashboard that grew by itself: every box its own colour, font and
// angle. Each piece has one place where it makes sense. Drop it anywhere and it
// goes there, calming down on the way; what nobody needed just goes.
const DASH_H = 112;
const COMIC = "'Comic Sans MS', 'Comic Sans', cursive";
const TIMES = "'Times New Roman', Times, serif";
const IMPACT = "Impact, 'Arial Black', sans-serif";
/** Middle, size and angle. */
type Spot = { x: number; y: number; w: number; h: number; r?: number };
type Piece = { name: string; was: Spot; is?: Spot; bg: string; line: string };
const PIECES: Piece[] = [
  { name: 'Sales', was: { x: 158, y: 93, w: 84, h: 27, r: 5 }, is: { x: 42, y: 24, w: 58, h: 30 }, bg: '#fff200', line: '#ff0000' },
  { name: 'Orders', was: { x: 97, y: 17, w: 48, h: 26, r: -7 }, is: { x: 92, y: 24, w: 32, h: 30 }, bg: '#1c00ff', line: '#00ff38' },
  { name: 'Week', was: { x: 44, y: 76, w: 74, h: 48, r: -6 }, is: { x: 156, y: 24, w: 82, h: 30 }, bg: '#ffffff', line: '#8a4b00' },
  { name: 'Asha', was: { x: 120, y: 62, w: 156, h: 17, r: 4 }, is: { x: 105, y: 56, w: 210, h: 18 }, bg: '#ff00d4', line: '#00e5ff' },
  { name: 'Bo', was: { x: 72, y: 37, w: 138, h: 16, r: -3 }, is: { x: 105, y: 75, w: 210, h: 18 }, bg: '#9dff00', line: '#7a00b8' },
  { name: 'Mira', was: { x: 150, y: 41, w: 132, h: 19, r: 8 }, is: { x: 105, y: 94, w: 210, h: 18 }, bg: '#ff7a00', line: '#0038ff' },
  { name: 'Pie', was: { x: 187, y: 64, w: 38, h: 38, r: 0 }, bg: '', line: '' },
  { name: 'New', was: { x: 26, y: 20, w: 44, h: 44, r: -14 }, bg: '', line: '' },
];
const [SALES, ORDERS, WEEK, , , , PIE, NEW] = PIECES.map((_, i) => i);
/** First what nobody needs, then from wherever it's most in the way. */
const TIDY = [NEW, PIE, SALES, 5, WEEK, 4, ORDERS, 3];
const BAKES: Record<number, { loud: string; font: string; cells: [string, string, number, number][]; state: string }> = {
  3: { loud: '#ffff00', font: COMIC, state: HUE.mint, cells: [['ASHA', 'Asha', -74, -92], ['sourdogh x2', 'Sourdough', -38, -56], ['96.000', '96', 48, 41], ['PAID!!', 'Paid', 74, 58]] },
  4: { loud: '#ff0000', font: TIMES, state: HUE.yellow, cells: [['bo (??)', 'Bo', -58, -92], ['BUNS', 'Cinnamon buns', -14, -56], ['kr84,-', '84', 32, 41], ['baking', 'Baking', 66, 58]] },
  5: { loud: '#00ffe1', font: IMPACT, state: HUE.red, cells: [['Mira', 'Mira', -62, -92], ['cake cake', 'Birthday cake', -30, -56], ['320.5', '320', 30, 41], ['L8', 'Late', 58, 58]] },
};
const BAKED = [0.42, 0.6, 0.35, 0.72, 0.55, 0.86, 1];
const CRAYONS = ['#ff0000', '#00c8ff', '#ffee00', '#ff00d4', '#00d400', '#ff7a00', '#5b00ff'];
const GONE = { w: 0, h: 0, r: 0 };
const Loud = ({ x, y, s, c, font, a = 'start', o, children }: { x: number; y: number; s: number; c: string; font: string; a?: 'start' | 'middle' | 'end'; o: number; children: ReactNode }) =>
  o > 0.01 && (
    <text x={f(x)} y={f(y)} fontSize={s} textAnchor={a} fill={c} opacity={f(o)} style={{ fontFamily: font, fontWeight: 700, letterSpacing: 0 }}>
      {children}
    </text>
  );
function Dashboard({ on, still }: WidgetProps) {
  const s = useRef<{ put: boolean[]; at: { x: number; y: number; vx: number; vy: number; k: number; up: number }[]; top: number[]; held: number; byHand: boolean; job: { i: number; t: number; from: P } | null; cursor: P & { o: number }; wait: number; done: number; touched: number } | null>(null);
  s.current ??= {
    /** Which are where they belong. */
    put: PIECES.map(() => false),
    /** k runs from how it was to how it is; up is how far it's lifted. */
    at: PIECES.map(({ was }) => ({ x: was.x, y: was.y, vx: 0, vy: 0, k: 0, up: 0 })),
    /** Back to front. */
    top: PIECES.map((_, i) => i),
    held: -1,
    byHand: false,
    job: null,
    cursor: { x: 190, y: 124, o: 0 },
    wait: 1.1,
    done: 0,
    touched: -Infinity,
  };
  const q = s.current;
  const left = q.put.filter((p) => !p).length;
  const raise = (i: number) => (q.top = [...q.top.filter((j) => j !== i), i]);
  const settle = (i: number, byHand: boolean) => {
    if (!q.put[i] && byHand) note(262 * 2 ** ((PIECES.length - left) / 7), 0.35, 0.03);
    q.put[i] = true;
    // Once it's in its place it's under whatever isn't.
    q.top = [i, ...q.top.filter((j) => j !== i)];
  };
  const mess = () => {
    q.job = null;
    q.put = q.put.map(() => false);
    q.top = PIECES.map((_, i) => i);
    q.done = 0;
    q.wait = 0.9;
  };
  // Every time it opens, it opens on the mess.
  const open = useRef(mess);
  open.current = mess;
  useEffect(() => {
    if (on) open.current();
  }, [on]);
  useFrames(on, (dt, now) => {
    const auto = !still && q.held < 0 && now - q.touched > LEFT_ALONE;
    if (!auto) q.job = null;
    else if (!q.job && left && (q.wait -= dt) <= 0) {
      const i = TIDY.find((j) => !q.put[j])!;
      q.job = { i, t: 0, from: { x: q.cursor.x, y: q.cursor.y } };
    }
    const { job, cursor } = q;
    let carried = q.held;
    if (job) {
      const { was, is } = PIECES[job.i];
      const a = q.at[job.i];
      const grip = { x: was.x + was.w * 0.12, y: was.y + was.h * 0.1 };
      job.t += dt;
      // Over to it, a beat to take hold, and off with it.
      const reach = smooth(clamp(job.t / 0.34));
      const carry = is ? smooth(clamp((job.t - 0.4) / 0.5)) : 0;
      if (job.t > 0.36 && carried !== job.i) {
        carried = job.i;
        if (q.top[q.top.length - 1] !== job.i) raise(job.i);
      }
      if (is) {
        a.x = lerp(was.x, is.x, carry);
        a.y = lerp(was.y, is.y, carry) - Math.sin(carry * Math.PI) * 5;
        a.vx = a.vy = 0;
      }
      cursor.x = lerp(job.from.x, grip.x, reach) + (is ? a.x - was.x : 0);
      cursor.y = lerp(job.from.y, grip.y, reach) + (is ? a.y - was.y : 0);
      if (job.t > (is ? 0.95 : 0.5)) {
        settle(job.i, false);
        q.job = null;
        q.wait = 0.06;
        carried = -1;
      }
    }
    cursor.o += ((auto && left ? 1 : 0) - cursor.o) * (1 - Math.exp(-dt * 9));
    if (!left && q.held < 0 && !still && (q.done += dt) > 5) mess();
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate));
    q.at.forEach((a, i) => {
      const { was, is } = PIECES[i];
      const calm = q.put[i] || (carried === i && (job ? job.t > 0.54 && !!is : false));
      a.k += ((calm ? 1 : 0) - a.k) * ease(calm ? 8 : 10);
      a.up += ((carried === i ? 1 : 0) - a.up) * ease(18);
      if (carried === i) return;
      const to = (q.put[i] && is) || (q.put[i] ? a : was);
      if (still) Object.assign(a, { x: to.x, y: to.y });
      else
        for (let n = 0; n < 4; n++) {
          a.vx += ((to.x - a.x) * 210 - a.vx * 22) * (dt / 4);
          a.vy += ((to.y - a.y) * 210 - a.vy * 22) * (dt / 4);
          a.x += a.vx * (dt / 4);
          a.y += a.vy * (dt / 4);
        }
    });
  });

  const calm = q.at.reduce((sum, a) => sum + a.k, 0) / PIECES.length;
  const shape = (i: number) => {
    const { was, is } = PIECES[i];
    const to = is ?? GONE;
    const { k } = q.at[i];
    return { w: lerp(was.w, to.w, k), h: lerp(was.h, to.h, k), r: (was.r ?? 0) * (1 - k) };
  };
  const under = (p: P) =>
    [...q.top].reverse().find((i) => {
      const { w, h, r } = shape(i);
      const a = (-r / 180) * Math.PI;
      const [dx, dy] = [p.x - q.at[i].x, p.y - q.at[i].y];
      return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < h / 2;
    }) ?? -1;
  const drawn = (i: number) => {
    const { k } = q.at[i];
    const { w, h } = shape(i);
    const loud = clamp(1 - k * 2);
    const fine = clamp(k * 2 - 1);
    if (i === NEW)
      return (
        <g transform={`scale(${f(w / 44)})`}>
          <path d={Array.from({ length: 24 }, (_, n) => `${n ? 'L' : 'M'}${f(Math.cos((n / 24) * TAU) * (n % 2 ? 15 : 22))} ${f(Math.sin((n / 24) * TAU) * (n % 2 ? 15 : 22))}`).join('') + 'Z'} fill="#ff0000" stroke="#ffff00" strokeWidth={2} />
          <Loud x={0} y={4} s={11} c="#ffff00" font={COMIC} a="middle" o={1}>
            NEW!
          </Loud>
        </g>
      );
    if (i === PIE)
      return (
        <g transform={`scale(${f(w / 38)})`} stroke="#000" strokeWidth={1.5}>
          <circle r={18} fill="#00d400" />
          <path d="M0 0V-18A18 18 0 0 1 15.6 9Z" fill="#ff8ad8" />
          <path d="M0 0L15.6 9A18 18 0 0 1 -9 15.6Z" fill="#0038ff" />
        </g>
      );
    if (i === WEEK) {
      const room = { x: lerp(-w / 2 + 6, -41, k), w: lerp(w - 12, 82, k), y: lerp(h / 2 - 6, 13, k), h: lerp(h - 16, 26, k) };
      const step = room.w / 7;
      return BAKED.map((v, n) => {
        const pop = !left ? Math.max(0, Math.sin(clamp(q.done * 2.4 - n * 0.13) * Math.PI)) * 0.1 : 0;
        const tall = room.h * v * (1 + pop);
        return <rect key={n} x={f(room.x + n * step + lerp(0, 1.5, k) )} y={f(room.y - tall)} width={f(step - lerp(1, 3, k))} height={f(tall)} fill={mix(CRAYONS[n], n === 6 ? HUE.mint : '#6b7073', k)} stroke="#000" strokeWidth={f(1.2 * (1 - k))} strokeOpacity={f(loud)} />;
      });
    }
    if (i === SALES || i === ORDERS) {
      const sales = i === SALES;
      const x = -w / 2;
      return (
        <>
          <Loud x={0} y={sales ? 8 : 6} s={sales ? 21 : 18} c={sales ? '#ff0000' : '#00ff38'} font={sales ? IMPACT : TIMES} a="middle" o={loud}>
            {sales ? '1240.000' : '18 pcs'}
          </Loud>
          <T x={x} y={-6} s={8} w={500} c="#b9bcbe" o={fine}>
            {sales ? 'Sales today' : 'Orders'}
          </T>
          <T x={x} y={13} s={19} w={500} o={fine}>
            {sales ? '1,240' : '18'}
          </T>
        </>
      );
    }
    const row = BAKES[i];
    return row.cells.map(([was, is, from, to], n) => {
      const x = lerp(from, to, k);
      const a = n === 2 ? ('end' as const) : ('start' as const);
      return (
        <g key={n}>
          <Loud x={x} y={4 + ((n * 7 + i) % 3) - 1} s={[10, 9, 12, 10][n]} c={row.loud} font={row.font} a={a} o={loud}>
            {was}
          </Loud>
          {n === 3 && <circle cx={x - 6.5} cy={0} r={f(2.4 * fine)} fill={row.state} />}
          <T x={x} y={3.3} s={9.4} w={500} a={a} c={n === 1 ? '#b9bcbe' : '#fff'} o={fine}>
            {is}
          </T>
        </g>
      );
    });
  };

  const aim = q.held >= 0 && !q.put[q.held] ? PIECES[q.held].is : undefined;
  return (
    <Face
      name="Dashboard"
      bg={mix('#c9b8ff', SLATE, smooth(clamp(calm * 1.15)))}
      tall={DASH_H}
      onDown={(p) => {
        q.touched = performance.now();
        q.held = under(p);
        if (q.held < 0) return;
        q.done = 0;
        raise(q.held);
      }}
      onDrag={(_, d) => {
        q.touched = performance.now();
        const a = q.at[q.held];
        if (a) Object.assign(a, { x: a.x + d.x, y: a.y + d.y, vx: 0, vy: 0 });
      }}
      onUp={() => {
        q.touched = performance.now();
        if (q.held >= 0) settle(q.held, true);
        q.held = -1;
      }}
    >
      <g
        role="button"
        tabIndex={0}
        className="ui-control"
        aria-label={left ? `A messy dashboard, ${left} ${left === 1 ? 'thing' : 'things'} out of place: press to put one right` : 'A tidy dashboard: sales, orders, the week and three orders in a table'}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          q.touched = performance.now();
          q.job = null;
          if (left) settle(TIDY.find((j) => !q.put[j])!, true);
          else mess();
        }}
      >
        <rect width={W} height={DASH_H} fill="transparent" />
        {aim && <rect x={f(aim.x - aim.w / 2 + 3)} y={f(aim.y - aim.h / 2 + 1)} width={aim.w - 6} height={aim.h - 2} rx={3} fill="#000" opacity={0.18} />}
        {q.top.map((i) => {
          const a = q.at[i];
          const { bg, line, is } = PIECES[i];
          const { w, h, r } = shape(i);
          if (!is && a.k > 0.98) return null;
          const loud = clamp(1 - a.k * 1.3);
          return (
            <g key={i} transform={`translate(${f(a.x)} ${f(a.y)}) rotate(${f(r)}) scale(${f(1 + a.up * 0.05)})`}>
              {is && i > WEEK && <rect x={f(-w / 2 + 13)} y={f(-h / 2)} width={f(Math.max(0, w - 26))} height={0.6} fill="#55595c" opacity={f(clamp(a.k * 2 - 1))} />}
              {is && loud > 0 && <rect x={f(-w / 2)} y={f(-h / 2)} width={f(w)} height={f(h)} fill={bg} stroke={line} strokeWidth={2.4} opacity={f(loud)} />}
              {drawn(i)}
            </g>
          );
        })}
        {q.cursor.o > 0.02 && (
          <g transform={`translate(${f(q.cursor.x)} ${f(q.cursor.y)})`} opacity={f(q.cursor.o)}>
            <path d="M0 0L3.4 11.2L5.7 6.4L10.6 4.2Z" fill="#111" stroke="#fff" strokeWidth={1.1} strokeLinejoin="round" />
            <rect x={8} y={8.5} width={19} height={11.5} rx={5.75} fill="#111" stroke="#fff" strokeWidth={0.9} />
            <T x={17.5} y={16.9} s={7.6} w={600} a="middle">
              Joy
            </T>
          </g>
        )}
      </g>
    </Face>
  );
}

// One ticket, whatever room there is for it: what matters most is the last to go.
const BARS = [3, 1, 1, 2, 1, 1, 2, 3, 1, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3];
function AnySize(p: WidgetProps) {
  const q = useValue(
    p,
    1,
    loop([
      [0, 1],
      [1.6, 1],
      [2.6, 0.42],
      [3.9, 0.42],
      [4.8, 0],
      [6.1, 0],
      [7.4, 1],
    ]),
  );
  const w = lerp(50, 176, q.v);
  const mid = smooth(clamp((w - 62) / 34));
  const wide = smooth(clamp((w - 128) / 34));
  const ink = '#17191a';
  return (
    <Face name="A ticket at any size" says={w < 80 ? 'Watch' : w < 145 ? 'Phone' : 'Desktop'} now={q.v} bg={SLATE} onDown={q.hold} onDrag={(_, d) => q.add(d.x / 126)} onUp={q.drop} onKey={(d) => q.add(d * 0.08)}>
      <rect x={12} y={12} width={f(w)} height={66} rx={f(lerp(15, 9, mid))} fill="#eef0f0" />
      <T x={lerp(20.4, 22, mid)} y={lerp(58, 45, mid)} s={lerp(15.5, 27, mid)} w={600} face="Display" c={ink}>
        14:20
      </T>
      <path d="M-6 0H6M1 -5L6 0L1 5" transform={`translate(37 ${f(lerp(37, 30, mid))})`} fill="none" stroke={HUE.red} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" opacity={f(1 - mid * 2)} />
      <T x={23} y={64} s={10.5} w={500} c="#5a5f62" o={clamp(mid * 2 - 1)}>
        Ferry to Ærø
      </T>
      <g transform={`translate(${f(12 + w - 58)} 23)`} opacity={f(wide)}>
        {BARS.map((thick, i) => i % 2 === 0 && <rect key={i} x={BARS.slice(0, i).reduce((sum, v) => sum + v, 0)} width={thick} height={44} fill={ink} />)}
      </g>
      <rect x={f(12 + w + 4.5)} y={33} width={3} height={24} rx={1.5} fill="#fff" />
    </Face>
  );
}

const light = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
function Contrast(p: WidgetProps) {
  const q = useValue(
    p,
    0.12,
    loop([
      [0, 0.12],
      [1.2, 0.12],
      [3.2, 1],
      [5.6, 1],
      [7, 0.12],
    ]),
  );
  const PAPER = '#ffa7c4';
  const t = lerp(0.1, 1, q.v);
  const ink = mix(PAPER, '#2c0418', t);
  const ratio = (light(rgb(PAPER)) + 0.05) / (light(mixed(PAPER, '#2c0418', t)) + 0.05);
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Fail';
  const x = 14 + q.v * 182;
  return (
    <Face name="Contrast" says={`${ratio.toFixed(1)} to 1, ${grade}`} now={q.v} bg={PAPER} onDown={(at) => (q.hold(), q.set((at.x - 14) / 182))} onDrag={(at) => q.set((at.x - 14) / 182)} onUp={q.drop} onKey={(d) => q.add(d * 0.06)}>
      <T x={14} y={51} s={46} w={600} face="Display" c={ink}>
        Aa
      </T>
      <T x={148} y={42} s={30} w={500} face="Display" a="end" c={ink}>
        {ratio.toFixed(1)}
      </T>
      <rect x={156} y={19} width={40} height={24} rx={12} fill={grade === 'Fail' ? 'none' : ink} stroke={ink} strokeWidth={2} />
      <T x={176} y={35.5} s={13} w={700} a="middle" c={grade === 'Fail' ? ink : PAPER}>
        {grade}
      </T>
      <rect x={14} y={70} width={182} height={4} rx={2} fill={ink} opacity={0.3} />
      <rect x={14} y={70} width={x - 14} height={4} rx={2} fill={ink} />
      <circle cx={x} cy={72} r={8} fill={ink} />
      <circle cx={x} cy={72} r={3} fill={PAPER} />
    </Face>
  );
}

const waitAt = (x: number) => 2 + 12 / (1 + Math.exp((x - 0.54) * 17)) + Math.sin(x * 23) * 0.5 + Math.sin(x * 41) * 0.35;
function Wait(p: WidgetProps) {
  const q = useValue(
    p,
    0.16,
    loop([
      [0, 0.14],
      [0.8, 0.14],
      [3.6, 0.92],
      [5.6, 0.92],
      [7.2, 0.14],
    ]),
  );
  const id = useId();
  const X = (v: number) => v * W;
  const Y = (m: number) => 82 - m * 2.9;
  const pts = Array.from({ length: 71 }, (_, i) => `${f(X(i / 70))} ${f(Y(waitAt(i / 70)))}`);
  const dot = { x: X(q.v), y: Y(waitAt(q.v)) };
  const after = q.v > 0.52;
  return (
    <Face name="Waiting time" says={`${Math.round(waitAt(q.v))} minutes`} now={q.v} bg="#3a0d54" onDown={(at) => (q.hold(), q.set(at.x / W))} onDrag={(at) => q.set(at.x / W)} onUp={q.drop} onKey={(d) => q.add(d * 0.05)}>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0.35" stopColor="#ff6ad5" />
        <stop offset="0.7" stopColor="#8affd1" />
      </linearGradient>
      <linearGradient id={`${id}-f`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0.3" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <path d={`M0 90L${pts.join('L')}L210 90Z`} fill={`url(#${id}-f)`} />
      <path d={`M${pts.join('L')}`} fill="none" stroke={`url(#${id})`} strokeWidth={3} strokeLinejoin="round" />
      <T x={196} y={25} s={22} w={500} a="end" face="Display">
        {Math.round(waitAt(q.v))} min
      </T>
      <T x={14} y={23} c={after ? '#8affd1' : '#ff9be4'}>
        {after ? 'After' : 'Before'}
      </T>
      <path d={`M${f(dot.x)} ${f(dot.y)}V90`} stroke="#fff" strokeOpacity={0.5} strokeDasharray="2 3" />
      <circle cx={dot.x} cy={dot.y} r={11} fill="#fff" opacity={0.2} />
      <circle cx={dot.x} cy={dot.y} r={6} fill="#fff" />
    </Face>
  );
}

const MOST = 7;
const LEAST = 3;
function Steps({ on, still }: WidgetProps) {
  const s = useRef({ n: MOST, wait: 1.2, touched: -Infinity, x: Array.from({ length: MOST }, (_, i) => 27 + (i * 156) / (MOST - 1)), r: Array<number>(MOST).fill(6), done: 31 }).current;
  const cut = () => (s.n = s.n > LEAST ? s.n - 1 : MOST);
  useFrames(on, (dt, now) => {
    if (!still && now - s.touched > LEFT_ALONE) {
      s.wait -= dt;
      if (s.wait <= 0) {
        cut();
        s.wait = s.n === LEAST ? 2.8 : s.n === MOST ? 1.4 : 0.75;
      }
    }
    const k = still ? 1 : 1 - Math.exp(-dt * 11);
    for (let i = 0; i < MOST; i++) {
      const on = Math.min(i, s.n - 1);
      s.x[i] += (27 + (on * 156) / (s.n - 1) - s.x[i]) * k;
      s.r[i] += ((i < s.n ? 6 + (MOST - s.n) * 0.5 : 0) - s.r[i]) * k;
    }
    s.done += (lerp(94, 31, (s.n - LEAST) / (MOST - LEAST)) - s.done) * k;
  });
  const press = () => {
    s.touched = performance.now();
    cut();
  };
  return (
    <Face name={`Sign-up in ${s.n} steps: press to take one out`} bg="#ffd21a" grab="pointer" onDown={press} onKey={press}>
      <T x={14} y={25} s={15} c="#141000">
        Sign-up
      </T>
      <T x={196} y={25} s={15} a="end" c="#141000">
        {s.n} steps
      </T>
      <rect x={14} y={35.5} width={182} height={25} rx={12.5} fill="#e8b800" />
      <path d="M27 48H183" stroke="#141000" strokeWidth={2} />
      {s.x.map((x, i) => (
        <circle key={i} cx={x} cy={48} r={Math.max(0, s.r[i])} fill={i === s.n - 1 && s.n === LEAST ? '#fff' : '#141000'} stroke="#141000" strokeWidth={s.r[i] > 0.5 ? 2.5 : 0} />
      ))}
      <T x={14} y={79} s={12} w={500} c="#141000">
        People who finish
      </T>
      <T x={196} y={79} s={12} a="end" c="#141000">
        {Math.round(s.done)}%
      </T>
    </Face>
  );
}

const WEIGHTS: [number, string][] = [
  [360, 'Light'],
  [460, 'Regular'],
  [560, 'Medium'],
  [660, 'Semibold'],
  [800, 'Bold'],
  [901, 'Black'],
];
function Weight(p: WidgetProps) {
  const q = useValue(
    p,
    0.3,
    loop([
      [0, 0.02],
      [0.6, 0.02],
      [3, 1],
      [3.8, 1],
      [5.2, 0.4],
      [6.2, 0.4],
      [7.4, 0.02],
    ]),
  );
  const w = Math.round(300 + q.v * 600);
  const [cx, cy, n] = [161, 45, 41];
  return (
    <Face name="Type weight" says={`${w}`} now={q.v} bg="#111113" onDown={q.hold} onDrag={(_, d) => q.add((d.x - d.y) / 130)} onUp={q.drop} onKey={(d) => q.add(d * 0.05)}>
      <T x={13} y={57} s={56} w={w} face="Display">
        Joy
      </T>
      <T x={14} y={78} s={12} w={500} c="#8d8d95">
        {WEIGHTS.find(([to]) => w < to)![1]}
      </T>
      {Array.from({ length: n }, (_, i) => {
        const at = i / (n - 1);
        const a = (-135 + at * 270) * (Math.PI / 180);
        const close = clamp(1 - Math.abs(at - q.v) * 14);
        const [r0, r1] = [28 - close * 2, 34 + close * 3];
        return <path key={i} d={`M${f(cx + Math.sin(a) * r0)} ${f(cy - Math.cos(a) * r0)}L${f(cx + Math.sin(a) * r1)} ${f(cy - Math.cos(a) * r1)}`} stroke={at <= q.v + 0.005 ? '#4d9bff' : '#3a3a40'} strokeWidth={2 + close} strokeLinecap="round" />;
      })}
      <T x={cx} y={cy + 6.5} s={19} w={500} a="middle" face="Display">
        {w}
      </T>
    </Face>
  );
}

/* ---------- joy ---------- */

function Pong({ on, still }: WidgetProps) {
  const s = useRef({ x: 105, y: 45, vx: 92, vy: 38, l: 45, r: 45, to: 45, score: [0, 0], touched: -Infinity, rest: 0.4, flash: 0 }).current;
  useFrames(on, (dt, now) => {
    const auto = now - s.touched > LEFT_ALONE;
    if (auto && still) return;
    const chase = (y: number, to: number, speed: number) => y + clamp(to - y, -speed * dt, speed * dt);
    // By itself it's a fair match; against you the far side is a little slow.
    s.l = clamp(auto ? chase(s.l, s.vx < 0 ? s.y : 45, 74) : s.l + (s.to - s.l) * (1 - Math.exp(-dt * 24)), 15, 75);
    s.r = clamp(chase(s.r, s.vx > 0 ? s.y : 45, auto ? 74 : 52), 15, 75);
    s.flash *= Math.exp(-dt * 6);
    if ((s.rest -= dt) > 0) return;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.y < 7 || s.y > 83) {
      s.vy = -s.vy;
      s.y = clamp(s.y, 7, 83);
    }
    for (const [at, pad, dir] of [
      [17, s.l, 1],
      [193, s.r, -1],
    ]) {
      if (s.vx * dir > 0 || (s.x - at) * dir > 4 || (s.x - at) * dir < -3 || Math.abs(s.y - pad) > 15) continue;
      s.vx = Math.min(190, Math.abs(s.vx) * 1.06) * dir;
      s.vy = (s.y - pad) * 7 + s.vy * 0.25;
      if (!auto) note(dir > 0 ? 440 : 330, 0.08, 0.04);
    }
    if (s.x > -8 && s.x < 218) return;
    const won = s.x > 0 ? 0 : 1;
    s.score[won] = (s.score[won] + 1) % 10;
    if (!won && !auto) note(880, 0.3, 0.05);
    Object.assign(s, { x: 105, y: 45, vx: won ? 92 : -92, vy: (Math.random() - 0.5) * 90, rest: 0.6, flash: 1 });
  });
  const go = (at: P) => {
    s.to = at.y;
    s.touched = performance.now();
  };
  const ON = '#9dff7a';
  return (
    <Face name="Pong: move up and down to play" bg="#0d3b20" grab="none" onDown={go} onDrag={go} onHover={go} onKey={(d) => go({ x: 0, y: clamp(s.to - d * 14, 10, 80) })}>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={104} y={4 + i * 9.7} width={2} height={5} fill={ON} opacity={0.3} />
      ))}
      <T x={88} y={34} s={26} w={700} a="end" c={ON} face="Mono" o={0.55 + s.flash * 0.45}>
        {s.score[0]}
      </T>
      <T x={122} y={34} s={26} w={700} c={ON} face="Mono" o={0.55 + s.flash * 0.45}>
        {s.score[1]}
      </T>
      <rect x={10} y={s.l - 12} width={5} height={24} fill={ON} />
      <rect x={195} y={s.r - 12} width={5} height={24} fill={ON} />
      <rect x={s.x - 3.5} y={s.y - 3.5} width={7} height={7} fill={ON} />
    </Face>
  );
}

function Mood(p: WidgetProps) {
  const q = useValue(
    p,
    0.1,
    loop([
      [0, 0.06],
      [1, 0.06],
      [2.8, 1],
      [5.2, 1],
      [6.4, 0.5],
      [7.2, 0.5],
      [8.4, 0.06],
    ]),
  );
  const v = q.v;
  const INK = '#1a1208';
  const blink = q.t % 3.1 > 2.98 ? 0.12 : 1;
  const bounce = Math.sin(q.t * 9) * clamp(v * 4 - 3) * 1.6;
  const word = v < 0.2 ? 'Meh' : v < 0.45 ? 'Okay' : v < 0.75 ? 'Good' : 'Great';
  const x = 100 + v * 88;
  const curl = lerp(-9, 21, v);
  return (
    <Face name="Mood" says={word} now={v} bg={v < 0.5 ? mix('#8b9cc4', '#ffd25e', v * 2) : mix('#ffd25e', '#ff8a1f', v * 2 - 1)} onDown={(at) => (q.hold(), q.set((at.x - 100) / 88))} onDrag={(at) => q.set((at.x - 100) / 88)} onUp={q.drop} onKey={(d) => q.add(d * 0.08)}>
      <g transform={`translate(0 ${f(bounce)})`}>
        {[33, 65].map((cx) => (
          <ellipse key={cx} cx={cx} cy={33} rx={4.6} ry={f2(7.5 * blink)} fill={INK} />
        ))}
        <path d={`M${f(lerp(34, 25, v))} ${f(60 - v * 7)}Q49 ${f(60 + curl * 1.5)} ${f(lerp(64, 73, v))} ${f(60 - v * 7)}${v > 0.72 ? 'Z' : ''}`} fill={INK} fillOpacity={clamp((v - 0.72) * 8)} stroke={INK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <T x={92} y={44} s={32} w={600} face="Display" c={INK}>
        {word}
      </T>
      <rect x={92} y={60} width={104} height={16} rx={8} fill={INK} opacity={0.16} />
      <rect x={92} y={60} width={x - 92 + 8} height={16} rx={8} fill={INK} />
      <circle cx={x} cy={68} r={5} fill="#fff" />
    </Face>
  );
}
const f2 = (n: number) => Number(n.toFixed(2));

const F_STOPS = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
function Aperture(p: WidgetProps) {
  const last = F_STOPS.length - 1;
  const q = useValue(
    p,
    2 / last,
    loop([
      [0, 2 / last],
      [1, 2 / last],
      [2.4, 1],
      [3.2, 1],
      [4.8, 0],
      [6.4, 0],
      [7.4, 2 / last],
    ]),
    (v) => Math.round(v * last) / last,
  );
  const id = useId();
  const [cx, cy, R, n] = [47, 45, 34, 7];
  const hole = lerp(28, 5, q.v ** 0.8);
  const turn = q.v * 1.1;
  const pt = (i: number) => ({ x: hole * Math.cos((i / n) * TAU + turn), y: hole * Math.sin((i / n) * TAU + turn) });
  // Each blade's straight edge runs on past the hole until it meets the rim.
  const rim = (i: number) => {
    const [a, b] = [pt(i), pt(i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const d = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
    const dot = b.x * d.x + b.y * d.y;
    const k = -dot + Math.sqrt(dot * dot + R * R - b.x * b.x - b.y * b.y);
    return { x: b.x + d.x * k, y: b.y + d.y * k };
  };
  const xy = (o: P) => `${f(cx + o.x)} ${f(cy + o.y)}`;
  return (
    <Face name="Aperture" says={`f ${F_STOPS[Math.round(q.v * last)]}`} now={q.v} bg="#e4e2dc" onDown={q.hold} onDrag={(_, d) => q.add((d.x + d.y) / 110)} onUp={q.drop} onKey={(d) => q.add(d / last)}>
      <radialGradient id={id}>
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.55" stopColor="#ffd98a" />
        <stop offset="1" stopColor="#ff9e4a" />
      </radialGradient>
      <circle cx={cx} cy={cy} r={R + 4} fill="#17181a" />
      <circle cx={cx} cy={cy} r={R} fill={`url(#${id})`} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU + turn;
        return <path key={i} d={`M${xy(pt(i + 1))}L${xy(rim(i))}A${R} ${R} 0 0 1 ${xy(rim(i + 1))}L${xy(pt(i + 2))}Z`} fill={mix('#2a2c30', '#55585f', 0.5 + 0.5 * Math.sin(a - 0.6))} stroke="#17181a" strokeWidth={0.8} strokeLinejoin="round" />;
      })}
      <T x={196} y={42} s={34} w={500} a="end" face="Display" c="#17181a">
        f/{F_STOPS[Math.round(q.v * last)]}
      </T>
      {F_STOPS.map((stop, i) => (
        <rect key={stop} x={99 + i * 13.6 - 0.9} y={62} width={1.8} height={i % 2 ? 7 : 11} rx={0.9} fill="#17181a" opacity={0.45} />
      ))}
      <rect x={99 + q.v * last * 13.6 - 1.6} y={57} width={3.2} height={19} rx={1.6} fill="#ff4a2b" />
    </Face>
  );
}

// Rows 0–7 of each letter: dot, x-height on 1–5, tail on 6–7.
const LETTERS: Record<string, string> = {
  s: '0000 0111 1000 0110 0001 1110',
  e: '0000 0110 1001 1111 1000 0111',
  r: '000 101 110 100 100 100',
  v: '00000 10001 10001 01010 01010 00100',
  i: '1 0 1 1 1 1',
  c: '0000 0111 1000 1000 1000 0111',
  w: '00000 10001 10101 10101 10101 01010',
  a: '0000 0110 0001 0111 1001 0111',
  j: '01 00 01 01 01 01 01 10',
  o: '0000 0110 1001 1001 1001 0110',
  y: '0000 1001 1001 1001 1001 0111 0001 0110',
  ' ': '00 00',
  '♥': '0000000 0110110 1111111 1111111 0111110 0011100 0001000',
};
const COLS = 27;
const ROWS = 9;
const STRIP = [...'service was joy ♥  '].flatMap((ch) => {
  const rows = LETTERS[ch].split(' ');
  return [...Array.from({ length: rows[0].length }, (_, c) => Array.from({ length: ROWS }, (_, r) => rows[r - 1]?.[c] === '1')), Array<boolean>(ROWS).fill(false)];
});
function Lights({ on, still }: WidgetProps) {
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const s = useRef({ t: 0, at: null as P | null, heat: Array<number>(COLS * ROWS).fill(0), text: Array<number>(COLS * ROWS).fill(0), rings: [] as (P & { age: number })[] }).current;
  const place = (i: number) => ({ x: 9.8 + (i % COLS) * 7.32, y: 15.7 + Math.floor(i / COLS) * 7.32 });
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still) s.t += dt * 8;
      s.rings = s.rings.filter((r) => (r.age += dt) < 1.4);
      for (let i = 0; i < COLS * ROWS; i++) {
        const { x, y } = place(i);
        const col = (i % COLS) + Math.floor(s.t);
        const lit = STRIP[((col % STRIP.length) + STRIP.length) % STRIP.length][Math.floor(i / COLS)] ? 1 : 0;
        let v = 0;
        for (const r of s.rings) v = Math.max(v, clamp(1 - Math.abs(Math.hypot(x - r.x, y - r.y) - r.age * 130) / 9) * (1 - r.age / 1.4));
        if (s.at) v = Math.max(v, clamp(1.15 - Math.hypot(x - s.at.x, y - s.at.y) / 17));
        // Lights up at once and cools down: words fast, so they stay sharp, a touch slowly.
        s.text[i] = Math.max(lit, s.text[i] * Math.exp(-dt * 26));
        s.heat[i] = Math.max(v, s.heat[i] * Math.exp(-dt * 5));
        dots.current[i]?.setAttribute('fill-opacity', f(0.13 + Math.max(s.heat[i], s.text[i]) * 0.87));
      }
      if (on) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [on, still, s]);
  return (
    <span className="ui-wrap" onPointerLeave={() => (s.at = null)}>
      <Face name="Lights: service was joy. Press for a ripple" bg="#120806" grab="crosshair" onDown={(at) => ((s.at = at), s.rings.push({ ...at, age: 0 }))} onDrag={(at) => (s.at = at)} onHover={(at) => (s.at = at)} onKey={() => s.rings.push({ x: 105, y: 45, age: 0 })}>
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <circle
            key={i}
            ref={(el) => {
              dots.current[i] = el;
            }}
            cx={f(place(i).x)}
            cy={f(place(i).y)}
            r={2.7}
            fill="#ff5a26"
            fillOpacity={0.13}
          />
        ))}
      </Face>
    </span>
  );
}

export type Slot = 'life' | 'service' | 'joy';
export const UI_WIDGETS = {
  radio: { View: Tuner, name: 'Radio', note: 'Drag the dial and it lands on a station.', for: 'life' },
  metro: { View: MetroLine, name: 'Metro', note: 'Ride past the stop named after Tagore.', for: 'life' },
  day: { View: Day, name: 'Day', note: 'Pull the sun across the sky.', for: 'life' },
  beats: { View: Beats, name: 'Beats', note: 'Press the dots to write a beat, then drag the circles for tone, echo and speed. The bar is volume.', for: 'life' },
  deck: { View: Deck, name: 'Apps', note: 'A hand of small screens, after apps Joy has designed. Press for the next one.', for: 'service' },
  signup: { View: SignUp, name: 'Sign-up', note: 'Press a field and it goes. The note underneath says why that works.', for: 'service' },
  desk: { View: Desk, name: 'Colour desk', note: 'Two dials, a switch and a slider, for the quote itself: how heavy it is, and its colours.', for: 'service' },
  dash: { View: Dashboard, name: 'Dashboard', note: 'Pick anything up. It calms down and goes where it belongs.', for: 'service' },
  meet: { View: Meet, name: 'Find an hour', note: 'Slide to the one hour that is kind to all three.', for: 'service' },
  anysize: { View: AnySize, name: 'Any size', note: 'Pull the edge. What matters most is the last to go.', for: 'service' },
  contrast: { View: Contrast, name: 'Contrast', note: 'Slide until everyone can read it.', for: 'service' },
  wait: { View: Wait, name: 'Waiting time', note: 'Scrub from before the redesign to after.', for: 'service' },
  steps: { View: Steps, name: 'Fewer steps', note: 'Each press takes a step out.', for: 'service' },
  weight: { View: Weight, name: 'Type weight', note: 'Turn your own font from light to black.', for: 'service' },
  swing: { View: SwingScene, name: 'Swing', note: 'Fills the whole container and just plays.', for: 'joy' },
  mood: { View: Mood, name: 'Mood', note: 'Drag it from meh to great.', for: 'joy' },
  pong: { View: Pong, name: 'Pong', note: 'Move up and down to play.', for: 'joy' },
  aperture: { View: Aperture, name: 'Aperture', note: 'Open and close the lens.', for: 'joy' },
  lights: { View: Lights, name: 'Lights', note: 'Your pointer lights them up. Press for a ripple.', for: 'joy' },
} satisfies Record<string, { View: ComponentType<WidgetProps>; name: string; note: string; for: Slot }>;
export type WidgetId = keyof typeof UI_WIDGETS;
/** These stand up out of the chip, cut off at its bottom edge. */
export const isRiser = (id: WidgetId) => id === 'beats' || id === 'deck' || id === 'signup' || id === 'desk' || id === 'dash';
/** These take over the whole chip, word and all. */
export const isScene = (id: WidgetId) => id === 'swing';
export const isWidget = (id: string | null | undefined): id is WidgetId => !!id && id in UI_WIDGETS;
