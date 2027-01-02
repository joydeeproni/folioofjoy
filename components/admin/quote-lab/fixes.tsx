'use client';

import { createContext, useContext, useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { useFrame, useMachine } from './machine';

// Canvas scenes for the quote's words. Each stands alone, plays itself until
// somebody takes over, and starts again when it's left.

export const Celebrate = createContext<() => void>(() => {});

// Every scene is drawn in the same units, whatever size the card is.
export const W = 360;
export const H = 180;
export const ORANGE = '#FF5A1F';
export const CLEAR = { bg: '#FBFAF7', ink: '#1F1F1F', soft: '#9A978F' };

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
export const follow = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);
export class Spring {
  v = 0;
  constructor(public x: number, private k = 220, private c = 16) {}
  step(to: number, dt: number) {
    // Two half steps keep stiff springs steady on a slow frame.
    for (let i = 0; i < 2; i++) {
      this.v += (this.k * (to - this.x) - this.c * this.v) * (dt / 2);
      this.x += this.v * (dt / 2);
    }
    return this.x;
  }
}
export const at = (e: PointerEvent<Element>) => {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
};

export type Ctx = CanvasRenderingContext2D;
/** Sizes the canvas to its card and hands back a context in scene units. */
export function begin(cv: HTMLCanvasElement | null): Ctx | null {
  if (!cv || !cv.clientWidth) return null;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.round(cv.clientWidth * dpr);
  const h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const c = cv.getContext('2d')!;
  c.setTransform(w / W, 0, 0, h / H, 0, 0);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  return c;
}
export const text = (c: Ctx, s: string, x: number, y: number, size: number, weight = 500, family = 'Text', align: CanvasTextAlign = 'left') => {
  c.font = `${weight} ${size}px 'Type of Joy ${family}', sans-serif`;
  c.textAlign = align;
  c.letterSpacing = size < 20 ? '0.25px' : '-0.6px';
  c.fillText(s, x, y);
};

const COLS = 12;
const BASE = 152;
const BAR = 18;
const barX = (i: number) => 24 + i * 26.7;

// ---- joy: the bars become hills, the thread becomes the track --------------

export function JoyRide() {
  const m = useMachine();
  const celebrate = useContext(Celebrate);
  const cv = useRef<HTMLCanvasElement>(null);
  const s = useRef({
    bars: Array.from({ length: COLS + 2 }, () => new Spring(0, 150, 11)),
    heat: Array.from({ length: COLS + 2 }, () => 0),
    x: -20,
    y: 0,
    vy: 0,
    air: false,
    squash: new Spring(0, 380, 14),
    hover: -99,
    t: 0,
  });
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    celebrate();
  }, [celebrate]);

  useFrame((dt) => {
    const c = begin(cv.current);
    if (!c) return;
    const k = s.current;
    const d = Math.min(dt, 0.033);
    if (!m.reduced) k.t += d;
    // One bar past each edge, so the track runs clean off the card.
    const X = (i: number) => barX(i - 1) + BAR / 2;
    const hs = k.bars.map((b, i) => {
      const near = Math.exp(-(((X(i) - k.hover) / 40) ** 2));
      const load = k.air ? 0 : Math.exp(-(((X(i) - k.x) / 17) ** 2));
      const wave = 46 + 17 * Math.sin(i * 0.95 - k.t * 1.5) + 9 * Math.sin(i * 0.5 + k.t * 0.9);
      return Math.max(4, b.step(wave + near * 52 - load * 9, d));
    });
    const ground = (x: number) => {
      const f = clamp((x - X(0)) / 26.7, 0, COLS + 0.999);
      const i = Math.floor(f);
      const h = (j: number) => hs[Math.min(COLS + 1, Math.max(0, j))];
      const [a, b, e, g] = [h(i - 1), h(i), h(i + 1), h(i + 2)];
      const u = f - i;
      const y = 0.5 * (2 * b + (e - a) * u + (2 * a - 5 * b + 4 * e - g) * u * u + (3 * b - a - 3 * e + g) * u ** 3);
      return BASE - y - 11;
    };
    const slope = (ground(k.x + 3) - ground(k.x - 3)) / 6;
    // With motion turned down the ball sits on a crest rather than waiting offstage.
    if (m.reduced) k.x = 221;
    else k.x += (68 + clamp(slope, -0.8, 1.3) * 46) * d;
    if (k.x > W + 24) {
      k.x = -24;
      k.air = false;
    }
    const floor = ground(k.x) - 9.5;
    if (k.air) {
      k.vy += 620 * d;
      k.y += k.vy * d;
      if (k.y >= floor) {
        k.air = false;
        k.squash.v = Math.min(12, k.vy / 26);
        // Landing sends a ripple out through the hills.
        k.bars.forEach((b, i) => (b.v -= Math.exp(-(((X(i) - k.x) / 46) ** 2)) * k.vy * 0.7));
      }
    }
    if (!k.air) k.y = floor;
    const sq = clamp(k.squash.step(0, d), -0.4, 0.4);

    c.fillStyle = CLEAR.bg;
    c.fillRect(-1, -1, W + 2, H + 2);
    hs.forEach((h, i) => {
      const over = !k.air && Math.abs(X(i) - k.x) < 13 ? 1 : 0;
      k.heat[i] = Math.max(over, k.heat[i] * Math.exp(-d * 2.4));
      c.beginPath();
      c.roundRect(X(i) - BAR / 2, BASE - h, BAR, h, 4);
      c.fillStyle = CLEAR.ink;
      c.fill();
      c.globalAlpha = k.heat[i];
      c.fillStyle = ORANGE;
      c.fill();
      c.globalAlpha = 1;
    });
    c.beginPath();
    for (let x = -6; x <= W + 6; x += 3) c.lineTo(x, ground(x));
    c.strokeStyle = CLEAR.ink;
    c.lineWidth = 4;
    c.stroke();
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.air ? 0 : Math.atan(slope));
    c.beginPath();
    c.ellipse(0, sq * 8, 8.5 * (1 + sq), 8.5 * (1 - sq), 0, 0, TAU);
    c.fillStyle = ORANGE;
    c.fill();
    c.restore();
  });

  const jump = () => {
    const k = s.current;
    if (k.air) return;
    k.air = true;
    k.vy = -250;
    celebrate();
  };
  return (
    <canvas
      ref={cv}
      className="qs-tap"
      role="button"
      tabIndex={0}
      aria-label="Make it jump"
      onPointerMove={(e) => (s.current.hover = at(e).x)}
      onPointerLeave={() => (s.current.hover = -99)}
      onPointerDown={jump}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        jump();
      }}
    />
  );
}

/** Sends a hop through every word, starting from the one that caused it. */
export function hopWords(root: RefObject<HTMLElement | null>) {
  const words = [...(root.current?.querySelectorAll<HTMLElement>('.q-word') ?? [])];
  const from = words.findIndex((w) => w.querySelector('[data-k="joy"]'));
  words.forEach((w, i) => {
    if (w.querySelector('[data-open]')) return;
    w.animate([{ transform: 'none' }, { transform: 'translateY(-0.13em)', offset: 0.35 }, { transform: 'translateY(0.02em)', offset: 0.75 }, { transform: 'none' }], {
      duration: 520,
      delay: Math.abs(i - from) * 38,
      easing: 'cubic-bezier(.3,0,.3,1)',
    });
  });
}
