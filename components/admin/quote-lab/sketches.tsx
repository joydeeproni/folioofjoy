'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { LabShell } from '@/components/labs/lab-shell';
import { begin, at, clamp, CLEAR, follow, H, lerp, ORANGE, smooth, Spring, TAU, text, W, type Ctx } from './fixes';
import { Machine, MachineContext, useFrame, useMachine } from './machine';
import { cursor, DesignCanvas, Metro, Thermostat } from './pieces';
import { Redesign } from './redesign';
import './sketches.css';

// Every sketch is one gesture, so each is a single value from 0 to 1. The same
// value is moved by the visitor, the arrow keys, or the Joy cursor on a loop.

type P = { x: number; y: number };
type Sketch = {
  label: string;
  /** What the cursor does: [seconds, value], eased between. */
  play: [number, number][];
  /** Where the thing you hold is. */
  grip: (v: number) => P;
  read: (p: P) => number;
  /** Called once per card; returns the painter, so each card keeps its own state. */
  make: () => (c: Ctx, v: number, dt: number, t: number) => void;
};

const { bg: PAPER, ink: INK } = CLEAR;
const SOFT = '#77746D';
const LINE = '#DAD7CF';
const mix = (a: string, b: string, t: number) => `color-mix(in oklab, ${b} ${Math.round(clamp(t) * 100)}%, ${a})`;

const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
  c.fillStyle = fill;
  c.fill();
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 1.5) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
};
const say = (c: Ctx, s: string, x: number, y: number, size: number, color = INK, weight = 500, family = 'Text', align: CanvasTextAlign = 'left') => {
  c.fillStyle = color;
  text(c, s, x, y, size, weight, family, align);
};
/** The bar most sketches are dragged along. */
const rail = (x0: number, x1: number, y: number) => ({
  grip: (v: number) => ({ x: lerp(x0, x1, v), y }),
  read: (p: P) => (p.x - x0) / (x1 - x0),
});

// ---- before / after --------------------------------------------------------

const FIELDS = Array.from({ length: 48 }, (_, i) => ({ x: 20 + (i % 8) * 40.6, y: 40 + Math.floor(i / 8) * 17.5, late: ((i * 37) % 48) / 48 }));
const ANSWER = 'My heating is broken';
const form: Sketch = {
  label: 'Shorten the form',
  play: [[0, 0], [0.6, 0], [2.6, 1], [6.4, 1], [7.4, 0]],
  ...rail(24, 336, 163),
  make: () => {
    let typed = 0;
    return (c, v, dt, t) => {
      const n = Math.max(1, Math.round(lerp(48, 1, smooth(v / 0.92))));
      typed = v > 0.97 ? typed + dt * 13 : 0;
      say(c, `${n} question${n > 1 ? 's' : ''}`, 20, 27, 13, SOFT);
      const all = smooth((v - 0.72) / 0.25);
      FIELDS.forEach((f, i) => {
        const e = smooth((v * 1.5 - f.late * 0.5) / 0.95);
        const [x, y, w, h] = [lerp(f.x, 20, e), lerp(f.y, 86, e), lerp(35.6, 320, e), lerp(12, 44, e)];
        c.globalAlpha = i ? 1 - smooth((e - 0.75) / 0.25) : 1;
        box(c, x, y, w, h, lerp(1.5, 12, e), '#fff', mix('#B9B5AB', INK, i ? 0 : e), lerp(0.9, 2, e));
        c.globalAlpha *= 1 - smooth(e * 3);
        box(c, x + 3, y + 5, 10 + ((i * 7) % 15), 2, 1, '#B9B5AB');
        if (i % 3 === 0) disc(c, x + 32, y + 3, 1.4, '#C2322B');
      });
      c.globalAlpha = all;
      say(c, 'What do you need help with?', 20, lerp(76, 70, all), 22, INK, 600, 'Display');
      const s = ANSWER.slice(0, Math.floor(typed));
      say(c, s, 34, 113.5, 15, INK);
      const caret = 35 + (s ? c.measureText(s).width : 0);
      if (t % 1 < 0.55) box(c, caret, 99, 1.8, 18, 1, ORANGE);
      const ready = smooth((typed - ANSWER.length) / 4);
      disc(c, 318, 108, 14 + Math.sin(ready * Math.PI) * 3, mix(LINE, ORANGE, ready));
      c.beginPath();
      c.moveTo(312.5, 108);
      c.lineTo(323, 108);
      c.moveTo(318.8, 103.6);
      c.lineTo(323.2, 108);
      c.lineTo(318.8, 112.4);
      c.strokeStyle = '#fff';
      c.lineWidth = 2.2;
      c.stroke();
      c.globalAlpha = 1;
      c.beginPath();
      c.moveTo(24, 163);
      c.lineTo(336, 163);
      c.strokeStyle = LINE;
      c.lineWidth = 3;
      c.stroke();
      disc(c, lerp(24, 336, v), 163, 8, INK);
    };
  },
};

