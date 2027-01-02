'use client';

import { useEffect, useId, useReducer, useRef } from 'react';
import { backOf, Figure, sizes, type Build, type Pose } from './figure';
import type { Pace } from './dials';
import type { Palette } from './palettes';
import { add, clamp, drawn, joint, lerp, shape, skin, smooth, sub, trim, turn, type P } from './shapes';
import { TUFT } from './scenes';
import { key, pull, type Follower } from './timing';

// Push a friend until they're high enough to kick the day over into night, and the
// night back into day. Press as they come back to you. In the quote there's a sun to
// kick; the big one has nothing in it but the two of them and the swing.

const PIVOT: P = { x: 600, y: 62 };
const ROPE = 330;
const GROUND = 540;
/** How quickly it swings. */
const PULL = 6.6;
const LEFT_ALONE = 5000;
/** From where Joy stands to the back they push, and how far they lean into it. */
const REACH = 146;
const LEAN = 0.34;
/** The small one: just the two of them and a sun, up close, so the edge cuts them off at the thigh. */
const ZOOM = 1.5;
const CHIP = { x: 248, y: 195, w: 752 / ZOOM, h: 364 / ZOOM, r: 80 / ZOOM };

/** The rider, `a` round from hanging straight down, with their legs tucked (-1) or kicked out (1). */
function rider(a: number, kick: number, build: Build, { far = kick, nod }: { /** The far leg, if it's doing its own thing. */ far?: number; /** Where the head is, if it's not just going along. */ nod?: number; } = {}): Pose {
  const z = sizes(build);
  const at = (x: number, y: number) => add(PIVOT, turn({ x, y }, -a));
  const hip: P = { x: -16, y: ROPE - z.leg / 2 };
  // Always back from the rope, so there's nothing in front of their face but air.
  const lean = 0.36 + 0.14 * kick;
  const neck = add(hip, { x: -Math.sin(lean), y: -Math.cos(lean) }, 122 + kick * 7);
  const thigh = 0;
  const leg = (off: number, out: number): [P, P] => {
    const shin = lerp(-0.32, 1.3, (out + 1) / 2);
    const knee = add(hip, { x: Math.cos(thigh), y: Math.sin(thigh) }, 98 + off);
    return [knee, add(knee, { x: Math.sin(shin - off * 0.008), y: Math.cos(shin - off * 0.008) }, 78)];
  };
  // Arms nearly straight out to the rope, at the height of their shoulders.
  const shoulder = add(neck, { x: Math.sin(lean), y: Math.cos(lean) }, z.arm * 0.6);
  const arm = (down: number) => {
    const { bend, end } = joint(shoulder, { x: 13, y: ROPE - 128 + down }, 42, 40, 1);
    return [bend, end] as [P, P];
  };
  const out = (l: [P, P]): [P, P] => [at(l[0].x, l[0].y), at(l[1].x, l[1].y)];
  return { hip: at(hip.x, hip.y), neck: at(neck.x, neck.y), arms: [out(arm(0)), out(arm(0))], legs: [out(leg(0, kick)), out(leg(build.apart * -5, far))], nod: nod ?? -a * 0.75 - lean * 0.4 };
}
const toe = (a: number, build: Build) => {
  const { legs } = rider(a, 1, build);
  return add(legs[0][1], turn({ x: 0.4, y: -1 }, -a + 0.3), build.thick * 0.6);
};

