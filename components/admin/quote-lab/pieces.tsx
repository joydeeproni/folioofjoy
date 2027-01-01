'use client';

import { useRef, useState } from 'react';
import { at, begin, clamp, H, lerp, smooth, Spring, TAU, text, W, type Ctx } from './fixes';
import { useFrame, useMachine, type Machine } from './machine';

// Finished pieces of interface, one per word. Each takes a pointer and doesn't
// know whose it is: the visitor's, or the Joy cursor showing how it works.

type P = { x: number; y: number };
/** Seconds, where the cursor is, and whether it's holding on. */
type Beat = [t: number, x: number, y: number, press?: boolean];
type Piece = {
  label: string;
  /** Written fresh each time round, from wherever the piece was left. */
  demo: () => Beat[];
  down: (p: P, real: boolean) => void;
  move: (p: P) => void;
  up: () => void;
  key: (dir: -1 | 0 | 1) => void;
  draw: (c: Ctx, dt: number, t: number) => void;
};

const mix = (a: string, b: string, t: number) => `color-mix(in oklab, ${b} ${(clamp(t) * 100).toFixed(1)}%, ${a})`;
const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
  c.fillStyle = fill;
  c.fill();
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
  c.fillStyle = fill;
  c.fill();
};
const say = (c: Ctx, s: string, x: number, y: number, size: number, color: string, weight = 500, family = 'Text', align: CanvasTextAlign = 'left') => {
  c.fillStyle = color;
  text(c, s, x, y, size, weight, family, align);
};

export function cursor(c: Ctx, { x, y }: P, press: boolean, alpha: number) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  if (press) c.scale(0.9, 0.9);
  c.beginPath();
  [[0, 0], [13, 4.8], [7.2, 7.2], [4.8, 13]].forEach(([px, py]) => c.lineTo(px, py));
  c.closePath();
  c.strokeStyle = '#fff';
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.stroke();
  c.fillStyle = '#2CA152';
  c.fill();
  // The tag swaps sides rather than leave the card.
  const tx = x > W - 42 ? -30 : 12;
  const ty = y > H - 32 ? -20 : 13;
  box(c, tx, ty, 27, 16, 8, '#2CA152');
  say(c, 'Joy', tx + 13.5, ty + 11.4, 10, '#fff', 600, 'Text', 'center');
  c.restore();
}

function Play({ make }: { make: (m: Machine) => Piece }) {
  const m = useMachine();
  const cv = useRef<HTMLCanvasElement>(null);
  const [piece] = useState(() => make(m));
  const s = useRef({ auto: true, t: 0, idle: 0, clock: 0, drag: false, held: false, beats: null as Beat[] | null });

  useFrame((dt) => {
    const c = begin(cv.current);
    if (!c) return;
    const k = s.current;
    if (!m.reduced) k.clock += dt;
    if (!k.auto && !k.drag && (k.idle += dt) > 5) {
      k.auto = true;
      k.beats = null;
    }
    let ghost: { p: P; press: boolean; show: number } | null = null;
    if (k.auto && !m.reduced) {
      if (!k.beats) {
        k.beats = piece.demo();
        k.t = 0;
      }
      k.t += dt;
      const b = k.beats;
      const i = Math.max(0, b.findLastIndex((q) => k.t >= q[0]));
      const [from, to] = [b[i], b[Math.min(i + 1, b.length - 1)]];
      const e = smooth((k.t - from[0]) / (to[0] - from[0] || 1));
      const p = { x: lerp(from[1], to[1], e), y: lerp(from[2], to[2], e) };
      const press = !!from[3];
      if (press && !k.held) piece.down({ x: from[1], y: from[2] }, false);
      if (press) piece.move(p);
      if (!press && k.held) piece.up();
      k.held = press;
      const end = b[b.length - 1][0];
      ghost = { p, press, show: Math.min(smooth(k.t / 0.35), smooth((end - k.t) / 0.35)) };
      if (k.t > end + 0.4) k.beats = null;
    }
    piece.draw(c, m.reduced ? 0 : Math.min(dt, 0.05), k.clock);
    c.globalAlpha = 1;
    if (ghost) cursor(c, ghost.p, ghost.press, ghost.show);
  });

  const takeOver = () => {
    const k = s.current;
    if (k.held) piece.up();
    Object.assign(k, { auto: false, held: false, idle: 0 });
  };
  const drop = () => {
    if (!s.current.drag) return;
    s.current.drag = false;
    s.current.idle = 0;
    piece.up();
  };
  return (
    <canvas
      ref={cv}
      className="sk qs-grab"
      role="application"
      aria-label={piece.label}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        takeOver();
        s.current.drag = true;
        piece.down(at(e), true);
      }}
      onPointerMove={(e) => s.current.drag && piece.move(at(e))}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={(e) => {
        const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Enter: 0, ' ': 0 }[e.key] as -1 | 0 | 1 | undefined;
        if (dir === undefined) return;
        e.preventDefault();
        takeOver();
        piece.key(dir);
      }}
    />
  );
}

