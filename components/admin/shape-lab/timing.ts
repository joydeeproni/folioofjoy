import { lerp, smooth } from './shapes';

// How things move: they ease in, ease out, and settle.

const EASE = {
  flat: (t: number) => t,
  soft: smooth,
  in: (t: number) => t * t,
  out: (t: number) => 1 - (1 - t) ** 2,
  /** Past the mark and back to it. */
  over: (t: number) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2,
};
type Key = [at: number, value: number, ease?: keyof typeof EASE];

/** A value at a moment. Each key says how it's arrived at. */
export function key(t: number, keys: Key[]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, value, ease = 'soft'] = keys[i];
    const [from, was] = keys[i - 1];
    if (t < at) return lerp(was, value, EASE[ease]((t - from) / (at - from)));
  }
  return keys[keys.length - 1][1];
}

/** A wobble that dies away. */
export const ring = (t: number, rate: number, fade: number) => (t <= 0 ? 0 : Math.sin(t * rate * Math.PI * 2) * Math.exp(-t * fade));

/* Followers: one thing leads, and what hangs off it gets there late, goes a bit past and settles. */

/** How quickly it can turn (times a second), and how soon it settles: 1 never goes past, less swings about more. */
export type Loose = { rate: number; give: number };

/** A follower that's moved along a step at a time, for a game. */
export type Follower = { x: number; v: number };
export function pull(s: Follower, to: number, { rate, give }: Loose, dt: number) {
  const w = rate * Math.PI * 2;
  for (let i = 0; i < 4; i++) {
    s.v += (w * w * (to - s.x) - 2 * give * w * s.v) * (dt / 4);
    s.x += s.v * (dt / 4);
  }
  return s.x;
}

/** The same follower for a loop, where there's nothing to remember: `lead` is asked what it was doing over the last while. */
export function follow(lead: (t: number) => number, t: number, { rate, give }: Loose) {
  const w = rate * Math.PI * 2;
  const d = w * Math.sqrt(1 - give * give);
  const STEPS = 48;
  const dt = 4.5 / (give * w) / STEPS;
  let [sum, all] = [0, 0];
  for (let i = 0; i < STEPS; i++) {
    const ago = (i + 0.5) * dt;
    const k = Math.exp(-give * w * ago) * Math.sin(d * ago);
    sum += k * lead(t - ago);
    all += k;
  }
  return sum / all;
}