/** Swinging that's worked out somewhere else: where it is, how fast it's going, how wide it goes (half a turn is all the way round) and how fast it gets. `heat` is how wild it all is, `spin` how fast it looks, and `taps` the pushes so far. */
export type Drive = (dt: number) => { a: number; v: number; wide: number; top: number; heat: number; spin: number; taps: number; /** The one on it has let go. */ off?: boolean };
/** The small one growing into the big one: how far along it is, and the box it's seen through, in the drawing's own units. Nothing once it's done. */
export type Opening = () => { at: number; x: number; y: number; w: number; h: number; r: number } | null;
/** The last small one that moved, so the big one can carry on from it. */
export const lately: { s: unknown; at: number } = { s: null, at: -Infinity };
/** With a drive there's only the two of them and the frame. It's watched from further back the higher they go: x, y, width and height. */
const NEAR = [215, -25, 770, 620];
const WIDE = [-50, -415, 1210, 1010];
/** The swish: one crescent from the seat up to their elbows, in stripes, each on top of the last. How far in from the seat it reaches, and how long ago its tip was the rider. */
const SWISH = [{ deep: 126, ago: 0.25 }, { deep: 86, ago: 0.228 }, { deep: 45, ago: 0.205 }];
/** What's behind them, and all there is of it: a lawn, two trees and some grass. */
const LAWN = GROUND - 14;
const TREES = [{ x: 1150, k: 1 }, { x: -230, k: 0.66 }];
const TUFTS = [{ x: 150, y: 26, k: 0.62 }, { x: 905, y: 44, k: 0.74 }, { x: 1010, y: 8, k: 0.5 }, { x: -120, y: 40, k: 0.7 }];
const tree = (x: number, k: number, sway: number) => {
  const up = (dx: number, y: number): P => ({ x: x + dx * k + sway * (y / 300) * k, y: LAWN + 6 - y * k });
  return { trunk: drawn(skin([{ ...up(0, 0), r: 13 * k }, { ...up(0, 230), r: 9 * k }])), crown: drawn(skin([{ ...up(0, 210), r: 88 * k }, { ...up(0, 320), r: 66 * k }])) };
};
/** One stripe, from the middle of their back to where they were: its outside is the path of the seat, and it thins out to a point on it. */
const stripe = (a: number, long: number, deep: number, full: number) => {
  const at = (t: number, r: number) => add(PIVOT, turn({ x: 0, y: r }, -(a - 0.1 - long * t)));
  const steps = Array.from({ length: 33 }, (_, i) => i / 32);
  return drawn([...steps.map((t) => at(t, 336)), ...steps.reverse().map((t) => at(t, 336 - deep * (1 - t) ** lerp(0.6, 1.25, full)))]);
};

/** In the air, with everything out. */
function soar(o: { x: number; y: number; t: number; a: number; path: P[] }, build: Build) {
  const still = rider(0, 0.55 + 0.4 * Math.sin(o.t * 13), build, { far: 0.5 - 0.5 * Math.sin(o.t * 13), nod: 0.1 });
  const z = sizes(build);
  const shoulder = add(still.neck, { x: 0.2, y: 1 }, z.arm * 0.6);
  const open = smooth(clamp(o.t / 0.16));
  const reach = (to: P, arm: [P, P]): [P, P] => {
    const { bend, end } = joint(shoulder, add(shoulder, to), 46, 44, 1);
    return [{ x: lerp(arm[0].x, bend.x, open), y: lerp(arm[0].y, bend.y, open) }, { x: lerp(arm[1].x, end.x, open), y: lerp(arm[1].y, end.y, open) }];
  };
  const wave = Math.sin(o.t * 16) * 12;
  const from = still.hip;
  const at = (q: P) => add({ x: o.x, y: o.y }, turn(sub(q, from), -o.a));
  const limb = (l: [P, P]): [P, P] => [at(l[0]), at(l[1])];
  const arms = [reach({ x: 92, y: 4 + wave }, still.arms[0]), reach({ x: -92, y: -6 - wave }, still.arms[1])] as const;
  return { ...still, hip: at(still.hip), neck: at(still.neck), arms: [limb(arms[0]), limb(arms[1])] as [[P, P], [P, P]], legs: [limb(still.legs[0]), limb(still.legs[1])] as [[P, P], [P, P]], nod: -o.a * 0.8 };
}
/** What's left in the air behind them: one stripe of it, to the side of the way they went. */
const wake = (path: P[], side: number, wide: number) => {
  if (path.length < 3) return '';
  const edge = (k: number) => path.map((q, i) => {
    const [b, c] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
    const long = Math.hypot(c.x - b.x, c.y - b.y) || 1;
    const n = { x: -(c.y - b.y) / long, y: (c.x - b.x) / long };
    return add(q, n, (i / (path.length - 1)) ** 0.8 * (side + k * wide));
  });
  return drawn([...edge(-0.5), ...edge(0.5).reverse()]);
};

type Foot = { x: number; from: number; to: number; t: number };
const CROWD = Array.from({ length: 30 }, (_, i) => ({ x: (i % 15) * 88 - 16 + (i > 14 ? 44 : 0), row: i > 14 ? 1 : 0, r: 50 + ((i * 7) % 4) * 4 }));