// ---- life: a metro map that plays itself ------------------------------------

const BAND = 14;
const STEP = 0.23; // seconds between stations, so the lines stay in time

/** Walks a hand-set route at even steps, with its corners rounded. */
function route(points: [number, number][]): P[] {
  const fine: P[] = [];
  points.forEach(([x, y], i) => {
    const [a, b] = [points[i - 1], points[i + 1]];
    if (!a || !b) return void fine.push({ x, y });
    const toward = (q: [number, number]) => {
      const d = Math.hypot(q[0] - x, q[1] - y);
      return { x: x + ((q[0] - x) / d) * 17, y: y + ((q[1] - y) / d) * 17 };
    };
    const [p, q] = [toward(a), toward(b)];
    for (let n = 0; n <= 14; n++) {
      const u = n / 14;
      fine.push({ x: lerp(lerp(p.x, x, u), lerp(x, q.x, u), u), y: lerp(lerp(p.y, y, u), lerp(y, q.y, u), u) });
    }
  });
  const out: P[] = [fine[0]];
  let carry = 0;
  for (let i = 1; i < fine.length; i++) {
    const [p, q] = [fine[i - 1], fine[i]];
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    for (carry += d; carry >= 1; carry -= 1) {
      const u = 1 - (carry - 1) / d;
      out.push({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) });
    }
  }
  return out;
}

