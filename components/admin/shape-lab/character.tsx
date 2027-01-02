import type { Moves } from './dials';
import { Figure, headOf, Shadow, sizes, type Build, type Look, type Pose } from './figure';
import type { Shot } from './scenes';
import { add, clamp, joint, lerp, limb, shape, smooth, turn, type P } from './shapes';
import { Standing } from './rig';
import { key } from './timing';

// One of them by themselves, doing one thing over and over, for turning the dials on.

const W = 1200;
const H = 675;
const GROUND = 590;
const TAU = Math.PI * 2;
const p = (x: number, y: number): P => ({ x, y });
const wrap = (x: number, by = 1) => ((x % by) + by) % by;
const sin = (u: number) => Math.sin(TAU * u);
const cos = (u: number) => Math.cos(TAU * u);

/** How many legs high a jump goes. */
const HOP = 0.8;

/** An arm as two turns: at the shoulder, and then at the elbow. Forward is less than nothing. */
type Swing = [shoulder: number, elbow: number];
type Step = { /** How far forward, and how far off the ground. */ at: number; up: number };
type Moment = { drop?: number; air?: number; over?: number; lean?: number; nod?: number; press?: number; arms: [Swing, Swing]; feet: [Step, Step]; /** How fast the ground goes by. */ ground?: number };

/** Hangs on a bit at each end of a step, and hurries through the middle. */
const snapped = (u: number, snap: number) => u - (snap * Math.sin(4 * Math.PI * u)) / (4 * Math.PI);