export function SwingGame({ palette, build: given, seated, pace, strip = false, watch = false, drive, opening, rough, paused = false, pushes }: { palette: Palette; build: Build; /** The body of the one on the swing. */ seated: Build; pace?: Pace; strip?: boolean; /** It plays by itself and can't be pushed. */ watch?: boolean; /** Whoever gives this also takes the pushes. */ drive?: Drive; opening?: Opening; rough?: string; /** Just a picture of it. */ paused?: boolean; /** Shared between two of them, so a push on one is a push on both. */ pushes?: Set<() => void> }) {
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const box = useRef<SVGSVGElement>(null);
  const clip = useId();
  const reach = strip ? 0.44 : 0.86;
  /** Waiting to be looked at, it's about to start; otherwise it's a picture of the middle of it. */
  const posed = (paused && !watch) || !!drive;
  const press = () => (pushes ? pushes.forEach((go) => go()) : mine());
  const game = paused || watch || drive ? undefined : press;
  const first = () => ({
    a: posed ? 0.14 : strip ? -0.26 : -0.34,
    v: 0,
    kick: posed ? 0.1 : 0,
    flick: 0,
    /** How good the push that's waiting for the turn is. */
    due: 0,
    /** A push: how long ago it started, how far into it they are, and how far they've wound up for it. */
    since: 9,
    push: 0,
    coil: 0,
    /** Where they are in waving their arms about. */
    beat: 0,
    /** What's left of it to hand over, and how wide it's swinging. */
    boost: 0,
    wide: strip ? 0.26 : 0.34,
    px: strip ? 330 : 262,
    hands: [{ x: strip ? 454 : 386, y: GROUND - 276 }, { x: strip ? 448 : 380, y: GROUND - 292 }] as [P, P],
    feet: (strip ? [300, 364] : [210, 316]).map((x) => ({ x, from: x, to: x, t: 1 })) as [Foot, Foot],
    night: false,
    dark: 0,
    /** Kicked away, and the one dropping in for it. */
    gone: null as (P & { vx: number; vy: number; night: boolean }) | null,
    drop: 1,
    kicks: 0,
    cheer: 0,
    touched: -Infinity,
    /** What's loose, each following something else. */
    loose: { far: { x: 0, v: 0 }, nod: { x: 0, v: 0 }, down: { x: 0, v: 0 }, lean: { x: 0.1, v: 0 }, look: { x: 0, v: 0 } } as Record<'far' | 'nod' | 'down' | 'lean' | 'look', Follower>,
    shoulder: { x: strip ? 320 : 270, y: 290 } as P,
    speed: [{ x: 0, y: 0 }, { x: 0, y: 0 }] as [P, P],
    /** With a drive: how wild it is, how far back it's watched from, and where they've just been, counting every time round. */
    heat: 0,
    spin: 0,
    back: { x: 0, v: 0 } as Follower,
    path: [] as { t: number; a: number }[],
    /** Let go of it, and off: how far they've got, how fast, which way up, and the way they came. */
    fly: null as (P & { t: number; vx: number; vy: number; way: number; a: number; path: P[] }) | null,
    /** How far it's gone from the small one's sun to the big one's. */
    settled: 0,
    /** A moment ago. */
    was: { a: 0, kick: 0, far: 0 },
    t: 0,
  });
  const ref = useRef<ReturnType<typeof first> | null>(null);
  if (!ref.current) {
    ref.current = first();
    // Right where the small one was, mid-swing. What hangs loose starts afresh: the small one has nothing loose.
    if (drive && performance.now() - lately.at < 400) {
      const { loose, speed } = ref.current;
      Object.assign(ref.current, structuredClone(lately.s), { loose, speed, gone: null, night: false, drop: 1, cheer: 0 });
      loose.nod.x = -Math.sin(ref.current.a) * 0.75 - 0.06;
      loose.far.x = ref.current.kick;
    }
  }
  const s = ref.current;
  // Sleeves that end clear of the body: right at the edge of it, every move would tear them.
  const build: Build = { ...given, sleeve: given.sleeve * 1.5, t: s.t };
  const sat: Build = { ...seated, sleeve: seated.sleeve * 1.5, t: s.t };
  const z = sizes(build);
  const sun = strip ? { x: CHIP.x + CHIP.w - 44, y: CHIP.y + 20 } : add(toe(reach, sat), { x: 0.72, y: -0.5 }, 62);
  const size = strip ? 64 : 60;

  const mine = () => {
    s.touched = performance.now();
    aim();
  };
  /** The nearer to the turn, the better the push. */
  const aim = () => {
    const top = 2 * Math.sqrt(PULL) * Math.sin(reach / 2);
    if (s.a > 0.05 && Math.abs(s.v) + s.a > 0.3) return;
    s.due = clamp(1.15 - Math.abs(s.v) / top, 0.2, 1);
  };

  const step = (dt: number, now: number) => {
    s.t += dt;
    if (strip) Object.assign(lately, { s, at: performance.now() });
    const driven = drive?.(dt);
    const top = driven?.top ?? 2 * Math.sqrt(PULL) * Math.sin(reach / 2);
    if (driven) {
      const last = s.path[s.path.length - 1]?.a ?? driven.a;
      s.path.push({ t: s.t, a: last + Math.atan2(Math.sin(driven.a - last), Math.cos(driven.a - last)) });
      while (s.path.length > 2 && s.path[1].t < s.t - 0.3) s.path.shift();
      Object.assign(s, { a: driven.a, v: driven.v, heat: driven.heat, spin: driven.spin });
      pull(s.back, Math.max(smooth(clamp((1 - Math.cos(driven.wide)) / 1.7)), smooth(clamp((driven.wide - 0.7) / 0.6))), { rate: 0.75, give: 1 }, dt);
    }
    if (driven) s.settled = Math.min(1, s.settled + dt / 0.9);
    if (driven?.off && !s.fly) {
      // Off along the way they were going, and never a feeble one.
      const way = Math.sign(s.v) || 1;
      s.fly = { ...add(PIVOT, turn({ x: -16, y: ROPE - 90 }, -s.a)), t: 0, vx: Math.cos(s.a) * way * 1250, vy: -Math.abs(Math.sin(s.a)) * 1100 - 460, way, a: s.a, path: [] };
    } else if (!driven?.off) s.fly = null;
    if (s.fly) {
      const o = s.fly;
      o.t += dt;
      o.path.push({ x: o.x, y: o.y });
      if (o.path.length > 24) o.path.shift();
      o.vy += 700 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.a += o.way * 2.1 * dt;
    }
    // By itself it pushes well, every time.
    if (!driven && now - s.touched > LEFT_ALONE && !s.due && s.a < 0 && Math.abs(s.v) < 0.12 && s.cheer < 0.5) s.due = 1;
    if (s.due && s.v >= -0.02) {
      // Every good push is worth the same again in height.
      s.boost = PULL * (Math.cos(s.wide) - Math.cos(s.wide + s.due * (strip ? 0.09 : 0.17)));
      s.due = 0;
    }
    for (let i = 0; i < 4 && !driven; i++) {
      s.v += (-PULL * Math.sin(s.a) - 0.05 * s.v) * (dt / 4);
      if (s.boost > 0 && s.v >= -0.02) {
        const give = Math.min(s.boost, (dt / 4) * 1.6);
        s.boost -= give;
        s.v = Math.sqrt(s.v * s.v + 2 * give);
      }
      s.a += s.v * (dt / 4);
    }
    const still = (s.v * s.v) / 2 + PULL * (1 - Math.cos(s.a));
    const wide = (s.wide = driven?.wide ?? Math.acos(clamp(1 - still / PULL, -1, 1)));
    // Loose legs: they get there late, go a bit past, and settle.
    const over = wide > 3.1;
    const kicking = over ? 0.85 + 0.5 * Math.sin(s.a * 2) : clamp(s.v / top + s.a / (driven ? Math.max(wide, 0.3) : reach), -1, 1) * clamp(wide / 0.3) * (1 + s.heat * 0.35);
    s.flick += ((kicking - s.kick) * 130 - s.flick * lerp(9, 7, clamp(s.heat))) * dt;
    s.kick += s.flick * dt;
    if (!driven && s.a > reach && s.drop > 0.95) {
      // Got it.
      s.gone = { ...sun, vx: 620, vy: -520, night: s.night };
      s.night = !s.night;
      s.drop = 0;
      s.kicks += 1;
      s.cheer = 1;
      s.v = -0.1;
      s.a = reach;
      s.v *= 0.5;
    }
    if (!driven && wide > reach + 0.06) s.v *= 0.985;
    if (s.cheer) {
      s.cheer = Math.max(0, s.cheer - dt / 3.4);
      s.v *= 1 - dt * 0.35;
    }
    s.drop = Math.min(1, s.drop + dt / 0.9);
    s.dark += ((s.night ? 1 : 0) - s.dark) * (1 - Math.exp(-dt * 5));
    if (s.gone) {
      s.gone.x += s.gone.vx * dt;
      s.gone.y += s.gone.vy * dt;
      s.gone.vy += 900 * dt;
      if (s.gone.y > 900 || s.gone.x > 1400) s.gone = null;
    }

    // Joy stands an arm's length behind as far back as they come, and never lets the rider run into them.
    const pose = rider(s.a, s.kick, sat);
    const back = backOf(pose, sat, 0.62);
    const end = backOf(rider(-Math.min(wide, Math.PI / 2), -1, sat), sat, 0.62);
    // Too high to push, Joy steps back out of the way of the whole circle, as the picture gets wider.
    const clear = drive ? clamp(s.back.x) : 0;
    const want = lerp(drive ? Math.max(70, end.x - REACH) : end.x - REACH, 44, clear);
    const stepped = (want - s.px) * (1 - Math.exp(-dt * (drive ? 11 : 5)));
    s.px += stepped;
    // Their shoulders go along, until they're next drawn.
    s.shoulder = { x: s.shoulder.x + stepped, y: s.shoulder.y };
    // A push is weight back and hands up as they come, then all of it into their back just as they turn, and let go.
    const pulls = (drive ? 3.05 * (s.spin / (s.v || 1)) : PULL) * Math.sin(-s.a);
    const turning = s.a < -0.05 && s.v < 0 && s.v + pulls * 0.09 >= 0;
    if (turning && !s.fly && s.since > 0.6 && clear < 0.5 && (drive || s.due || now - s.touched > LEFT_ALONE)) s.since = 0;
    s.since += dt;
    s.push = key(s.since, [[0, 0], [0.13, 1, 'out'], [0.36, 1], [0.95, 0]]) * (1 - clear);
    const coming = s.v < 0 && s.since > 0.5 && !s.fly ? smooth(clamp((0.12 - s.a) / (Math.min(wide, 0.8) + 0.02))) * (1 - clear) : 0;
    s.coil += (coming - s.coil) * (1 - Math.exp(-dt * (s.since < 0.3 ? 30 : 9)));
    s.beat += dt * (9 + s.heat * 8);
    // Coming over their head, they get down. They see it coming, so they're early, and stay down till it's gone.
    const near = s.a + s.spin * 0.16;
    const duck = drive && !s.fly ? smooth(clamp((wide - 1) / 0.45)) * smooth(clamp((Math.max(s.a, near) + 2.7) / 0.5)) * smooth(clamp((-0.1 - Math.min(s.a, near)) / 0.4)) : 0;
    const party = Math.max(duck, smooth(clamp((s.heat - 0.55) / 0.2)), strip ? 0 : smooth(clamp((s.cheer - 0.15) / 0.3)), s.fly ? smooth(clamp(s.fly.t / 0.25)) : 0);
    s.hands.forEach((h, i) => {
      // Both arms as one from the side, so no sliver of the far sleeve shows; they only part to wave.
      // By the shoulder: hanging loose in front, folded up by their face, or straight out.
      const from = s.shoulder;
      const aim = Math.atan2(clamp(back.y, GROUND - 300, GROUND - 236) - from.y, 110);
      const angle = lerp(lerp(0.1, -0.42, s.coil), aim, s.push);
      const long = lerp(lerp(116, 84, s.coil), 126, s.push);
      const ready = { x: from.x + Math.cos(angle) * long, y: from.y + Math.sin(angle) * long };
      // Flat on their back, and never through it.
      if (s.a < 0.2 && clear < 0.5) ready.x = Math.min(ready.x, back.x + z.arm * 0.1);
      const up = { x: s.px + (i ? 92 : -56), y: GROUND - 392 + duck * 28 - Math.sin(s.beat + i * 2) * (6 + s.heat * 16) };
      const to = { x: lerp(ready.x, up.x, party), y: lerp(ready.y, up.y, party) };
      if (given.follow) {
        // Loose while they're only waving; in a push they go where they're sent.
        const busy = Math.max(s.push, s.coil);
        const grip = { rate: lerp((2 - i * 0.3 * clamp(party * 3)) / given.follow, 8, busy), give: lerp(0.5, 1, busy) };
        const [x, y] = [{ x: h.x, v: s.speed[i].x }, { x: h.y, v: s.speed[i].y }];
        h.x = pull(x, to.x, grip, dt);
        h.y = pull(y, to.y, grip, dt);
        s.speed[i] = { x: x.v, y: y.v };
        return;
      }
      const k = 1 - Math.exp(-dt * 34);
      h.x += (to.x - h.x) * k;
      h.y += (to.y - h.y) * k;
    });
    // The hips lead, the chest comes after them and the head last.
    const { far: other, nod, down, lean: chest, look } = s.loose;
    const late = Math.max(0.01, given.follow);
    pull(other, s.kick, { rate: 1.3, give: 0.45 }, dt);
    if (given.follow) {
      pull(nod, -(drive ? Math.sin(s.a) : s.a) * 0.75 - (0.16 + 0.24 * s.kick) * 0.4, { rate: 1 / late, give: 0.32 }, dt);
      pull(down, s.coil * 10 + s.push * 14 + duck * 34, { rate: 3.4 / late, give: 0.6 }, dt);
      pull(chest, 0.08 + duck * 0.16 + LEAN * s.push - 0.16 * s.coil, { rate: lerp(2.4 / late, 7, s.push), give: lerp(0.45, 0.9, s.push) }, dt);
      pull(look, chest.x * 0.3, { rate: 1.5 / late, give: 0.3 }, dt);
    }
    const ago = 1 - Math.exp(-dt * 26);
    // Over the top it's the same place half a turn either way.
    if (Math.abs(s.a - s.was.a) > Math.PI) s.was.a += Math.sign(s.a) * Math.PI * 2;
    s.was = { a: lerp(s.was.a, s.a, ago), kick: lerp(s.was.kick, s.kick, ago), far: lerp(s.was.far, other.x, ago) };
    // One foot at a time, and only when it's been left behind.
    s.feet.forEach((foot, i) => {
      const other = s.feet[1 - i];
      const spot = s.px + (i ? 54 : -52) * (strip ? 0.6 : 1);
      if (foot.t >= 1 && other.t >= 0.6 && Math.abs(spot - foot.x) > 30) Object.assign(foot, { from: foot.x, to: spot + (spot - foot.x) * 0.25, t: 0 });
      if (foot.t < 1) {
        foot.t = Math.min(1, foot.t + dt / 0.2);
        foot.x = lerp(foot.from, foot.to, smooth(foot.t));
      }
    });
  };
  const latest = useRef({ step, pace });
  latest.current = { step, pace };
  const go = useRef(mine);
  go.current = mine;
  useEffect(() => {
    const push = () => go.current();
    pushes?.add(push);
    return () => void pushes?.delete(push);
  }, [pushes]);
  useEffect(() => {
    if (paused) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = 0;
    let drawn = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const { step: go, pace: { speed, fps } = { speed: 1, fps: 60 } } = latest.current;
      // Small steps, however fast it's going.
      const dt = Math.min(0.04, (now - (last || now)) / 1000) * speed;
      for (let left = dt; left > 0; left -= 0.04) go(Math.min(0.04, left), now);
      last = now;
      const shown = Math.floor((now / 1000) * fps);
      if (fps >= 60 || shown !== drawn) draw();
      drawn = shown;
    };
    // Standing still, they're standing where they'd be: Joy right behind the swing, arms out, and it on its way up.
    if (still && drive) {
      for (let i = 0; i < 600 && !(i > 150 && s.a > 0.05 && s.v > 0 && s.since > 1.2); i++) latest.current.step(1 / 60, 0);
      draw();
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
    });
    seen.observe(box.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [paused, drive]);

  const loose = given.follow > 0;
  const them = rider(s.a, s.kick, sat, { far: given.apart ? s.loose.far.x - 0.45 : s.kick, nod: loose ? s.loose.nod.x : undefined });
  const before = rider(s.was.a, s.was.kick, sat, { far: given.apart ? s.was.far - 0.45 : s.was.kick });
  const trail = them.legs.map((l, i) => sub(before.legs[i][1], l[1])) as [P, P];
  const crouch = loose ? s.loose.down.x + Math.sin(s.t * 2.4) * 2 : s.coil * 10 + s.push * 14;
  const hip: P = { x: s.px + s.push * 26 - s.coil * 14, y: GROUND - z.leg * 0.66 - 132 + crouch };
  const lean = loose ? s.loose.lean.x : 0.08 + LEAN * s.push - 0.16 * s.coil;
  const neck = add(hip, { x: Math.sin(lean), y: -Math.cos(lean) }, 122 + s.push * 8 - s.coil * 4);
  const shoulder = add(neck, { x: -Math.sin(lean), y: Math.cos(lean) }, z.arm * 0.6);
  s.shoulder = shoulder;
  const armOf = (i: 0 | 1): [P, P] => {
    const { bend, end } = joint(shoulder, s.hands[i], 62, 60, 1);
    return [bend, end];
  };
  const legOf = (i: 0 | 1): [P, P] => {
    const foot = s.feet[i];
    const ankle = { x: foot.x, y: GROUND - z.foot - Math.sin(foot.t * Math.PI) * 20 };
    const { bend, end } = joint(add(hip, { x: i ? 14 : -14, y: 0 }), ankle, 72, 70, -1);
    return [bend, end];
  };
  const joy: Pose = { hip, neck, arms: [armOf(0), armOf(1)], legs: [legOf(0), legOf(1)], nod: (loose ? s.loose.look.x + (s.loose.look.x - lean * 0.3) * 1.5 : lean * 0.3) - clamp((300 - them.neck.y) / 300) * 0.3 };

  const { day, night, leaf = '#3aa564', trunk: bark = palette.joy.skin, swish = ['#ff94b2', '#f1eafc', '#5ba7e6'] } = palette;
  const tone = (k: keyof typeof day) => `color-mix(in srgb, ${night[k]} ${(s.dark * 100).toFixed(0)}%, ${day[k]})`;
  const falling = 1 - s.drop;
  const frame = NEAR.map((v, i) => lerp(v, WIDE[i], s.back.x));
  const away = drive ? smooth(s.settled) : 0;
  const low = { x: CHIP.x + CHIP.w - 44, y: CHIP.y + 20 };
  const big = drive ? 64 * Math.sqrt(frame[2] / NEAR[2]) : size;
  const orb = drive ? { x: lerp(low.x, frame[0] + frame[2] * 0.86, away), y: lerp(low.y, frame[1] + frame[3] * 0.13, away) } : { x: sun.x, y: sun.y - 360 * falling * falling };
  const rope = add(PIVOT, turn({ x: 14, y: ROPE }, -s.a));
  const crowd = smooth(clamp(s.cheer * 3)) * smooth(clamp((1 - s.cheer) * 8));
  const orbs = (
    <>
      {s.gone && <circle cx={s.gone.x} cy={s.gone.y} r={size} fill={(s.gone.night ? night : day).orb} />}
      <circle cx={orb.x} cy={orb.y} r={big} fill={drive ? tone('orb') : s.night ? night.orb : day.orb} />
    </>
  );
  // The rope and the seat are one thing, in a colour that shows on all of the rider.
  const wood = palette.rope ?? [palette.frame, palette.joy.top, palette.friend.skin].find((c) => ![palette.friend.top, palette.friend.legs, palette.friend.hands].includes(c)) ?? palette.frame;
  const line = <path d={`M${PIVOT.x} ${PIVOT.y}L${rope.x.toFixed(1)} ${rope.y.toFixed(1)}`} stroke={wood} strokeWidth={8} />;
  const seenIn = drive && opening?.();
  /** The small one has no frame, so this one's comes in as it opens. */
  const there = seenIn ? smooth(clamp(seenIn.at * 2.2)) : undefined;
  // In front of them, with only the fist closed over it.
  const swing = (
    <>
      {strip || seenIn ? <g clipPath={`url(#${clip}-top)`}>{line}</g> : line}
      <path d={shape([add(PIVOT, turn({ x: -52, y: ROPE - 6 }, -s.a)), add(PIVOT, turn({ x: 62, y: ROPE - 6 }, -s.a)), add(PIVOT, turn({ x: 62, y: ROPE + 12 }, -s.a)), add(PIVOT, turn({ x: -52, y: ROPE + 12 }, -s.a))])} fill={wood} />
    </>
  );
  const riding = s.fly ? swing : <Figure pose={them} look={palette.friend} build={sat} hold={swing} trail={trail} mood={s.heat > 0.45 ? 3.35 + Math.sin(s.t * 5) * 0.3 : undefined} />;
  const push = <Figure pose={joy} look={palette.joy} build={build} part="arm" />;
  // Two of these hold the swing up, one either side of it: they swing between them.
  // Their legs and the beam all turn on the same round top, so it's one joint.
  const TOP = { x: 600, y: 58, r: 15 };
  const FAR = { x: 38, y: -24 };
  const trestle = (by: P, fill: string) => {
    const foot = { x: 0, y: GROUND + 30 + by.y };
    return <path d={drawn(...[410, 790].map((x) => trim(skin([{ ...add(TOP, by), r: TOP.r }, { x: x + by.x, y: foot.y, r: TOP.r }]), foot, { x: 0, y: 1 })))} fill={fill} />;
  };
  const posts = [410, 790].map((x) => `M${x} ${GROUND + 60}L${TOP.x} ${TOP.y}`).join('');
  const view = frame.map((v) => v.toFixed(1)).join(' ');
  const flying = s.fly && soar(s.fly, sat);
  /** How far round they've come since then. */
  const since = (ago: number) => {
    const i = Math.max(1, s.path.findIndex((p) => p.t >= s.t - ago));
    const [p, q] = [s.path[i - 1], s.path[i]];
    return q ? s.path[s.path.length - 1].a - lerp(p.a, q.a, clamp((s.t - ago - p.t) / (q.t - p.t || 1))) : 0;
  };
  return (
    <svg
      ref={box}
      className="sl-game"
      data-strip={strip || undefined}
      preserveAspectRatio={drive && 'xMidYMax meet'}
      viewBox={drive ? view : strip ? `${CHIP.x} ${CHIP.y} ${CHIP.w} ${CHIP.h}` : '0 0 1200 675'}
      role={watch ? 'img' : game && 'button'}
      tabIndex={game && 0}
      aria-hidden={posed || undefined}
      aria-label={watch ? 'Two friends, one pushing the other on a swing' : game && `Push the swing. ${s.kicks} ${s.kicks === 1 ? 'kick' : 'kicks'} so far`}
      onPointerDown={game}
      onKeyDown={game && ((e) => {
        if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        press();
      })}
    >
      {strip ? (
        <>
          <clipPath id={clip}>
            <rect x={CHIP.x} y={CHIP.y} width={CHIP.w} height={CHIP.h} rx={CHIP.r} />
          </clipPath>
          <clipPath id={`${clip}-top`}>
            <rect x={CHIP.x - 200} y={CHIP.y} width={CHIP.w + 400} height={CHIP.h * 2} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <rect x={CHIP.x} y={CHIP.y} width={CHIP.w} height={CHIP.h} fill={tone('sky')} />
            <g filter={rough}>
              {orbs}
              <Figure pose={joy} look={palette.joy} build={build} part="body" />
            </g>
          </g>
          {/* Never cut: they swing out over every edge. */}
          <g filter={rough}>{riding}</g>
          <g clipPath={`url(#${clip})`}>
            <g filter={rough}>{push}</g>
          </g>
        </>
      ) : drive ? (
        <>
          <clipPath id={clip}>
            <rect x={-900} y={-900} width={3000} height={900 + GROUND + 30} />
          </clipPath>
          {seenIn && (
            <>
              <clipPath id={`${clip}-box`}>
                <rect x={seenIn.x} y={seenIn.y} width={seenIn.w} height={seenIn.h} rx={seenIn.r} />
              </clipPath>
              <clipPath id={`${clip}-top`}>
                <rect x={-4000} y={seenIn.y} width={9000} height={6000} />
              </clipPath>
            </>
          )}
          <g clipPath={seenIn ? `url(#${clip}-box)` : undefined}>
            <rect x={-4000} y={-4000} width={9000} height={8000} fill={tone('sky')} />
            {orbs}
            <rect x={-4000} y={LAWN} width={9000} height={4000} fill={tone('deep')} />
            {TREES.map(({ x, k }) => {
              const { trunk, crown } = tree(x, k, Math.sin(s.t * 1.1 + x) * 7);
              return (
                <g key={x}>
                  <path d={trunk} fill={bark} />
                  <path d={crown} fill={leaf} />
                </g>
              );
            })}
            {TUFTS.map(({ x, y, k }) => <path key={x} d={TUFT} fill={leaf} transform={`translate(${x} ${LAWN + y}) scale(${k}) skewX(${(Math.sin(s.t * 1.5 + x) * 5).toFixed(1)})`} />)}
            <g clipPath={`url(#${clip})`} opacity={there} fill="none" strokeWidth={TOP.r * 2} strokeLinecap="round" strokeLinejoin="round">
              <path d={posts} transform={`translate(${FAR.x} ${FAR.y})`} stroke={palette.back ?? `color-mix(in srgb, ${palette.frame} 62%, ${tone('deep')})`} />
              <path d={`M${TOP.x} ${TOP.y}l${FAR.x} ${FAR.y}`} stroke={palette.frame} />
            </g>
            {!s.fly && SWISH.map(({ deep, ago }, i) => {
              const long = clamp(since(ago), -2.7, 2.7);
              const full = smooth(clamp((Math.abs(long) - ago * 1.5) / 0.6));
              return full > 0.02 && <path key={deep} d={stripe(s.a, long * full, deep * full, full)} fill={swish[i]} />;
            })}
            <Figure pose={joy} look={palette.joy} build={build} part="body" />
          </g>
          {riding}
          <g clipPath={seenIn ? `url(#${clip}-box)` : undefined}>
            {push}
            <path d={posts} opacity={there} clipPath={`url(#${clip})`} fill="none" stroke={palette.frame} strokeWidth={TOP.r * 2} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {s.fly && flying && (
            <>
              {swish.map((fill, i) => <path key={fill} d={wake(s.fly!.path, (i - 1) * 42, 42)} fill={fill} />)}
              <Figure pose={flying} look={palette.friend} build={sat} mood={3.5} />
            </>
          )}
        </>
      ) : (
        <>
          <rect width={1200} height={675} fill={tone('sky')} />
          <g filter={rough}>
            {trestle(FAR, `color-mix(in srgb, ${palette.frame} 38%, ${tone('deep')})`)}
            {/* The beam, and the rope round it. */}
            <path d={drawn(skin([TOP, { ...add(TOP, FAR), r: TOP.r }]))} fill={palette.frame} />
            <Figure pose={joy} look={palette.joy} build={build} part="body" />
            {riding}
            {push}
            {trestle({ x: 0, y: 0 }, palette.frame)}
            {crowd > 0.01 && CROWD.map(({ x, row, r }, i) => <circle key={i} cx={x} cy={lerp(760, 634 + row * 50, crowd) - Math.abs(Math.sin(s.t * 6 + i * 1.7)) * 14 * crowd} r={r} fill={tone('deep')} />)}
          </g>
        </>
      )}
    </svg>
  );
}
