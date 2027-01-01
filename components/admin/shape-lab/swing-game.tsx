'use client';

import { useEffect, useId, useReducer, useRef } from 'react';
import { backOf, Figure, sizes, type Build, type Pose } from './figure';
import type { Pace } from './dials';
import type { Palette } from './palettes';
import { add, clamp, drawn, joint, lerp, shape, skin, smooth, sub, trim, turn, type P } from './shapes';
import { pull, type Follower } from './timing';

// Push a friend until they're high enough to kick the day over into night, and the
// night back into day. Press as they come back to you. In the quote there's a sun to
// kick; the big one has nothing in it but the two of them and the swing.

const PIVOT: P = { x: 600, y: 62 };
const ROPE = 330;
const GROUND = 540;
/** How quickly it swings. */
const PULL = 6.6;
const LEFT_ALONE = 5000;
/** The small one: just the two of them and a sun, up close, so the edge cuts them off at the thigh. */
const ZOOM = 1.5;
const CHIP = { x: 262, y: 195, w: 752 / ZOOM, h: 364 / ZOOM, r: 80 / ZOOM };

/** The rider, `a` round from hanging straight down, with their legs tucked (-1) or kicked out (1). */
function rider(a: number, kick: number, build: Build, { far = kick, nod }: { /** The far leg, if it's doing its own thing. */ far?: number; /** Where the head is, if it's not just going along. */ nod?: number } = {}): Pose {
  const z = sizes(build);
  const at = (x: number, y: number) => add(PIVOT, turn({ x, y }, -a));
  const hip: P = { x: -16, y: ROPE - z.leg / 2 };
  const lean = 0.16 + 0.24 * kick;
  const neck = add(hip, { x: -Math.sin(lean), y: -Math.cos(lean) }, 122 + kick * 7);
  const thigh = 0;
  const leg = (off: number, out: number): [P, P] => {
    const shin = lerp(-0.32, 1.3, (out + 1) / 2);
    const knee = add(hip, { x: Math.cos(thigh), y: Math.sin(thigh) }, 98 + off);
    return [knee, add(knee, { x: Math.sin(shin - off * 0.008), y: Math.cos(shin - off * 0.008) }, 78)];
  };
  // Arms out to the rope and a little up it, so they're hanging on rather than hugging it.
  const shoulder = add(neck, { x: Math.sin(lean), y: Math.cos(lean) }, z.arm * 0.6);
  const arm = (down: number) => {
    const { bend, end } = joint(shoulder, { x: 11, y: ROPE - 158 + down }, 45, 43, 1);
    return [bend, end] as [P, P];
  };
  const out = (l: [P, P]): [P, P] => [at(l[0].x, l[0].y), at(l[1].x, l[1].y)];
  return { hip: at(hip.x, hip.y), neck: at(neck.x, neck.y), arms: [out(arm(0)), out(arm(build.apart * 20))], legs: [out(leg(0, kick)), out(leg(build.apart * -5, far))], nod: nod ?? -a * 0.75 - lean * 0.4 };
}
const toe = (a: number, build: Build) => {
  const { legs } = rider(a, 1, build);
  return add(legs[0][1], turn({ x: 0.4, y: -1 }, -a + 0.3), build.thick * 0.6);
};

type Foot = { x: number; from: number; to: number; t: number };
const CROWD = Array.from({ length: 30 }, (_, i) => ({ x: (i % 15) * 88 - 16 + (i > 14 ? 44 : 0), row: i > 14 ? 1 : 0, r: 50 + ((i * 7) % 4) * 4 }));