const MOVES: Record<string, { lasts: number; at: (u: number, m: Moves, leg: number) => Moment }> = {
  Walk: {
    lasts: 1.15,
    at: (u, m, leg) => {
      const reach = leg * 0.44 * m.stride;
      const late = u - m.followThrough * 0.05;
      return {
        drop: leg * 0.02 + (leg - Math.sqrt(Math.max(0, leg * leg - reach * reach * 0.8))) * (0.5 + 0.5 * cos(u * 2)) * clamp(m.bounce, 0.6, 2.5),
        over: 0,
        lean: 0.05 + sin(u * 2 - 0.1) * 0.02 * m.sway,
        nod: sin(late * 2 - 0.05) * 0.07 * m.headBob,
        press: cos(u * 2) * -0.018,
        arms: [cos(late), -cos(late)].map((c): Swing => [c * 0.62 * m.armSwing, 0.22 + Math.max(0, -c) * 0.5 * m.armSwing]) as [Swing, Swing],
        feet: [step(u, 0.58, reach, leg * 0.17 * m.footLift, m.snap), step(u + 0.5, 0.58, reach, leg * 0.17 * m.footLift, m.snap)],
        ground: (2 * reach) / 0.58,
      };
    },
  },
  Run: {
    lasts: 0.66,
    at: (u, m, leg) => {
      const reach = leg * 0.58 * m.stride;
      const late = u - m.followThrough * 0.05;
      const fly = 0.5 - 0.5 * cos(u * 2 + 0.1);
      return {
        drop: leg * 0.13 * (1 - fly) + leg * 0.05,
        air: fly * leg * 0.14 * m.bounce,
        lean: 0.24,
        nod: 0.1 + sin(late * 2) * 0.06 * m.headBob,
        press: (fly - 0.5) * 0.07,
        arms: [cos(late), -cos(late)].map((c): Swing => [0.1 + c * 0.95 * m.armSwing, 1.35 - c * 0.3]) as [Swing, Swing],
        feet: [step(u, 0.36, reach, leg * 0.52 * m.footLift, m.snap), step(u + 0.5, 0.36, reach, leg * 0.52 * m.footLift, m.snap)],
        ground: (2 * reach) / 0.36,
      };
    },
  },
  Jump: {
    lasts: 1.9,
    at: (u, m, leg) => {
      const s = clamp((u - 0.3) / 0.36);
      const air = 4 * s * (1 - s) * leg * HOP * m.bounce;
      const late = (k: number) => u - 0.02 * m.followThrough * k;
      const reach = key(late(1), [[0, 0.1], [0.2, 0.95], [0.3, 0.6], [0.4, -2.75, 'out'], [0.56, -2.5], [0.72, -0.5], [0.8, 0.25], [1, 0.1]]) * m.armSwing;
      // Up in front of them, never across their face.
      const up = Math.max(-2.2, reach);
      const tuck = key(u, [[0.3, 0], [0.48, 1], [0.64, 0]]) * leg * 0.3 * m.footLift;
      return {
        drop: key(u, [[0, 0.02], [0.2, 0.34], [0.3, 0, 'in'], [0.64, 0.03], [0.73, 0.4, 'out'], [0.92, 0.02], [1, 0.02]]) * leg,
        air,
        lean: key(u, [[0, 0], [0.2, 0.3], [0.32, -0.06], [0.62, 0.05], [0.73, 0.28], [0.92, 0], [1, 0]]),
        nod: key(late(2), [[0, 0], [0.2, 0.24], [0.34, -0.22], [0.6, 0.05], [0.76, 0.26], [1, 0]]) * m.headBob,
        press: key(u, [[0, 0], [0.2, -0.08], [0.32, 0.13], [0.48, 0], [0.64, 0.08], [0.7, -0.15], [0.84, 0.04], [1, 0]]),
        arms: [[up, 0.2], [up * 0.92, 0.25]],
        feet: [{ at: leg * 0.1 * m.stride, up: tuck }, { at: -leg * 0.1 * m.stride, up: tuck * 0.86 }],
      };
    },
  },
  Dance: {
    lasts: 1.9,
    at: (u, m, leg) => {
      const late = u - m.followThrough * 0.03;
      const beat = 0.5 - 0.5 * cos(u * 4);
      const pump = (o: number): Swing => [-0.95 - sin(late * 2 + o) * 0.55 * m.armSwing, 1.35 + cos(late * 4 + o) * 0.35 * m.armSwing];
      return {
        drop: leg * (0.05 + 0.1 * beat * m.bounce),
        over: sin(u) * leg * 0.16 * m.sway,
        lean: -sin(u - 0.06) * 0.17 * m.sway,
        nod: sin(late * 4) * 0.13 * m.headBob + sin(late) * 0.1,
        press: -beat * 0.03,
        arms: [pump(0), pump(0.5)],
        feet: [
          { at: leg * 0.2 * m.stride, up: Math.max(0, -sin(u)) * (0.5 - 0.5 * cos(u * 4)) * leg * 0.16 * m.footLift },
          { at: -leg * 0.2 * m.stride, up: Math.max(0, sin(u)) * (0.5 - 0.5 * cos(u * 4)) * leg * 0.16 * m.footLift },
        ],
      };
    },
  },
  Wave: {
    lasts: 1.6,
    at: (u, m, leg) => ({
      drop: leg * (0.02 + 0.012 * m.bounce * (0.5 - 0.5 * cos(u * 2))),
      over: sin(u) * leg * 0.03 * m.sway,
      lean: sin(u - 0.04 * m.followThrough) * 0.05 * m.sway,
      nod: sin(u - 0.08 * m.followThrough) * 0.12 * m.headBob,
      arms: [[-1.9 + sin(u * 2) * 0.08 * m.armSwing, 0.85 + sin(u * 2 - 0.07 * m.followThrough) * 0.5 * m.armSwing], [0.05, 0.12]],
      feet: [{ at: leg * 0.12 * m.stride, up: 0 }, { at: -leg * 0.12 * m.stride, up: 0 }],
    }),
  },
  Stand: {
    lasts: 3.6,
    at: (u, m, leg) => ({
      drop: leg * (0.015 + 0.012 * m.bounce * (0.5 - 0.5 * cos(u))),
      over: sin(u) * leg * 0.025 * m.sway,
      lean: sin(u - 0.03 * m.followThrough) * 0.025 * m.sway,
      nod: sin(u - 0.08 * m.followThrough) * 0.06 * m.headBob,
      press: cos(u) * -0.006,
      arms: [[0.04 + sin(u - 0.05 * m.followThrough) * 0.05 * m.armSwing, 0.14], [0.02 + sin(u) * 0.05 * m.armSwing, 0.16]],
      feet: [{ at: leg * 0.12 * m.stride, up: 0 }, { at: -leg * 0.12 * m.stride, up: 0 }],
    }),
  },
};
/** A foot going round: on the ground and back for `down` of it, then up and forward again. */
function step(u: number, down: number, reach: number, lift: number, snap: number): Step {
  const c = wrap(u);
  if (c < down) return { at: lerp(reach, -reach, c / down), up: 0 };
  const q = (c - down) / (1 - down);
  // Leaves and lands at the speed of the ground, so it never skids.
  const v = ((1 - down) / down) * (1 - snap);
  const s = q + (v + 1) * (-q + 3 * q * q - 2 * q * q * q);
  return { at: lerp(-reach, reach, s), up: Math.sin(Math.PI * q ** 0.85) * lift };
}

export type Cast = { move: string; moves: Moves; look: Look; size: number; turned: number; laugh: number; tail: boolean; sky: string; deep: string };

type Resting = Omit<Shot & Cast, 'size' | 'turned'> & { size: number };
/** Once round each of these, in seconds. */
const SITS = 3.2;
const SLEEPS = 4.8;