type Stop = P & { step: number; on: boolean; hit: Spring; ring: number; note: number };
type Line = { name: string; color: string; ink: string; pts: P[]; steps: number; lead: number; stops: Stop[]; was: number };
const LINES: { name: string; color: string; ink: string; way: [number, number][]; steps: number; lead: number; at: number[]; shut: number[] }[] = [
  { name: '', color: '#0B9B6B', ink: '#fff', way: [[42, 215], [42, 188], [210, 20], [400, 20]], steps: 16, lead: 5, at: [2, 4, 9, 10, 12, 13, 14], shut: [10] },
  { name: 'J', color: '#2455FF', ink: '#fff', way: [[-40, 35], [116.2, 35], [196.2, 115], [262, 115], [342, 35], [400, 35]], steps: 16, lead: 0, at: [3, 5, 8, 9, 11, 12], shut: [9] },
  { name: 'O', color: '#EE3B2B', ink: '#fff', way: [[-40, 50], [110, 50], [190, 130], [400, 130]], steps: 16, lead: 8, at: [3, 4, 8, 10, 11, 13, 14], shut: [13] },
  { name: 'Y', color: '#FFC61A', ink: '#141414', way: [[-40, 65], [103.8, 65], [240, 201.2]], steps: 12, lead: 3, at: [3, 4, 8, 9], shut: [] },
];
const metro = (m: Machine): Piece => {
  const lines: Line[] = LINES.map((l) => {
    const pts = route(l.way);
    return {
      ...l,
      pts,
      was: -1,
      stops: l.at.map((step) => {
        const q = pts[Math.round((step / l.steps) * (pts.length - 1))];
        // The higher up the map, the higher the note.
        return { ...q, step, on: !l.shut.includes(step), hit: new Spring(0, 260, 11), ring: 1, note: 1 + Math.round(clamp(1 - (q.y - 15) / 145) * 5) };
      }),
    };
  });
  const all = lines.flatMap((l) => l.stops);
  let focus = -1;
  const flip = (st: Stop, real: boolean) => {
    st.on = !st.on;
    st.hit.v = 14;
    if (real && st.on) m.pluck(st.note);
    // Closing one still counts as a first touch, so the trains can be heard.
    else if (real) m.pluck(0);
  };
  const stroke = (c: Ctx, pts: P[], a: number, b: number, color: string, w: number, cap: CanvasLineCap = 'butt') => {
    c.beginPath();
    for (let i = Math.max(0, Math.floor(a)); i <= Math.min(pts.length - 1, b); i++) c.lineTo(pts[i].x, pts[i].y);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineCap = cap;
    c.stroke();
  };
  const river = route([[-30, 118], [64, 118], [160, 214]]);
  const pick = [lines[1].stops[4], lines[2].stops[3], lines[0].stops[3]];
  return {
    label: 'A metro map that plays music. Arrow keys choose a station, Enter opens or closes it.',
    demo: () => {
      const beats: Beat[] = [[0, 290, 186], [0.9, 290, 186]];
      let t = 0.9;
      // Out and back over the same three, so it ends the way it began.
      [...pick, ...pick].forEach((q) => {
        beats.push([(t += 0.75), q.x, q.y], [(t += 0.12), q.x, q.y, true], [(t += 0.12), q.x, q.y], [(t += 0.75), q.x, q.y]);
      });
      beats.push([t + 0.8, 290, 186], [t + 1.2, 290, 186]);
      return beats;
    },
    down: (p, real) => {
      const near = all.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a));
      if (Math.hypot(near.x - p.x, near.y - p.y) < 20) flip(near, real);
    },
    move: () => {},
    up: () => {},
    key: (dir) => {
      if (dir) focus = (focus + dir + all.length) % all.length;
      else if (focus >= 0) flip(all[focus], true);
    },
    draw: (c, dt, t) => {
      c.fillStyle = '#fff';
      c.fillRect(-1, -1, W + 2, H + 2);
      stroke(c, river, 0, 999, '#DCE9F2', 44);
      box(c, 226, 48, 62, 50, 10, '#E1EFDD');
      // A hair of white keeps neighbours apart, as on the printed ones.
      lines.forEach((l) => {
        stroke(c, l.pts, 0, 9999, '#fff', BAND + 2.4);
        stroke(c, l.pts, 0, 9999, l.color, BAND);
      });
      lines.forEach((l) => {
        const L = l.pts.length - 1;
        const beat = (t / STEP + l.lead) % l.steps;
        const step = Math.floor(beat);
        if (step !== l.was) {
          const st = l.stops.find((q) => q.step === step);
          if (st?.on && l.was >= 0) {
            st.hit.v = 26;
            st.ring = 0;
            m.ping(st.note);
          }
          l.was = step;
        }
        if (l.name) say(c, l.name, 16, l.pts[60].y + 4, 11.5, l.ink, 700, 'Display', 'center');
        l.stops.forEach((q) => {
          const grow = q.hit.step(0, dt || 0.016);
          disc(c, q.x, q.y, (q.on ? 4 : 1.7) + grow * 2.4, q.on ? '#141414' : '#fff');
        });
        // Head on the station as its note sounds.
        const head = (beat / l.steps) * L;
        stroke(c, l.pts, head - 25, head + 3, '#fff', 8, 'round');
        for (let i = 0; i < 4; i++) {
          const w = head - 2 - i * 6;
          if (w > 1 && w < L) stroke(c, l.pts, w - 2.4, w, l.color, 3.4);
        }
      });
      // One interchange, where the green line crosses the other three.
      c.lineCap = 'round';
      [['#141414', 14], ['#fff', 9.6]].forEach(([color, w]) => {
        c.beginPath();
        c.moveTo(134, 96);
        c.lineTo(156, 74);
        c.strokeStyle = color as string;
        c.lineWidth = w as number;
        c.stroke();
      });
      lines.forEach((l) =>
        l.stops.forEach((q) => {
          if (q.ring >= 1) return;
          q.ring = Math.min(1, q.ring + dt / 0.55);
          const e = 1 - (1 - q.ring) ** 3;
          c.beginPath();
          c.arc(q.x, q.y, 5 + e * 15, 0, TAU);
          c.strokeStyle = l.color;
          c.globalAlpha = 1 - q.ring;
          c.lineWidth = 3 * (1 - e) + 0.5;
          c.stroke();
          c.globalAlpha = 1;
        }),
      );
      if (focus >= 0) {
        c.beginPath();
        c.arc(all[focus].x, all[focus].y, 11, 0, TAU);
        c.strokeStyle = '#141414';
        c.lineWidth = 2;
        c.stroke();
      }
    },
  };
};