// ---- the card --------------------------------------------------------------

function Card({ sketch }: { sketch: Sketch }) {
  const m = useMachine();
  const cv = useRef<HTMLCanvasElement>(null);
  const [paint] = useState(() => sketch.make());
  const s = useRef({ v: new Spring(sketch.play[0][1], 420, 34), to: sketch.play[0][1], t: 0, idle: 0, clock: 0, auto: true, drag: false });

  useFrame((dt) => {
    const c = begin(cv.current);
    if (!c) return;
    const k = s.current;
    const still = m.reduced;
    if (!still) k.clock += dt;
    if (!k.auto && !k.drag && (k.idle += dt) > 4) {
      k.auto = true;
      k.t = 0;
    }
    const auto = k.auto && !still;
    let press = false;
    let show = 0;
    if (auto) {
      // The cursor gets a beat to arrive before the first move.
      k.t += dt;
      const t = k.t - 0.9;
      const { play } = sketch;
      const end = play[play.length - 1][0];
      const i = Math.max(0, play.findLastIndex(([at]) => t >= at));
      const [a, b] = [play[i], play[Math.min(i + 1, play.length - 1)]];
      k.to = t < 0 ? play[0][1] : lerp(a[1], b[1], smooth((t - a[0]) / (b[0] - a[0] || 1)));
      press = t > 0 && Math.abs(a[1] - b[1]) > 0.01;
      show = smooth(k.t / 0.4);
      if (t > end) k.t = 0.9;
    }
    const v = clamp(k.v.step(k.to, Math.min(dt, 0.033)));
    c.fillStyle = PAPER;
    c.fillRect(-1, -1, W + 2, H + 2);
    paint(c, v, still ? 0 : Math.min(dt, 0.05), k.clock);
    const g = sketch.grip(v);
    const away = auto ? 1 - smooth((k.t - 0.1) / 0.75) : 0;
    cursor(c, { x: g.x + away * 60, y: g.y + away * 70 }, press, show);
    cv.current!.setAttribute('aria-valuenow', String(Math.round(k.to * 100)));
  });

  const hold = (to: number) => {
    const k = s.current;
    k.auto = false;
    k.idle = 0;
    k.to = clamp(to);
  };
  return (
    <canvas
      ref={cv}
      className="sk"
      role="slider"
      aria-label={sketch.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        s.current.drag = true;
        hold(sketch.read(at(e)));
      }}
      onPointerMove={(e) => s.current.drag && hold(sketch.read(at(e)))}
      onPointerUp={() => (s.current.drag = false)}
      onPointerCancel={() => (s.current.drag = false)}
      onKeyDown={(e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        hold(s.current.to + d * 0.1);
      }}
    />
  );
}

const BOARD: { name: string; note: string; view: ReactNode }[] = [
  { name: 'Metro', note: 'For life. Every station is a note and the trains play them. Tap a station to close it.', view: <Metro /> },
  { name: 'Thermostat', note: 'For service. One dial, and the whole room answers.', view: <Thermostat /> },
  { name: 'Canvas', note: 'For acted. Pull the corner: the player redesigns itself and the code keeps up.', view: <DesignCanvas /> },
  { name: 'Test page', note: 'For saw. Wipe the old page away, then share out the traffic.', view: <Redesign /> },
  { name: 'The form', note: '48 questions fold into the only one that matters.', view: <Card sketch={form} /> },
];

export function Sketches() {
  const [m] = useState(() => new Machine());
  const reduced = useReducedMotion();
  useEffect(() => {
    m.reduced = !!reduced;
  }, [m, reduced]);
  useEffect(() => {
    let last = performance.now();
    let raf = requestAnimationFrame(function loop(t) {
      raf = requestAnimationFrame(loop);
      m.tick(Math.min(0.1, Math.max(0, t - last) / 1000), t / 1000);
      last = t;
    });
    return () => {
      cancelAnimationFrame(raf);
      m.dispose();
    };
  }, [m]);
  return (
    <LabShell>
      <MachineContext.Provider value={m}>
        <h1 className="lab-title">Widget sketches</h1>
        <div className="sk-grid">
          {BOARD.map((s) => (
            <article key={s.name}>
              <div className="sk-card">{s.view}</div>
              <h2>{s.name}</h2>
              <p className="lab-copy">{s.note}</p>
            </article>
          ))}
        </div>
      </MachineContext.Provider>
    </LabShell>
  );
}