/** On a block that's a bit too high for them, hands either side, legs swinging. */
function Sit({ t, build: dialled, moves, look, size, laugh, tail, deep }: Resting) {
  const u = wrap(t / SITS);
  const build: Build = { ...dialled, height: 1, armLength: 1, legLength: 1 };
  const z = sizes(build);
  const [thigh, shin] = [84 * dialled.legLength, 72 * dialled.legLength];
  const torso = 122 * dialled.height;
  const seat = shin + z.foot + 34;
  const late = u - 0.04 * moves.followThrough;
  const lean = -0.14 + moves.lean * 0.5 + sin(u) * 0.05 * moves.sway;
  const hip = p(0, -seat - z.leg / 2 - (0.5 + 0.5 * cos(u * 2)) * 1.5 * moves.bounce);
  const neck = add(hip, turn(p(0, -torso), lean));
  const kick = (o: number): [P, P] => {
    const a = 0.12 + sin(u * 2 + o) * 0.34 * moves.footLift;
    const knee = add(hip, p(thigh, 2 - Math.max(0, sin(u * 2 + o)) * 5));
    return [knee, add(knee, p(Math.sin(a), Math.cos(a)), shin)];
  };
  const shoulder = add(neck, turn(p(0, z.arm * 0.6), lean));
  // Leaning on both hands, a bit behind them.
  const rest = (x: number): [P, P] => {
    const { bend, end } = joint(shoulder, p(x, -seat - z.hand), 56 * dialled.armLength, 54 * dialled.armLength, 1);
    return [bend, end];
  };
  const pose: Pose = {
    hip,
    neck,
    arms: [rest(shoulder.x - 44), rest(shoulder.x - 56)],
    legs: [kick(0), kick(0.5)],
    nod: lean * 0.3 + sin(late * 2) * 0.1 * moves.headBob,
  };
  const k = Math.min(2, 510 / (seat + z.leg / 2 + torso + headOf(look, build) * 2.6)) * size;
  const whip = [1, 2, 3, 4].map((i) => p(-i * 9 - sin(u * 2 - i * 0.07) * i * 1.6 * moves.followThrough, i * 12));
  return (
    <g transform={`translate(${W / 2 - thigh * 0.3 * k} ${GROUND}) scale(${k.toFixed(4)})`}>
      <path d={shape([p(-z.torso * 1.9, -seat), p(thigh * 0.62, -seat), p(thigh * 0.62, 0), p(-z.torso * 1.9, 0)].map((q, i) => ({ ...q, r: i < 2 ? 12 : 0 })))} fill={deep} />
      {/* Something between their legs, so each swings by itself. */}
      <Figure pose={pose} look={look} build={build} between={<g />} aah={laugh} tail={tail ? whip : undefined} />
    </g>
  );
}