export function SwingGame({ palette, build: given, seated, pace, strip = false, watch = false, rough, paused = false, pushes }: { palette: Palette; build: Build; /** The body of the one on the swing. */ seated: Build; pace?: Pace; strip?: boolean; /** It plays by itself and can't be pushed. */ watch?: boolean; rough?: string; /** Just a picture of it. */ paused?: boolean; /** Shared between two of them, so a push on one is a push on both. */ pushes?: Set<() => void> }) {
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const box = useRef<SVGSVGElement>(null);
  const clip = useId();
  const reach = strip ? 0.44 : 0.86;
  /** Waiting to be looked at, it's about to start; otherwise it's a picture of the middle of it. */
  const posed = paused && !watch;
  const press = () => (pushes ? pushes.forEach((go) => go()) : mine());
  const game = paused || watch ? undefined : press;
  const s = useRef({
    a: posed ? 0.14 : strip ? -0.26 : -0.34,
    v: 0,
    kick: posed ? 0.1 : 0,
    flick: 0,
    /** How good the push that's waiting for the turn is. */
    due: 0,
    shove: 0,
    /** What's left of it to hand over, and how wide it's swinging. */
    boost: 0,
    wide: strip ? 0.26 : 0.34,
    px: strip ? 330 : 262,
    hands: [{ x: strip ? 414 : 346, y: GROUND - 222 }, { x: strip ? 428 : 360, y: GROUND - 256 }] as [P, P],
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
    speed: [{ x: 0, y: 0 }, { x: 0, y: 0 }] as [P, P],
    /** A moment ago. */
    was: { a: 0, kick: 0, far: 0 },
    t: 0,
  }).current;
  const build: Build = { ...given, t: s.t };
  const sat: Build = { ...seated, t: s.t };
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
    const top = 2 * Math.sqrt(PULL) * Math.sin(reach / 2);
    // By itself it pushes well, every time.
    if (now - s.touched > LEFT_ALONE && !s.due && s.a < 0 && Math.abs(s.v) < 0.12 && s.cheer < 0.5) s.due = 1;
    if (s.due && s.v >= -0.02) {
      // Every good push is worth the same again in height.
      s.boost = PULL * (Math.cos(s.wide) - Math.cos(s.wide + s.due * (strip ? 0.09 : 0.17)));
      s.shove = 1;
      s.due = 0;
    }
    for (let i = 0; i < 4; i++) {
      s.v += (-PULL * Math.sin(s.a) - 0.05 * s.v) * (dt / 4);
      if (s.boost > 0 && s.v >= -0.02) {
        const give = Math.min(s.boost, (dt / 4) * 1.6);
        s.boost -= give;
        s.v = Math.sqrt(s.v * s.v + 2 * give);
      }
      s.a += s.v * (dt / 4);
    }
    const still = (s.v * s.v) / 2 + PULL * (1 - Math.cos(s.a));
    const wide = (s.wide = Math.acos(clamp(1 - still / PULL, -1, 1)));
    // Loose legs: they get there late, go a bit past, and settle.
    s.flick += ((clamp(s.v / top + s.a / reach, -1, 1) * clamp(wide / 0.3) - s.kick) * 130 - s.flick * 9) * dt;
    s.kick += s.flick * dt;
    if (s.a > reach && s.drop > 0.95) {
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
    if (wide > reach + 0.06) s.v *= 0.985;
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

    // Joy backs off as the swings get bigger, and never lets the rider run into them.
    const pose = rider(s.a, s.kick, sat);
    const back = backOf(pose, sat, 0.62);
    const end = backOf(rider(-wide, -1, sat), sat, 0.62);
    const want = Math.min(end.x - 122, back.x - 122) + s.shove * 14;
    s.px += (want - s.px) * (1 - Math.exp(-dt * 11));
    s.shove = Math.max(0, s.shove - dt / 0.42);
    const close = smooth(clamp((s.px + 175 - back.x) / 60)) * (s.a < 0.1 ? 1 : 0);
    s.hands.forEach((h, i) => {
      const party = !strip && s.cheer > 0.3;
      const rest = party ? { x: s.px + (i ? 92 : -56), y: GROUND - 392 - Math.sin(s.t * 9 + i * 2) * 9 } : { x: s.px + 84 + i * 14, y: GROUND - 222 - i * 34 + Math.sin(s.t * 3) * 3 };
      // The near hand lies flat on their back; the far one is round the other side of it.
      const palm = add(back, { x: z.arm * (i ? -0.5 : 0.1), y: i * 24 - 10 });
      // However high the rider is, they push from the shoulder and not over their head.
      const on = { x: palm.x, y: Math.max(palm.y, GROUND - 262 + i * 24) };
      const to = { x: lerp(rest.x, on.x, close), y: lerp(rest.y, on.y, close) };
      if (given.follow) {
        // Flat on their back it stays there. Let go, it carries on, drops and swings to a stop.
        const grip = { rate: lerp((i ? 1.5 : 1.8) / given.follow, 7, close), give: lerp(0.4, 1, close) };
        const [x, y] = [{ x: h.x, v: s.speed[i].x }, { x: h.y, v: s.speed[i].y }];
        h.x = pull(x, to.x, grip, dt);
        h.y = pull(y, to.y, grip, dt);
        s.speed[i] = { x: x.v, y: y.v };
        return;
      }
      const k = 1 - Math.exp(-dt * 22);
      h.x += (to.x - h.x) * k;
      h.y += (to.y - h.y) * k;
    });
    // The hips lead, the chest comes after them and the head last.
    const { far: other, nod, down, lean: chest, look } = s.loose;
    const late = Math.max(0.01, given.follow);
    pull(other, s.kick, { rate: 1.3, give: 0.45 }, dt);
    pull(nod, -s.a * 0.75 - (0.16 + 0.24 * s.kick) * 0.4, { rate: 1 / late, give: 0.32 }, dt);
    pull(down, s.due ? 14 : s.shove * 8, { rate: 3.4 / late, give: 0.6 }, dt);
    pull(chest, 0.1 + s.shove * 0.24 + (s.due ? -0.06 : 0), { rate: 2.4 / late, give: 0.45 }, dt);
    pull(look, chest.x * 0.3, { rate: 1.5 / late, give: 0.3 }, dt);
    const ago = 1 - Math.exp(-dt * 26);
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
  }, [paused]);

  const loose = given.follow > 0;
  const them = rider(s.a, s.kick, sat, { far: given.apart ? s.loose.far.x - 0.45 : s.kick, nod: loose ? s.loose.nod.x : undefined });
  const before = rider(s.was.a, s.was.kick, sat, { far: given.apart ? s.was.far - 0.45 : s.was.kick });
  const trail = them.legs.map((l, i) => sub(before.legs[i][1], l[1])) as [P, P];
  const crouch = loose ? s.loose.down.x + Math.sin(s.t * 2.4) * 2 : s.due ? 14 : s.shove * 8;
  const hip: P = { x: s.px, y: GROUND - z.leg * 0.66 - 132 + crouch };
  const lean = loose ? s.loose.lean.x : 0.1 + s.shove * 0.24 + (s.due ? -0.06 : 0);
  const neck = add(hip, { x: Math.sin(lean), y: -Math.cos(lean) }, 122 + s.shove * 9 - (s.due ? 8 : 0));
  const shoulder = add(neck, { x: -Math.sin(lean), y: Math.cos(lean) }, z.arm * 0.6);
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

  const { day, night } = palette;
  const tone = (k: keyof typeof day) => `color-mix(in srgb, ${night[k]} ${(s.dark * 100).toFixed(0)}%, ${day[k]})`;
  const falling = 1 - s.drop;
  const orb = { x: sun.x, y: sun.y - 360 * falling * falling };
  const rope = add(PIVOT, turn({ x: 14, y: ROPE }, -s.a));
  const crowd = smooth(clamp(s.cheer * 3)) * smooth(clamp((1 - s.cheer) * 8));
  const orbs = (
    <>
      {s.gone && <circle cx={s.gone.x} cy={s.gone.y} r={size} fill={(s.gone.night ? night : day).orb} />}
      <circle cx={orb.x} cy={orb.y} r={size} fill={s.night ? night.orb : day.orb} />
    </>
  );
  // The rope and the seat are one thing, in a colour that shows on all of the rider.
  const wood = palette.rope ?? [palette.frame, palette.joy.top, palette.friend.skin].find((c) => ![palette.friend.top, palette.friend.legs, palette.friend.hands].includes(c)) ?? palette.frame;
  const line = <path d={`M${PIVOT.x} ${PIVOT.y}L${rope.x.toFixed(1)} ${rope.y.toFixed(1)}`} stroke={wood} strokeWidth={8} />;
  // In front of them, with only the fist closed over it.
  const swing = (
    <>
      {strip ? <g clipPath={`url(#${clip}-top)`}>{line}</g> : line}
      <path d={shape([add(PIVOT, turn({ x: -52, y: ROPE - 6 }, -s.a)), add(PIVOT, turn({ x: 62, y: ROPE - 6 }, -s.a)), add(PIVOT, turn({ x: 62, y: ROPE + 12 }, -s.a)), add(PIVOT, turn({ x: -52, y: ROPE + 12 }, -s.a))])} fill={wood} />
    </>
  );
  const riding = <Figure pose={them} look={palette.friend} build={sat} hold={swing} trail={trail} />;
  const push = <Figure pose={joy} look={palette.joy} build={build} part="arm" />;
  // Two of these hold the swing up, one either side of it: they swing between them.
  // Their legs and the beam all turn on the same round top, so it's one joint.
  const TOP = { x: 600, y: 58, r: 15 };
  const FAR = { x: 38, y: -24 };
  const trestle = (by: P, fill: string) => {
    const foot = { x: 0, y: GROUND + 30 + by.y };
    return <path d={drawn(...[410, 790].map((x) => trim(skin([{ ...add(TOP, by), r: TOP.r }, { x: x + by.x, y: foot.y, r: TOP.r }]), foot, { x: 0, y: 1 })))} fill={fill} />;
  };
  return (
    <svg
      ref={box}
      className="sl-game"
      data-strip={strip || undefined}
      viewBox={strip ? `${CHIP.x} ${CHIP.y} ${CHIP.w} ${CHIP.h}` : '0 0 1200 675'}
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