// ---- service: one dial, and the room answers ----------------------------------

const [COLD, HOT] = [15, 27];
const RING = { x: 180, y: 262, r: 222 };
const PER = 10.5; // degrees of turn per degree of heat
const PULL = (RING.r * PER * Math.PI) / 180;
const thermostat = (): Piece => {
  const heat = new Spring(18, 190, 24);
  let to = 18;
  let from: { x: number; to: number } | null = null;
  let glow = 0;
  const set = (v: number) => (to = clamp(v, COLD, HOT));
  return {
    label: 'A thermostat. Arrow keys turn it up and down.',
    demo: () => {
      const y = 62;
      const x1 = 180 + (to - 21.5) * PULL;
      const back = x1 + 3.5 * PULL;
      // Three pulls: comfortable, too warm, back to where it was.
      return [
        [0, 262, 186], [0.9, 180, y], [1, 180, y, true], [2.5, x1, y, true], [2.6, x1, y], [4.4, x1, y],
        [5, 200, y], [5.1, 200, y, true], [6.4, 200 - 4 * PULL, y, true], [6.5, 200 - 4 * PULL, y], [8, 200 - 4 * PULL, y],
        [8.7, 120, y], [8.8, 120, y, true], [10.6, 120 + 7.5 * PULL, y, true], [10.7, 120 + 7.5 * PULL, y], [11.8, back > 0 ? 262 : 262, 186],
      ];
    },
    down: (p) => (from = { x: p.x, to }),
    move: (p) => from && set(from.to - (p.x - from.x) / PULL),
    up: () => {
      from = null;
      set(Math.round(to * 2) / 2);
    },
    key: (dir) => set(Math.round(to * 2) / 2 + dir * 0.5),
    draw: (c, dt) => {
      const v = heat.step(to, dt || 0.03);
      glow += ((from ? 1 : 0) - glow) * (1 - Math.exp(-(dt || 0.03) * 9));
      // Blue to amber passes through pink, like a morning, or it would go grey.
      const dawn = clamp((v - 18) / 1.6);
      const warm = clamp((v - 19.6) / 1.9);
      const hot = clamp((v - 21.5) / 4.5);
      const sky = (a: string, b: string, e: string, f: string) => mix(mix(mix(a, b, dawn), e, warm), f, hot);
      const top = sky('#7FB2FF', '#F6B4CE', '#FFC872', '#FF5B3A');
      const low = sky('#DCE9FF', '#FCE6EC', '#FFEFCF', '#FFB08A');
      const ink = sky('#0B2A66', '#4A1838', '#4A2600', '#3D0A00');
      const g = c.createRadialGradient(180, -30, 10, 180, -30, 250);
      g.addColorStop(0, top);
      g.addColorStop(1, low);
      c.fillStyle = low;
      c.fillRect(-1, -1, W + 2, H + 2);
      c.fillStyle = g;
      c.fillRect(-1, -1, W + 2, H + 2);
      // The dial is wider than the card; only its rim comes into view.
      c.save();
      c.beginPath();
      c.arc(RING.x, RING.y, RING.r + 8, 0, TAU);
      c.fillStyle = 'rgb(255 255 255 / 0.42)';
      c.fill();
      c.restore();
      for (let n = COLD * 5; n <= HOT * 5; n++) {
        const off = n / 5 - v;
        if (Math.abs(off) > 6) continue;
        const a = ((off * PER - 90) * Math.PI) / 180;
        const whole = n % 5 === 0;
        // Marks stretch toward the pointer as they pass under it.
        const near = Math.exp(-((off / 0.42) ** 2));
        const len = (whole ? 15 : 8) + near * (9 + glow * 5);
        const [cos, sin] = [Math.cos(a), Math.sin(a)];
        c.beginPath();
        c.moveTo(RING.x + cos * RING.r, RING.y + sin * RING.r);
        c.lineTo(RING.x + cos * (RING.r - len), RING.y + sin * (RING.r - len));
        c.strokeStyle = ink;
        c.globalAlpha = whole ? 0.95 : 0.36 + near * 0.6;
        c.lineWidth = whole ? 2.2 : 1.5;
        c.lineCap = 'round';
        c.stroke();
        if (whole) {
          c.save();
          c.translate(RING.x + cos * (RING.r - 31), RING.y + sin * (RING.r - 31));
          c.rotate(a + Math.PI / 2);
          c.globalAlpha = 0.75 * (1 - Math.exp(-((off / 0.55) ** 2)));
          say(c, String(n / 5), 0, 4, 11, ink, 500, 'Text', 'center');
          c.restore();
        }
      }
      c.globalAlpha = 1;
      c.beginPath();
      c.moveTo(174, 20);
      c.lineTo(186, 20);
      c.lineTo(180, 29);
      c.closePath();
      c.fillStyle = c.strokeStyle = ink;
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.stroke();
      c.fill();
      const shown = Math.round(v * 2) / 2;
      const whole = String(Math.floor(shown));
      c.font = "600 66px 'Type of Joy Display', sans-serif";
      say(c, whole, 180, 137, 66, ink, 600, 'Display', 'center');
      const w = c.measureText(whole).width / 2;
      say(c, '°', 181 + w, 119, 38, ink, 600, 'Display');
      if (shown % 1) say(c, '.5', 180 + w, 137, 26, ink, 600, 'Display');
      const feel = v < 19 ? 'Someone is looking for a jumper' : v < 23 ? 'Everyone is comfortable' : 'Someone is opening a window';
      say(c, feel, 180, 162, 12.5, ink, 500, 'Text', 'center');
    },
  };
};

