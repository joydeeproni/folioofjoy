'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { inScene, SITTING, STANDING } from '@/components/admin/shape-lab/bodies';
import { PALETTES } from '@/components/admin/shape-lab/palettes';
import { lately, SwingGame, type Opening } from '@/components/admin/shape-lab/swing-game';
import { advance, newRide, paceOf, ready, tap, widthOf, type Ride } from '@/lib/swing-game/ride';
import { swingSounds } from './swing-game/sounds';

export interface SwingSetHandle {
  readonly angle: number;
  kick: () => void;
  /** Calm again, for the next go. */
  rest: () => void;
  /** Time's up: the next time they're on their way up they let go, and fly out of the picture. Settles once they're gone. */
  launch: () => Promise<void>;
  /** Which way they left: 1 to the right, -1 to the left. */
  readonly way: number;
}
/** How long the small picture takes to become the whole page, in ms. */
export const OPENING = 760;

// Loose arms and legs: what hangs off something gets there late, and left and right never move as one.
// The frame and the rope are the real thing, and stay stiff.
const RUBBER = { follow: 1, apart: 1 };
const BODY = { ...inScene(STANDING), ...RUBBER };
const SEATED = { ...inScene(SITTING), ...RUBBER };
// The same picture as the one in the quote, so one can grow into the other.
const COLOURS = { ...PALETTES.lilac, frame: '#6a51bd', rope: PALETTES.lilac.frame };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const started = () => {
  const from = performance.now() - lately.at < 400 ? (lately.s as { a: number; v: number }) : null;
  return from ? { ...newRide(), a: from.a, v: from.v * 0.7 } : newRide();
};
const never = () => () => {};
export const EASE = 'cubic-bezier(.6, 0, .1, 1)';

// The two friends, filling whatever they're put in. They're drawn by the shape system;
// how they swing is worked out in lib/swing-game/ride.ts, and it's kicks that make it wilder.
export const SwingSet = forwardRef<SwingSetHandle, { className?: string; /** The small picture it grows out of. */ from?: () => SVGSVGElement | null }>(function SwingSet({ className, from }, ref) {
  const box = useRef<HTMLSpanElement>(null);
  const opening = useRef<Opening | null>(null);
  const ride = useRef<Ride>(null as unknown as Ride);
  ride.current ??= started();
  const launch = useRef<{ done: () => void; out: number; way: number } | null>(null);
  const sounds = useRef<ReturnType<typeof swingSounds> | null>(null);
  // Drawn in the browser only: the server's sums come out a hair different.
  const here = useSyncExternalStore(never, () => true, () => false);

  useEffect(() => () => {
    sounds.current?.close();
    sounds.current = null;
  }, []);
  useImperativeHandle(ref, () => ({
    get angle() { return ride.current.a; },
    kick() {
      const r = ride.current;
      tap(r);
      (sounds.current ??= swingSounds()).chirp(1 + Math.min(r.taps, 120) / 170 + r.heat * 0.25);
    },
    rest() {
      launch.current = null;
      ride.current = { ...newRide(), a: ride.current.a, v: ride.current.v / 3 };
    },
    launch() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
      return new Promise<void>((done) => { launch.current = { done, out: -1, way: 1 }; });
    },
    get way() { return launch.current?.way ?? 1; },
  }), []);

  const seen = useCallback<Opening>(() => opening.current?.() ?? null, []);
  const drive = useCallback((seconds: number) => {
    const r = ride.current;
    const { a, loops } = r;
    const go = launch.current;
    advance(r, seconds);
    if (go && go.out < 0 && ready(r, seconds)) {
      Object.assign(go, { out: 0, way: Math.sign(r.v) });
      sounds.current?.whee();
    } else if (go && go.out >= 0) {
      // What's left is an empty swing.
      r.v *= Math.exp(-seconds * 1.8);
      if (go.out < 0.8 && (go.out += seconds) >= 0.8) go.done();
    }
    const spin = r.v * paceOf(r.heat);
    if (r.loops > loops) sounds.current?.over(r.loops);
    // Swish, every time they come past the bottom. It starts early, so it's loudest just as they do.
    const soon = (at: number) => at + spin * 0.09;
    if (Math.abs(r.a) < 1.5 && Math.sign(soon(a)) !== Math.sign(soon(r.a))) sounds.current?.swish(spin);
    const wide = widthOf(r);
    return { a: r.a, v: r.v, wide, top: Math.max(0.5, Math.hypot(r.v, 2 * 1.745 * Math.sin(Math.min(wide, 2.6) / 2))), heat: r.heat, spin, taps: r.taps, off: !!go && go.out >= 0 };
  }, []);

  // It starts exactly over the small one, and the edge of it runs out to the edges of the page.
  useLayoutEffect(() => {
    const [el, svg, small] = [box.current, box.current?.querySelector('svg'), from?.()];
    const [big, was] = [svg?.getScreenCTM(), small?.getScreenCTM()];
    if (!el || !small || !big || !was || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = small.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const q = was.a / big.a;
    const t = { x: was.e - b.left + q * (b.left - big.e), y: was.f - b.top + q * (b.top - big.f) };
    el.style.transformOrigin = '0 0';
    const move = el.animate([{ transform: `translate(${t.x}px, ${t.y}px) scale(${q})` }, { transform: 'translate(0, 0) scale(1)' }], { duration: OPENING, easing: EASE, fill: 'backwards' });
    opening.current = () => {
      const at = move.effect?.getComputedTiming().progress;
      if (at == null || at >= 1) return null;
      const k = lerp(q, 1, at) * big.a;
      // Where the drawing's own 0, 0 is on the page right now.
      const o = { x: b.left + lerp(t.x, 0, at) + lerp(q, 1, at) * (big.e - b.left), y: b.top + lerp(t.y, 0, at) + lerp(q, 1, at) * (big.f - b.top) };
      const edge = { x: lerp(r.left, 0, at), y: lerp(r.top, 0, at), w: lerp(r.width, window.innerWidth, at), h: lerp(r.height, window.innerHeight, at) };
      return { at, x: (edge.x - o.x) / k, y: (edge.y - o.y) / k, w: edge.w / k, h: edge.h / k, r: ((r.height * 0.22) * (1 - at)) / k };
    };
    return () => {
      move.cancel();
      opening.current = null;
    };
  }, [from, here]);

  return (
    <span ref={box} className={className} aria-hidden="true">
      {here && <SwingGame opening={seen} palette={COLOURS} build={BODY} seated={SEATED} drive={drive} />}
    </span>
  );
});