/** Flat out on the ground with their hands behind their head. All that moves is their breath, and one foot that's dreaming. */
function Sleep({ t, build: dialled, moves, look, size, laugh, tail, deep }: Resting) {
  const u = wrap(t / SLEEPS);
  const breath = smooth(0.5 - 0.5 * cos(u - 0.05)) * moves.bounce;
  // Slimmer arms, or the head would sink into its own sleeves.
  const build: Build = { ...dialled, height: 1, armLength: 1, legLength: 1, arms: Math.min(0.95, dialled.arms), neck: Math.min(-0.15, dialled.neck), spine: 0, belly: Math.min(1, dialled.belly + breath * 0.3) };
  const z = sizes(build);
  const torso = 122 * dialled.height;
  const [thigh, shin] = [76 * dialled.legLength, 74 * dialled.legLength];
  const low = z.torso / 2;
  const hip = p(0, -low);
  const neck = p(-torso, -low - 10 - breath * 1.5);
  const ground = -z.shoulder;
  const under = -torso - headOf(look, build) * 1.3;
  const arm = (x: number): [P, P] => [p(under - 40 * dialled.armLength + x, ground - 4), p(under + 6, ground - 2)];
  const twitch = key(u, [[0.55, 0], [0.58, 1], [0.61, 0], [0.64, 0.8], [0.68, 0]]) * moves.footLift;
  const pose: Pose = {
    hip,
    neck,
    arms: [arm(-4), arm(4)],
    legs: [[p(thigh, -z.leg * 0.5), p(thigh + shin, -z.leg * 0.44)], [p(thigh, -z.leg * 0.66), p(thigh + shin * 0.94, -z.leg * 0.56 - twitch * 14)]],
    nod: -1.12 + breath * 0.05 * moves.headBob,
  };
  const k = Math.min(2.1, 860 / (torso + thigh + shin + 160)) * size;
  const z3 = [0, 1, 2].map((i) => {
    const s = wrap(u - i / 3);
    return { s, x: -torso - 6 + s * 74 + Math.sin(s * 9) * 7 * moves.sway, y: -low - 62 - s * 150, by: (0.45 + s * 0.75) * smooth(clamp(s / 0.15)) * smooth(clamp((1 - s) / 0.15)) };
  });
  return (
    <g transform={`translate(${W / 2 - 10 * k} ${GROUND - 70}) scale(${k.toFixed(4)})`}>
      <Shadow x={10} y={2} w={torso + thigh + shin + 190} fill={deep} />
      <Figure pose={pose} look={look} build={build} aah={laugh} pillow asleep tail={tail ? [1, 2, 3].map((i) => p(-i * 8, i * 5)) : undefined} />
      {z3.map(({ x, y, by }, i) => <path key={i} d="M-15 -17H15L-15 17H15" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${by.toFixed(3)})`} fill="none" stroke={look.top} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />)}
    </g>
  );
}

const RESTS: Record<string, (shot: Resting) => React.ReactNode> = { Sit, Sleep };

export function Character(shot: Shot & Cast) {
  const Rest = RESTS[shot.move];
  if (!Rest) return <Upright {...shot} />;
  return (
    <>
      <rect width={W} height={H} fill={shot.sky} />
      <Rest {...shot} />
    </>
  );
}

function Upright({ t, build: dialled, move, moves, look, size, turned, laugh, tail, sky, deep }: Shot & Cast) {
  const { lasts, at } = MOVES[move] ?? MOVES.Walk;
  // By themselves their arms and legs really do get longer, so there's nothing for the hoses to make up.
  const build: Build = { ...dialled, height: 1, armLength: 1, legLength: 1 };
  const z = sizes(build);
  const [thigh, shin] = [76 * dialled.legLength, 74 * dialled.legLength];
  const leg = thigh + shin;
  const torso = 128 * dialled.height;
  const fore = 54 * dialled.armLength;
  const beats = t / lasts;
  const u = snapped(wrap(beats), move === 'Walk' || move === 'Run' ? 0 : moves.snap);
  const m = at(u, moves, leg);
  const air = m.air ?? 0;
  const side = 1 - turned;
  const lean = (m.lean ?? 0) + moves.lean;
  const hip = p((m.over ?? 0) + lean * -10 * side, -z.foot - leg * 0.985 + (m.drop ?? 0) - air);
  const neck = add(hip, turn(p(0, -torso), lean * lerp(1, 0.5, turned)));
  // Facing away, forward is into the picture: what's left is how high it goes, and arms and legs are either side.
  const reach = (from: P, [a, b]: Swing, out: 1 | -1): [P, P] => {
    const flat = (q: P) => p(q.x * side + Math.abs(q.y) * 0.24 * out * turned, q.y);
    const upper = turn(p(0, fore), a);
    const lower = turn(p(0, fore), a - b);
    const elbow = add(from, flat(upper));
    return [add(elbow, p(out * turned * 10, 0)), add(elbow, flat(lower))];
  };
  const foot = (s: Step, out: 1 | -1): P => p(s.at * side + out * turned * z.torso * 0.34, -s.up - air);
  const feet: [P, P] = [foot(m.feet[0], 1), foot(m.feet[1], -1)];
  const press = (m.press ?? 0) * moves.squash;
  const tall = z.foot + leg + torso + headOf(look, build) * (2.6 + build.neck);
  // Room over their head for the whole jump.
  const k = Math.min(1.34, 530 / (tall + (move === 'Jump' ? leg * (HOP * moves.bounce + 0.1) : 0))) * size;
  const whip = [1, 2, 3, 4].map((i) => p(-i * 13 - sin(u * 2 - i * 0.07 * moves.followThrough) * i * 2 * moves.followThrough, i * 9 + cos(u * 2 - i * 0.09 * moves.followThrough) * i * 2.4 * moves.followThrough));
  const passing = (m.ground ?? 0) * beats * side;
  return (
    <>
      <rect width={W} height={H} fill={sky} />
      <g transform={`translate(${W / 2} ${GROUND}) scale(${k.toFixed(4)})`}>
        {(m.ground ?? 0) > 0 && side > 0.05 && Array.from({ length: 5 }, (_, i) => {
          const x = wrap(i * 260 - passing, 1300) - 650;
          return <path key={i} d={limb([p(x, 30 + (i % 2) * 18), p(x + 44 * side, 30 + (i % 2) * 18)], 7, 0, 0.5)} fill={deep} />;
        })}
        <Shadow x={hip.x} y={3} w={230} lift={air * 1.2} fill={deep} />
        <g transform={`translate(0 ${(-air).toFixed(2)}) scale(${(1 / (1 + press)).toFixed(4)} ${(1 + press).toFixed(4)}) translate(0 ${air.toFixed(2)})`}>
          <Standing look={look} build={build} hip={hip} neck={neck} turned={turned} nod={lean * 0.5 * side + (m.nod ?? 0)} aah={laugh} arms={(near, far) => [reach(near, m.arms[0], 1), reach(far, m.arms[1], -1)]} feet={feet} stride={[thigh, shin]} tail={tail ? whip : undefined} />
        </g>
      </g>
    </>
  );
}