// ---- acted: draw it, and the code follows -----------------------------------------

const DESK = 226;
const SMALL = { w: 38, h: 38 };
const BIG = { w: 158, h: 124 };
const AT = { x: 34, y: 24 };
const BLUE = '#0D8BFF';
const canvas = (): Piece => {
  const size = { w: new Spring(SMALL.w, 320, 26), h: new Spring(SMALL.h, 320, 26) };
  const to = { ...SMALL };
  let grab: P | null = null;
  let playing = true;
  let song = 0.28;
  let spin = 0;
  const seen: Record<string, { v: string; lit: number }> = {};
  const set = (w: number, h: number) => {
    to.w = clamp(w, SMALL.w, BIG.w);
    // It gets wide before it can get tall, the way the player is built.
    to.h = clamp(h, SMALL.h, lerp(SMALL.h, BIG.h, clamp((to.w - 74) / 40)));
  };
  return {
    label: 'A design canvas. Arrow keys resize the player, Enter plays or pauses it.',
    demo: () => {
      const g = (w: number, h: number): [number, number] => [AT.x + w, AT.y + h];
      return [
        [0, 200, 172], [0.8, ...g(to.w, to.h)], [0.9, ...g(to.w, to.h), true], [2.1, ...g(150, 40), true], [2.9, ...g(150, 40), true],
        [4.2, ...g(158, 124), true], [4.3, ...g(158, 124)], [5, ...g(79, 44)], [5.3, ...g(79, 44), true], [5.4, ...g(79, 44)], [6.6, ...g(79, 44)],
        [6.7, ...g(79, 44), true], [6.8, ...g(79, 44)], [7.5, ...g(158, 124)], [7.6, ...g(158, 124), true], [9.4, ...g(38, 38), true], [9.5, ...g(38, 38)], [10.2, 200, 172],
      ];
    },
    down: (p) => {
      const [x, y] = [p.x - AT.x, p.y - AT.y];
      const corner = Math.hypot(x - to.w, y - to.h) < 18;
      if (!corner && x > 0 && y > 0 && x < to.w && y < to.h) playing = !playing;
      else if (p.x < DESK) grab = { x: x - to.w, y: y - to.h };
    },
    move: (p) => grab && set(p.x - AT.x - grab.x, p.y - AT.y - grab.y),
    up: () => (grab = null),
    key: (dir) => {
      if (!dir) playing = !playing;
      else if (dir > 0) set(to.w + 20, to.w >= 118 ? to.h + 18 : to.h);
      else set(to.h > SMALL.h ? to.w : to.w - 20, to.h - 18);
    },
    draw: (c, dt) => {
      const w = size.w.step(to.w, dt || 0.03);
      const h = size.h.step(to.h, dt || 0.03);
      const wide = smooth((w - 88) / 28);
      const tall = smooth((h - 50) / 46);
      if (playing) {
        song = (song + dt * 0.03) % 1;
        spin += dt;
      }
      c.fillStyle = '#ECEDF1';
      c.fillRect(-1, -1, DESK + 1, H + 2);
      for (let x = 10; x < DESK; x += 12) for (let y = 6; y < H; y += 12) disc(c, x, y, 0.75, '#C5C8D2');

      c.save();
      c.translate(AT.x, AT.y);
      const r = lerp(h / 2, 15, tall);
      c.shadowColor = 'rgb(20 16 50 / 0.28)';
      c.shadowBlur = 26;
      c.shadowOffsetY = 12;
      box(c, 0, 0, w, h, r, '#17131F');
      c.shadowColor = 'transparent';
      // The cover starts as the button and ends as the sleeve.
      const a = { x: lerp(4, 6, tall), y: lerp(4, 6, tall), w: lerp(h - 8, w - 12, tall), h: lerp(h - 8, h - 46, tall) };
      c.save();
      c.beginPath();
      c.roundRect(a.x, a.y, a.w, a.h, lerp(a.h / 2, 10, tall));
      c.clip();
      c.fillStyle = '#4A2BE0';
      c.fillRect(a.x, a.y, a.w, a.h);
      const [cx, cy] = [a.x + a.w * lerp(0.5, 0.68, tall), a.y + a.h * lerp(0.5, 0.74, tall)];
      const reach = Math.max(a.w, a.h);
      ['#7A3CF0', '#C545DA', '#FF5C9C', '#FF9A6B', '#FFD977'].forEach((color, i) => {
        const breathe = 1 + Math.sin(spin * 2.6 - i * 0.8) * 0.05;
        disc(c, cx, cy, reach * (0.78 - i * 0.145) * breathe, color);
      });
      c.restore();
      const [px, py, big] = [a.x + a.w / 2, a.y + a.h / 2, lerp(1, 1.5, tall)];
      if (tall > 0.02) {
        c.globalAlpha = tall;
        disc(c, px, py, 17, 'rgb(255 255 255 / 0.94)');
        c.globalAlpha = 1;
      }
      c.fillStyle = c.strokeStyle = mix('#ffffff', '#17131F', tall);
      c.lineJoin = 'round';
      c.lineWidth = 1.6;
      if (playing) {
        box(c, px - 4.6 * big, py - 5 * big, 3.2 * big, 10 * big, 1, c.fillStyle as string);
        box(c, px + 1.4 * big, py - 5 * big, 3.2 * big, 10 * big, 1, c.fillStyle as string);
      } else {
        c.beginPath();
        c.moveTo(px - 3 * big, py - 5 * big);
        c.lineTo(px + 5 * big, py);
        c.lineTo(px - 3 * big, py + 5 * big);
        c.closePath();
        c.fill();
        c.stroke();
      }
      c.save();
      c.beginPath();
      c.roundRect(0, 0, w, h, r);
      c.clip();
      c.globalAlpha = wide;
      const tx = lerp(h + 3, 11, tall);
      say(c, 'Monsoon', tx, lerp(h / 2 - 1, h - 25, tall), 11.5, '#fff', 600);
      const secs = Math.floor(song * 214);
      say(c, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, lerp(tx, w - 11, tall), lerp(h / 2 + 10.5, h - 25, tall), 9, '#ABA3BF', 500, 'Text', tall > 0.5 ? 'right' : 'left');
      c.globalAlpha = tall;
      box(c, 11, h - 14, w - 22, 3.4, 2, '#3A3348');
      box(c, 11, h - 14, (w - 22) * song, 3.4, 2, '#fff');
      disc(c, 11 + (w - 22) * song, h - 12.3, 3.6, '#fff');
      c.restore();
      c.globalAlpha = 1;

      c.strokeStyle = BLUE;
      c.lineWidth = 1.4;
      c.lineJoin = 'miter';
      c.strokeRect(0, 0, w, h);
      [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y], i) => {
        const s = i === 3 ? (grab ? 5.4 : 4.4) : 3;
        c.fillStyle = '#fff';
        c.fillRect(x - s, y - s, s * 2, s * 2);
        c.strokeRect(x - s, y - s, s * 2, s * 2);
      });
      const label = `${Math.round(w)} × ${Math.round(h)}`;
      box(c, w / 2 - 25, h + 9, 50, 14, 4, BLUE);
      say(c, label, w / 2, h + 19.2, 9, '#fff', 600, 'Text', 'center');
      c.restore();

      c.fillStyle = '#15131D';
      c.fillRect(DESK, -1, W - DESK + 1, H + 2);
      const kind = tall > 0.5 ? 'card' : wide > 0.5 ? 'bar' : 'button';
      const rows: [string, string, string?][] = [
        ['', 'Player'],
        ['shape', `"${kind}"`],
        ['width', `{${Math.round(w)}}`],
        ['height', `{${Math.round(h)}}`],
        ['radius', `{${Math.round(r)}}`],
        ['playing', `{${playing}}`],
      ];
      const mono = (s: string, x: number, y: number, color: string) => {
        say(c, s, x, y, 10, color, 500, 'Mono');
        return x + c.measureText(s).width;
      };
      rows.forEach(([name, value], i) => {
        const y = 34 + i * 20;
        if (!name) return void mono(value, mono('<', DESK + 14, y, '#7F7996'), y, '#FF8DB4');
        const was = (seen[name] ??= { v: value, lit: 0 });
        if (was.v !== value) Object.assign(was, { v: value, lit: 1 });
        was.lit *= Math.exp(-(dt || 0.03) * 3.2);
        const x = mono('=', mono(name, DESK + 24, y, '#A9B8FF'), y, '#7F7996');
        c.font = "500 10px 'Type of Joy Mono', monospace";
        c.globalAlpha = was.lit * 0.5;
        box(c, x - 1.5, y - 10, c.measureText(value).width + 3, 14, 3, BLUE);
        c.globalAlpha = 1;
        mono(value, x, y, '#FFD98A');
      });
      mono('/>', DESK + 14, 34 + rows.length * 20, '#7F7996');
    },
  };
};

export const Metro = () => <Play make={metro} />;
export const Thermostat = () => <Play make={thermostat} />;
export const DesignCanvas = () => <Play make={canvas} />;
