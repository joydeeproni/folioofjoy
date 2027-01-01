import type { ReactNode } from 'react';
import { BackBody, BackLeg, backTrunk, HIPS, shoulderOf, Sleeve } from './back';
import { Bike } from './bike';
import { Figure, moved, neckOf, Shadow, sizes, type Build, type Look, type Pose } from './figure';
import { C } from './palettes';
import { Standing } from './rig';
import { wears, type SceneDef, type Shot } from './scenes';
import { add, clamp, joint, lerp, limb, lump, mid, shape, sub, turn, type P } from './shapes';
import { follow, key } from './timing';

// Studies, for learning from and not for showing: ten loops by James Curran, staged and
// timed like his but drawn with our people and colours. Measured off twelve frames of
// each, on a 480 square.

const W = 480;
const TAU = Math.PI * 2;
const p = (x: number, y: number): P => ({ x, y });
const sin = (u: number, n = 1, off = 0) => Math.sin(TAU * (u * n + off));
const wrap = (x: number, by: number) => ((x % by) + by) % by;
const box = (x: number, y: number, w: number, h: number, r = 0) => shape([{ x, y, r }, { x: x + w, y, r }, { x: x + w, y: y + h, r }, { x, y: y + h, r }]);
const deg = (a: number) => ((a * 180) / Math.PI).toFixed(1);
/** Smoothly through a ring of evenly spaced values. */
const through = (u: number, v: number[]) => {
  const k = wrap(u, 1) * v.length;
  const i = Math.floor(k);
  const f = k - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((o) => v[wrap(i + o, v.length)]);
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
};
/** Our proportions at another size; the lab's sliders still count. */
/** From the waist up and close by: how tall they are doesn't show, and a fat arm would hide everything. */
const closeBy = (b: Build): Build => ({ ...b, height: 1, arms: Math.min(b.arms, 1.15), belly: 0, hands: Math.max(b.hands, 0.85) });
const sized = (b: Build, thick: number): Build => ({ ...b, thick: (thick * b.thick) / 58, head: (thick * 0.36 * b.head) / 18 });
const Back = ({ fill }: { fill: string }) => <rect width={W} height={W} fill={`var(--sl-bg, ${fill})`} />;

/** Someone facing us or facing away, put together from where their hands and feet are. */
type Doll = {
  look: Look;
  build: Build;
  waist: P;
  neck: P;
  tip?: number;
  nod?: number;
  face?: boolean;
  /** Left then right, as we see them, with how long the arm is and which way it bends. */
  hands: [P, P];
  reach: number;
  elbows?: [1 | -1, 1 | -1];
  feet?: [P, P];
  stride?: number;
  knees?: [1 | -1, 1 | -1];
  /** Arms in another size or colour than the rest of them. */
  sleeve?: { look: Look; build: Build };
  legBuild?: Build;
  /** Arms up and round the head rather than across it. */
  over?: boolean;
  /** Not holding anything, so the hands go where the shoulders go. */
  free?: boolean;
  /** Drawn in front of them, behind their arms. */
  children?: ReactNode;
};
function Person({ look, build, waist, neck, tip = 0, nod = 0, face = true, hands, reach, elbows = [1, -1], feet, stride = 0, knees = [1, -1], sleeve = { look, build }, legBuild = build, over, free, children }: Doll) {
  const z = sizes(build);
  const along = free ? moved(waist, neck, build) : p(0, 0);
  const half = z.torso / 2;
  const hem = (x: number, y: number) => add(waist, turn(p(x, y), tip));
  const body = <BackBody look={look} build={build} waist={waist} neck={neck} tip={tip} nod={nod} face={face} whole={!!feet} />;
  const trunk = backTrunk({ build, waist, neck, tip, whole: !!feet });
  const legs = feet?.map((foot, i) => {
    const seat = hem((i ? 1 : -1) * (half - z.leg * 0.4), z.leg * HIPS);
    const { bend, end } = joint(seat, foot, stride, stride, knees[i]);
    return { seat, knee: bend, ankle: end, build: legBuild };
  });
  return (
    <>
      {legs?.map((leg, i) => <BackLeg key={i} {...leg} look={look} trunk={trunk} other={i ? legs[0] : undefined} waist={waist} tip={tip} />)}
      {!over && body}
      {children}
      {([0, 1] as const).map((i) => {
        const from = shoulderOf(waist, neck, i ? 1 : -1, build);
        const { bend, end } = joint(from, add(hands[i], along), reach, reach * 0.96, elbows[i]);
        return <Sleeve key={i} from={from} elbow={bend} hand={end} look={sleeve.look} build={sleeve.build} out={sleeve.look === look ? lump(trunk) : undefined} />;
      })}
      {over && body}
    </>
  );
}

/* Yoga: two of them have it, the one in the middle hasn't. */
function Yoga({ t, build }: Shot) {
  const u = wrap(t / 5.76, 1);
  const mat = (a: P[], fill: string, deep: string, at: P) => (
    <>
      <path d={shape(a.map((q) => add(q, p(0, 6))))} fill={C.dune} />
      <path d={shape(a)} fill={fill} />
      <ellipse cx={at.x} cy={at.y} rx={40} ry={9} fill={deep} />
    </>
  );
  const steady = (x: number, y: number, k: number, off: number, look: Look) => {
    const dip = (1 - Math.cos(TAU * (u * 2 + off))) * 4;
    const b = sized(build, 26 * k);
    return (
      <Person
        look={look}
        build={b}
        waist={p(x + 2, y - 128 * k + dip)}
        neck={p(x, y - 188 * k + dip)}
        hands={[p(x - 4, y - 272 * k + dip), p(x + 4, y - 272 * k + dip)]}
        reach={57 * k}
        over
        free
        elbows={[-1, 1]}
        feet={[p(x - 14, y - 82 * k + dip), p(x + 4, y - 12 * k)]}
        stride={57 * k}
        knees={[1, -1]}
      />
    );
  };
  const w = sin(u, 4);
  const v = sin(u, 4, 0.16);
  return (
    <>
      <Back fill={C.sand} />
      {mat([p(75, 297), p(172, 297), p(150, 365), p(24, 365)], C.green, C.leaf, p(112, 327))}
      {mat([p(308, 297), p(395, 297), p(456, 365), p(340, 365)], C.sky, C.town, p(372, 327))}
      {mat([p(188, 338), p(292, 338), p(313, 418), p(167, 418)], C.red, C.brick, p(240, 374))}
      {steady(112, 330, 1, 0, wears('joy', C.pink, C.navy, C.cream))}
      {steady(370, 330, 0.9, 0.12, wears('bun', C.red, C.purple, C.cream))}
      <Person
        look={wears('crt', C.green, C.sea, C.dark)}
        build={sized(build, 30)}
        waist={p(250 + v * 5, 226 - w * 5)}
        neck={p(264 + w * 12, 160 - v * 3)}
        tip={0.14 - v * 0.12}
        nod={-0.1 - v * 0.22}
        hands={[p(246 + w * 15, 62 + v * 9), p(304 + v * 13, 84 + w * 16)]}
        reach={55}
        over
        free
        elbows={[-1, 1]}
        feet={[p(204 - w * 12, 296 + v * 10), p(246, 355)]}
        stride={64}
        knees={[1, -1]}
      />
    </>
  );
}

/* Working out: huge, until the third one. */
function Dumbbell({ at, tilt }: { at: P; tilt: number }) {
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${deg(tilt)})`}>
      <rect x={-62} y={-4} width={124} height={8} fill={C.cream} />
      {[-1, 1].map((k) => (
        <g key={k} transform={`scale(${k} 1)`}>
          <path d={box(14, -31, 18, 62, 6)} fill={C.dark} />
          <path d={box(34, -26, 13, 52, 5)} fill={C.navy} />
          <path d={box(49, -18, 9, 36, 4)} fill={C.dark} />
        </g>
      ))}
    </g>
  );
}
function Workout({ t, build }: Shot) {
  const u = wrap(t / 2.48, 1) * 12;
  const y = through(u / 12, [126, 52, 46, 54, 60, 68, 116, 178, 176, 176, 164, 142]);
  const big = key(u, [[0, 1], [2.6, 1], [4.6, 0.3], [5.2, 0], [8.6, 0], [9.4, 0.5], [10.2, 1.08], [10.8, 1]]);
  const wide = lerp(96, 76, clamp((180 - y) / 130));
  const shaking = big < 0.9 && y < 80 ? sin(t, 11) * 1.6 : 0;
  const b = sized(build, lerp(40, 52, big));
  const look = wears('joy', C.yellow, C.purple, C.cream);
  const neck = p(240, 168 - big * 3);
  const low = moved(p(240, 246), neck, b).y;
  const at = (k: 1 | -1) => p(240 + k * wide + shaking, y + shaking * k + low);
  return (
    <>
      <Back fill={C.sky} />
      <ellipse cx={240} cy={394} rx={100} ry={15} fill={C.town} />
      <path d={box(225, 290, 30, 108, 5)} fill={C.cream} />
      <path d={box(196, 343, 88, 22, 7)} fill={C.cream} />
      <path d={box(192, 250, 96, 46, 12)} fill={C.navy} />
      <Person
        look={look}
        build={b}
        legBuild={sized(build, lerp(25, 48, big))}
        sleeve={{ look: { ...look, sleeve: 'none' }, build: sized(build, lerp(22, 54, big)) }}
        waist={p(240, 246)}
        neck={neck}
        hands={[at(-1), at(1)]}
        reach={70}
        elbows={[-1, 1]}
        over
        feet={[p(168, 372), p(312, 372)]}
        stride={80}
        nod={shaking * 0.03}
      >
        {/* Held, so behind the hands. */}
        <Dumbbell at={at(-1)} tilt={-0.05 + (y < 80 ? 0.08 : 0)} />
        <Dumbbell at={at(1)} tilt={0.05 - (y < 80 ? 0.08 : 0)} />
      </Person>
    </>
  );
}

/* Ultimate frisbee: they'll never catch it. */
function Frisbee({ t, build }: Shot) {
  const u = wrap(t / 2.92, 1);
  const b = sized(build, 27);
  const z = sizes(b);
  // Drawn running to the right, then turned round.
  const runner = (off: number, ground: number, look: Look) => {
    const v = wrap(u + off, 1);
    const x = W - through(v, [196, 186, 262, 314, 306, 300, 284, 268, 252, 238, 222, 206]);
    const near = v > 0.5 ? v - 1 : v;
    const up = Math.max(0, 1 - (near / 0.1) ** 2) * 46;
    const squat = key(near, [[-0.2, 0], [-0.13, 22], [-0.08, 0], [0.08, 0], [0.13, 34], [0.24, 0]]);
    const reach = key(near, [[-0.16, 0], [-0.05, 1, 'out'], [0.05, 1], [0.12, 0]]);
    const run = v * 4;
    const lean = 0.22 + squat * 0.012 - reach * 0.1;
    const hip = p(x, ground - 112 - up + squat - Math.abs(sin(run, 1)) * 5);
    const neck = add(hip, turn(p(0, -58), lean));
    const shoulder = add(neck, turn(p(0, 1), lean), z.arm * 0.6);
    const foot = (o: number): [P, P] => {
      const a = TAU * (run + o);
      const on = p(hip.x + Math.cos(a) * 46 - 4, Math.min(ground, ground - Math.max(0, -Math.sin(a)) * 42) - z.foot);
      const air = add(hip, o ? p(-58, 62) : p(34, 84));
      const k = clamp(up / 20);
      const { bend, end } = joint(hip, mid(on, air, k), 52, 50, -1);
      return [bend, end];
    };
    const arm = (o: number): [P, P] => {
      const swing = add(shoulder, turn(p(6, 44), -sin(run, 1, o) * 1.0 - 0.3));
      const { bend, end } = joint(shoulder, mid(swing, add(shoulder, p(46, -58)), o ? reach : 0), 34, 32, 1);
      return [bend, end];
    };
    const pose: Pose = { hip, neck, arms: [arm(0), arm(0.5)], legs: [foot(0), foot(0.5)], nod: lean - 0.2 - reach * 0.3 };
    return { x: W - x, up, ground, draw: <Figure pose={pose} look={look} build={b} /> };
  };
  const two = [runner(0.5, 372, wears('crt', C.pink, C.purple, C.dark)), runner(0, 402, wears('joy', C.yellow, C.navy, C.cream))];
  const tree = (x: number, y: number, k: number) => (
    <g key={`${x}-${y}`} transform={`translate(${(wrap(x + u * 3 * 560, 560) - 50).toFixed(1)} ${y}) scale(${k})`} fill={C.leaf}>
      <path d={shape([{ x: -12, y: -230, r: 14 }, { x: 12, y: -230, r: 14 }, { x: 54, y: -40, r: 16 }, { x: -54, y: -40, r: 16 }])} />
      <rect x={-9} y={-42} width={18} height={42} />
      <ellipse rx={46} ry={7} fill={C.shade} />
    </g>
  );
  const disc = p(106 + sin(u, 1) * 7, 116 + sin(u, 2) * 5);
  return (
    <>
      <Back fill={C.green} />
      {[[190, 292, 0.72], [290, 292, 0.72], [470, 314, 1]].map(([x, y, k]) => tree(x, y, k))}
      <ellipse cx={disc.x - 8} cy={396} rx={31} ry={7} fill={C.shade} />
      {two.map((r, i) => (
        <Shadow key={i} x={r.x + 6} y={r.ground} w={150} lift={r.up * 2.6} fill={C.shade} />
      ))}
      {two.map((r, i) => (
        <g key={i} transform={`translate(${W} 0) scale(-1 1)`}>
          {r.draw}
        </g>
      ))}
      <g transform={`translate(${disc.x.toFixed(1)} ${disc.y.toFixed(1)}) rotate(${(sin(u, 2, 0.2) * 6).toFixed(1)})`}>
        <ellipse cy={4} rx={32} ry={8} fill={C.red} />
        <ellipse rx={32} ry={8} fill={C.cream} />
        <ellipse rx={15} ry={3.6} fill={C.red} />
      </g>
    </>
  );
}

/* Record collecting: the whole wall, and one on the player. */
const SPINES = [C.sea, C.yellow, C.red, C.green, C.purple, C.orange];
function Records({ t, build }: Shot) {
  const u = wrap(t / 2.88, 1);
  const bounce = Math.abs(sin(u, 2));
  const side = sin(u, 1, 0.25);
  const x = 318 + side * 16;
  const step = sin(u, 2);
  const kick = (i: 0 | 1) => Math.max(0, (i ? -1 : 1) * step);
  const y = 402;
  const disc = (cx: number, cy: number, i: number) => (
    <g key={`${cx}-${cy}`}>
      <circle cx={cx} cy={cy + 3} r={28} fill={C.petal} />
      <circle cx={cx} cy={cy} r={28} fill={C.dark} />
      <circle cx={cx} cy={cy} r={10} fill={SPINES[i % 6]} />
    </g>
  );
  return (
    <>
      <Back fill={C.rose} />
      {[122, 200, 278, 356].map((cx, i) => disc(cx, 50, i))}
      {[83, 161, 239, 317, 395].map((cx, i) => disc(cx, 128, i + 2))}
      <rect x={38} y={182} width={404} height={166} fill={C.petal} />
      <path d={box(38, 178, 404, 164, 5)} fill={C.cream} />
      {[208, 275].map((top, r) =>
        Array.from({ length: 6 }, (_, bay) => Array.from({ length: 8 }, (_, k) => <rect key={`${r}-${bay}-${k}`} x={45 + bay * 66.5 + k * 7.2} y={top + ((k * 5 + bay) % 3) * 2} width={6.4} height={60 - ((k * 5 + bay) % 3) * 2} fill={SPINES[(k * 5 + bay * 7 + r * 2) % 6]} />)),
      )}
      {/* The player, lid up. */}
      <path d={shape([p(66, 366), p(162, 352), { ...p(182, 294), r: 5 }, { ...p(86, 308), r: 5 }])} fill={C.sky} />
      <path d={shape([{ ...p(64, 365), r: 2 }, { ...p(162, 351), r: 2 }, { ...p(204, 371), r: 3 }, { ...p(204, 402), r: 4 }, { ...p(106, 419), r: 3 }, { ...p(64, 396), r: 4 }])} fill={C.navy} />
      <path d={shape([p(106, 386), p(204, 371), { ...p(204, 402), r: 4 }, p(106, 419)])} fill={C.dark} />
      <path d={shape([p(74, 366), p(159, 354), p(192, 370), p(108, 384)])} fill={C.sea} />
      <ellipse cx={134} cy={371} rx={34} ry={9.5} fill={C.cream} />
      <ellipse cx={134} cy={370} rx={30} ry={8} fill={C.dark} />
      <ellipse cx={134 + sin(u, 4) * 1.5} cy={370 + sin(u, 4, 0.25) * 0.6} rx={10} ry={3} fill={C.yellow} />
      <path d={limb([p(178, 364), p(172, 374), p(152, 374)], 3, 1)} fill={C.cream} />
      <circle cx={172} cy={392} r={4.5} fill={C.yellow} />
      <circle cx={187} cy={389} r={4.5} fill={C.red} />
      <Shadow x={x} y={y + 8} w={150} lift={bounce * 60} fill={C.petal} />
      <Person
        look={wears('bun', C.red, C.navy, C.cream, C.yellow)}
        build={sized(build, 31)}
        waist={p(x + side * 4, 266 - bounce * 16)}
        neck={p(x - side * 10, 198 - bounce * 24)}
        tip={side * 0.12}
        nod={step * 0.24}
        hands={[p(x - 66 - step * 9, 152 - bounce * 34 + sin(u, 4, 0.1) * 9), p(x + 64 - step * 9, 150 - bounce * 34 - sin(u, 4, 0.1) * 9)]}
        reach={46}
        free
        elbows={[-1, 1]}
        feet={[p(x - 24 - kick(0) * 34, y - 14 - kick(0) * 30), p(x + 26 + kick(1) * 34, y - 14 - kick(1) * 30)]}
        stride={61}
      />
    </>
  );
}

/* Ziplining: the wire sags, and the legs keep up as best they can. */
function Zip({ t, build }: Shot) {
  const u = wrap(t / 2.88, 1);
  const sag = sin(u, 2);
  const hang = sin(u, 2, -0.12) * 0.06;
  const legs = sin(u, 3);
  const top = p(208, 97 + sag * 7);
  const at = (x: number, y: number) => add(top, turn(p(x, y), hang));
  const b = sized(build, 34);
  const z = sizes(b);
  const hip = at(-16, 196);
  const neck = at(-44, 134);
  const shoulder = add(neck, turn(p(0, 1), -0.42), z.arm * 0.6);
  const arm = (y: number): [P, P] => {
    const { bend, end } = joint(shoulder, at(0, y), 36, 34, 1);
    return [bend, end];
  };
  const pose: Pose = {
    hip,
    neck,
    arms: [arm(108), arm(84)],
    legs: [[at(40, 160 - legs * 10), at(80, 200 - legs * 30)], [at(42, 158 + legs * 10), at(88, 194 + legs * 30)]],
    nod: -0.1 + sag * 0.06,
  };
  const wire = (y: number) => <path d={`M-10 ${y - 8}Q${top.x} ${y + 51 + sag * 10} 490 ${y + 122}`} stroke={C.cream} strokeWidth={4.5} fill="none" />;
  const hill = (x: number, h: number, w: number) => <path key={x} d={shape([{ x: -7, y: -h, r: 15 }, { x: 7, y: -h, r: 15 }, { x: w, y: 20 }, { x: -w, y: 20 }])} fill={C.dusk} transform={`translate(${(wrap(x - u * 2 * 620, 620) - 70).toFixed(1)} 480)`} />;
  const hair = [1, 2, 3].map((k) => p(-k * 13, -k * 1.5 + sin(u, 4, -k * 0.14) * k * 2.4));
  return (
    <>
      <Back fill={C.lilac} />
      {hill(40, 122, 42)}
      {hill(150, 106, 36)}
      {hill(236, 130, 44)}
      {hill(390, 97, 33)}
      {hill(520, 112, 38)}
      {wire(16)}
      {wire(42)}
      <path d={limb([add(top, p(0, 8)), at(-2, 190)], 4.5, 0)} fill={C.yellow} />
      <path d={shape([{ x: top.x - 24, y: top.y - 20, r: 9 }, { x: top.x + 24, y: top.y - 8, r: 9 }, { x: top.x + 8, y: top.y + 14, r: 10 }, { x: top.x - 18, y: top.y + 10, r: 10 }])} fill={C.dark} />
      <Figure pose={pose} look={{ ...wears('cap', C.red, C.navy, C.cream, C.yellow), tail: C.dark }} build={b} tail={hair} />
    </>
  );
}

/* Making beats: both hands busy, head going. */
const HITS: [at: number, hand: 0 | 1, pad: [number, number]][] = [
  [0, 0, [3, 0]],
  [2, 1, [0, 1]],
  [4, 0, [3, 1]],
  [6, 1, [0, 0]],
  [8, 0, [3, 0]],
  [10, 1, [0, 0]],
];
/** Where the round keys start, and how far apart they are. */
const KEYS = { x: 170, y: 358, gap: 31 };
/** The middle of the board. It faces whoever's playing it, so to us it's upside down. */
const BOARD = p(240, 356);
function Beats({ t, build }: Shot) {
  const u = wrap(t / 1.44, 1) * 12;
  const bob = Math.abs(sin(u / 12, 1)) * 9;
  const pad = ([c, r]: [number, number]) => p(KEYS.x + c * KEYS.gap, KEYS.y + r * KEYS.gap);
  const hand = (i: 0 | 1) => {
    const mine = HITS.filter((h) => h[1] === i);
    const next = mine.findIndex((h) => h[0] > u);
    const b = mine[next < 0 ? 0 : next];
    const a = mine[wrap(mine.indexOf(b) - 1, mine.length)];
    const gone = wrap(u - a[0], 12);
    const long = wrap(b[0] - a[0], 12) || 12;
    const k = gone / long;
    const from = mid(pad(a[2]), pad(b[2]), k * k * (3 - 2 * k));
    const over = p(2 * BOARD.x - from.x, 2 * BOARD.y - from.y);
    return add(over, p(0, -12 - Math.sin(k * Math.PI) * 34));
  };
  const b = closeBy(sized(build, 92));
  const neck = p(240 + sin(u / 12, 1) * 5, 168 - bob);
  const nod = sin(u / 12, 1, 0.1) * 0.07;
  const look: Look = { ...wears('joy', C.purple, C.purple, C.purple), sleeve: 'long' };
  const trunk = backTrunk({ build: b, waist: p(240, 330), neck });
  return (
    <>
      <Back fill={C.sand} />
      <path d="M0 404Q40 396 76 406T150 412" stroke={C.cable} strokeWidth={7} fill="none" />
      <path d={box(142, 252, 196, 224, 12)} fill={C.dune} />
      <BackBody look={look} build={b} waist={p(240, 330)} neck={neck} nod={nod} face />
      {/* A KO-33: a bare board with a screen, two knobs and all those round keys. */}
      <g transform={`rotate(180 ${BOARD.x} ${BOARD.y})`}>
      <path d={box(142, 244, 196, 224, 12)} fill={C.cream} />
      <path d={box(154, 256, 172, 58, 5)} fill={C.lcd} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={164 + i * 12.8} y={299} width={9} height={7} fill={C.screen} opacity={i <= u ? 1 : 0.25} />)}
      {Array.from({ length: 3 }, (_, i) => <rect key={i} x={262 + i * 18} y={288 - bob * (1 + ((i * 2) % 3)) * 0.9} width={12} height={4 + bob * (1 + ((i * 2) % 3)) * 0.9} fill={C.screen} />)}
      {[C.yellow, C.sea, C.green].map((fill, i) => <circle key={fill} cx={KEYS.x + i * KEYS.gap} cy={KEYS.y - 30} r={7} fill={fill} />)}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${KEYS.x + 3.1 * KEYS.gap + i * 31} ${KEYS.y - 31}) rotate(${(sin(u / 12, 1, i * 0.3) * 50).toFixed(1)})`}>
          <circle r={12} fill={C.red} />
          <rect x={-1.75} y={-11} width={3.5} height={10} fill={C.cream} />
        </g>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const at = pad([i % 4, Math.floor(i / 4)]);
        const hit = HITS.some(([when, , q]) => q[0] === i % 4 && q[1] === Math.floor(i / 4) && wrap(u - when, 12) < 1.3);
        return <circle key={i} cx={at.x} cy={at.y} r={hit ? 11 : 10} fill={hit ? C.yellow : C.keys} />;
      })}
      {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={KEYS.x + 4 * KEYS.gap} cy={KEYS.y + i * KEYS.gap} r={7} fill={i === 3 ? C.red : C.orange} />)}
      </g>
      {([0, 1] as const).map((i) => {
        const from = shoulderOf(p(240, 330), neck, i ? 1 : -1, b);
        const { bend, end } = joint(from, hand(i), 104, 92, i ? -1 : 1);
        return <Sleeve key={i} from={from} elbow={bend} hand={end} look={look} build={closeBy(sized(build, 80))} out={lump(trunk)} loose hem={{ at: p(240, 244), away: p(0, 1) }} />;
      })}
    </>
  );
}

/* Coffee: in under the spout, up, all of it, and steam out of the top. */
function Coffee({ t, build }: Shot) {
  const u = wrap(t / 2.88, 1);
  const k = u * 12;
  const cup = p(through(u, [188, 300, 341, 342, 338, 250, 196, 187, 187, 187, 187, 188]), through(u, [318, 318, 322, 322, 322, 312, 236, 178, 168, 168, 250, 318]));
  const tilt = key(k, [[5.6, 0], [7, 0.85], [7.8, 1], [9.2, 1], [10, 0]]);
  const full = key(k, [[2, 0, 'flat'], [4, 1, 'flat'], [7, 1], [9, 0]]);
  const drip = k > 1.9 && k < 4.1;
  const gulp = tilt > 0.9 ? sin(t, 5) * 1.5 : 0;
  const b = closeBy(sized(build, 94));
  const waist = p(192, 348);
  const neck = p(192 + key(k, [[0, -4], [3, 8], [6, 0], [12, -4]]), 184 - tilt * 7 + gulp);
  const look: Look = { ...wears('joy', C.cream, C.cream, C.cream), sleeve: 'long' };
  const trunk = lump(backTrunk({ build: b, waist, neck }));
  const h = 62 * (1 - tilt * 0.28);
  const left = shoulderOf(waist, neck, -1, b);
  const right = shoulderOf(waist, neck, 1, b);
  const arm = joint(left, add(cup, p(-44, 0)), 88, 82, 1);
  // Drinking, the elbow goes out to the side.
  const elbow = mid(arm.bend, add(left, p(-86, -14)), key(k, [[4.8, 0], [6.3, 1], [9.4, 1], [10.6, 0]]));
  const steam = (k - 9.2) / 2.6;
  const z = sizes(b);
  return (
    <>
      <Back fill={C.red} />
      {/* The machine. */}
      <path d={box(304, 384, 158, 22, 8)} fill={C.brick} />
      <path d="M455 378Q470 380 484 392" stroke={C.dark} strokeWidth={6} fill="none" />
      <path d={box(378, 146, 80, 80, 8)} fill={C.skin} />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx={392 + (i % 4) * 17.5} cy={160 + Math.floor(i / 4) * 19} rx={7} ry={4.4} fill={C.tan} transform={`rotate(${(i * 67) % 180} ${392 + (i % 4) * 17.5} ${160 + Math.floor(i / 4) * 19})`} />
      ))}
      {/* Him, cut off straight where the counter would be. */}
      <clipPath id="st-counter">
        <rect width={W} height={348} />
      </clipPath>
      <g clipPath="url(#st-counter)">
        <Sleeve from={right} elbow={p(306, 292)} hand={p(282, 372)} look={look} build={b} out={trunk} solid={waist} />
        <BackBody look={look} build={b} waist={waist} neck={neck} nod={key(k, [[0, 0], [2, 0.08], [5, 0]])} face />
        <path d={shape([p(neck.x - 9, neck.y + 1), p(neck.x + 9, neck.y + 1), p(198, 349), p(184, 349)])} fill={C.sea} />
      </g>
      <path d={shape([{ x: 306, y: 180, r: 8 }, { x: 378, y: 180 }, { x: 378, y: 222 }, { x: 458, y: 222 }, { x: 458, y: 392, r: 8 }, { x: 306, y: 392, r: 8 }, p(306, 362), p(378, 362), p(378, 272), p(306, 272)])} fill={C.navy} />
      <path d={box(306, 328, 74, 40, 6)} fill={C.dark} />
      <path d={shape([p(322, 272), p(362, 272), { ...p(354, 288), r: 5 }, { ...p(330, 288), r: 5 }])} fill={C.dark} />
      <circle cx={342} cy={248} r={8} fill={C.yellow} />
      <path d={shape([{ x: 417, y: 300 }, { x: 399, y: 282, r: 9 }, { x: 408, y: 270, r: 8 }, { x: 417, y: 279 }, { x: 426, y: 270, r: 8 }, { x: 435, y: 282, r: 9 }])} fill={C.red} />
      {drip && <rect x={339} y={286} width={6} height={34} fill={C.skin} />}
      <ellipse cx={cup.x} cy={388 - tilt * 6} rx={28 - tilt * 9} ry={9 - tilt * 2} fill={C.brick} />
      <Sleeve from={left} elbow={elbow} hand={arm.end} look={look} build={b} out={trunk} solid={left} />
      {/* The cup: tipped up, it shows us its bottom. */}
      <g transform={`translate(${cup.x.toFixed(1)} ${cup.y.toFixed(1)})`}>
        <path d={limb([p(-26, -16), p(-48, -12), p(-46, 12), p(-26, 14)], 8, 1)} fill={C.yellow} />
        <path d={shape([p(-32, -h / 2), p(32, -h / 2), { ...p(30, h / 2), r: 7 }, { ...p(-30, h / 2), r: 7 }])} fill={C.yellow} />
        {tilt < 0.25 ? (
          <>
            <ellipse cy={-h / 2} rx={32} ry={12 * (1 - tilt * 4)} fill={C.amber} />
            <ellipse cy={-h / 2 + 3 - full * 2} rx={26 * (0.5 + full * 0.5)} ry={8 * full * (1 - tilt * 4)} fill={C.skin} />
          </>
        ) : (
          <ellipse cy={h / 2 - 7} rx={30} ry={19 * tilt} fill={C.orange} />
        )}
        <path d={shape([{ x: 0, y: 16 }, { x: -14, y: 2, r: 7 }, { x: -7, y: -7, r: 6 }, { x: 0, y: 0 }, { x: 7, y: -7, r: 6 }, { x: 14, y: 2, r: 7 }])} fill={C.red} transform={`translate(0 ${(-tilt * 16).toFixed(1)})`} />
      </g>
      {steam > 0 && steam < 1 && [[-13, 12, 0], [3, 17, 0.06], [18, 12, 0.12]].map(([x, r, late]) => {
        const s = clamp((steam - late) / 0.75);
        return <circle key={x} cx={neck.x + x + sin(s, 1) * 4} cy={neck.y - z.head * 2 - s * 50} r={r * Math.sin(Math.PI * s)} fill={C.cream} />;
      })}
    </>
  );
}

/* Design: the screen she's working on has her in it. */
const SCREEN = { x: 130, y: 105, w: 80, h: 60 };
const INTO = W / SCREEN.h;
function Designer({ u, deep, build }: { u: number; deep: number; build: Build }) {
  // One level down she's still being dragged into place.
  const here = deep === 0 ? 1 : deep === 1 ? key(u, [[0.34, 0], [0.74, 1.04, 'out'], [0.82, 1]]) : 0;
  const held = deep === 1 && u < 0.84;
  const late = held ? key(u, [[0.34, 0.5], [0.6, 0.5], [0.78, -0.16], [0.84, 0]]) : 0;
  const off = held ? 1 - clamp((u - 0.76) / 0.08) : 0;
  const origin = p(SCREEN.x + SCREEN.w / 2 - W / 2 / INTO, SCREEN.y);
  const cursor = deep === 0 ? p(308 + key(u, [[0, 0], [0.16, 60]]), 54 - key(u, [[0, 0], [0.16, 130, 'in']])) : p(308 + (1 - here) * 330, 54 - off * 14);
  const b = sized(build, 30);
  const pose: Pose = {
    hip: p(150, 206),
    neck: p(158, 138),
    arms: [[mid(p(206, 178), p(196, 196), off), mid(p(268, 176), p(196, 236), off)], [p(212, 168), mid(p(250, 180), p(210, 224), off)]],
    legs: [[p(188, 282 - off * 6), p(188, 364)], [p(134, 282), p(122, 364)]],
    nod: -0.05 + off * 0.2,
  };
  return (
    <>
      <rect x={-W} y={-W} width={W * 3} height={W * 3} fill={C.sky} />
      <path d={box(25, 22, 45, 232, 5)} fill={C.town} />
      <path d={box(21, 16, 45, 232, 5)} fill={C.cream} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={box(27, 23 + i * 37.5, 32, 32, 4)} fill={i ? C.lilac : C.navy} />
      ))}
      <path d={shape([p(37, 29), p(52, 41), p(44, 42), p(38, 48)])} fill={C.cream} />
      <path d={box(417, 128, 45, 232, 5)} fill={C.town} />
      <path d={box(413, 122, 45, 232, 5)} fill={C.cream} />
      {[C.sea, C.green, C.yellow, C.orange, C.red, C.purple].map((fill, i) => (
        <path key={fill} d={box(420, 129 + i * 37.5, 31, 31, 4)} fill={fill} />
      ))}
      {/* The desk. */}
      <path d={shape([p(92, 342), p(330, 342), p(370, 360), p(132, 360)])} fill={C.town} />
      {[128, 326].map((x) => (
        <g key={x} fill={C.navy}>
          <rect x={x - 9} y={196} width={18} height={68} />
          <rect x={x - 4} y={260} width={8} height={84} />
          <path d={shape([p(x - 32, 336), p(x - 12, 336), p(x + 44, 352), p(x + 44, 358), p(x + 22, 358), p(x - 32, 344)])} />
        </g>
      ))}
      <path d={shape([p(90, 172), p(346, 172), p(374, 190), p(374, 202), p(118, 202), p(90, 184)])} fill={C.cream} />
      <path d={shape([p(125, 168), p(214, 168), p(246, 184), p(150, 184)])} fill={C.purple} />
      <path d={box(SCREEN.x - 6, SCREEN.y - 6, SCREEN.w + 12, SCREEN.h + 13, 4)} fill={C.dark} />
      <clipPath id={`st-screen-${deep}`}>
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} />
      </clipPath>
      {deep < 3 ? (
        <g clipPath={`url(#st-screen-${deep})`}>
          <g transform={`translate(${origin.x} ${origin.y}) scale(${1 / INTO})`}>
            <Designer u={u} deep={deep + 1} build={build} />
          </g>
        </g>
      ) : (
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} fill={C.sky} />
      )}
      {here > 0 && (
        <>
          <Shadow x={324 + (1 - here) * 330} y={378} w={150} lift={off * 90} fill={C.town} />
          <g transform={`translate(${((1 - here) * 330).toFixed(1)} ${(-off * 26).toFixed(1)}) rotate(${deg(-late * 0.7)} 318 90) translate(${W} 0) scale(-1 1)`}>
            <Figure pose={pose} look={wears('bun', C.red, C.navy, C.cream)} build={b} />
          </g>
        </>
      )}
      {deep < 2 && (deep === 0 || here > 0) && (
        <path d={shape([p(0, 0), p(30, 26), p(17, 28), p(24, 43), p(16, 46), p(9, 31), p(0, 40)])} fill={C.cream} stroke={C.dark} strokeWidth={3.5} strokeLinejoin="round" transform={`translate(${cursor.x.toFixed(1)} ${cursor.y.toFixed(1)})`} />
      )}
    </>
  );
}
function Design({ t, build }: Shot) {
  const u = wrap(t / 1.92, 1);
  const k = INTO ** u;
  const s = INTO / (INTO - 1);
  const fix = p((SCREEN.x + SCREEN.w / 2 - W / 2 / INTO) * s, SCREEN.y * s);
  return (
    <g transform={`translate(${(fix.x * (1 - k)).toFixed(2)} ${(fix.y * (1 - k)).toFixed(2)}) scale(${k.toFixed(4)})`}>
      <Designer u={u} deep={0} build={build} />
    </g>
  );
}

/* Art: she's painting herself painting herself. */
const SMALL = 5.2;
const SPOT = p(253, 138);
/** A splash of paint, its brushmarks done in round ends. */
const SPLASH = (() => {
  const n = 8;
  return shape(
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * TAU;
      const r = i % 2 ? 0.84 : 1.16 + ((i * 7) % 5) * 0.02;
      return { x: 304 + Math.cos(a) * 58 * r, y: 184 + Math.sin(a) * 66 * r, r: i % 2 ? 5 : 15 };
    }),
  );
})();
function Painter({ u, deep, build }: { u: number; deep: number; build: Build }) {
  const b = sized(build, 34);
  const now = deep === 0 ? u : 0;
  const hat = deep === 0 ? 1 : deep === 1 ? key(u, [[0.5, 0], [0.64, 1.15, 'out'], [0.7, 1]]) : 0;
  // From the palette, over to the picture, dab, dab, and back out of it.
  const head = add(SPOT, p(150 / SMALL, 128 / SMALL));
  const brush = p(key(now, [[0, 236], [0.2, 244], [0.34, 262], [0.5, head.x - 4], [0.62, head.x + 5], [0.72, head.x - 2], [0.86, 232], [1, 236]]), key(now, [[0, 204], [0.2, 190], [0.34, 142], [0.5, head.y - 4], [0.62, head.y - 7], [0.72, head.y - 5], [0.86, 150], [1, 204]]));
  const hand = add(brush, p(-48, 17));
  const hip = p(156, 282);
  const neck = p(152, 198);
  const shoulder = add(neck, p(0, 12));
  const right = joint(shoulder, hand, 46, 44, 1);
  const left = joint(shoulder, p(150, 262), 44, 42, 1);
  const pose: Pose = { hip, neck, arms: [[left.bend, left.end], [right.bend, right.end]], legs: [[p(124, 340), p(108, 386)], [p(198, 334), p(200, 386)]], nod: 0.06 + sin(now, 2) * 0.05 };
  const at = add(neckOf(hip, neck, b), p(0, -b.head * (1.16 + b.neck)));
  return (
    <>
      <Shadow x={162} y={410} w={200} fill={C.plum} />
      <Shadow x={312} y={402} w={180} fill={C.plum} />
      {/* The easel. */}
      <path d={limb([p(318, 276), p(324, 388)], 16, 0)} fill={C.orange} />
      <path d={limb([p(268, 276), p(244, 402)], 17, 0)} fill={C.yellow} />
      <path d={limb([p(342, 276), p(366, 402)], 17, 0)} fill={C.yellow} />
      <rect x={256} y={336} width={98} height={12} fill={C.yellow} />
      <path d={shape([p(290, 52), p(316, 52), p(320, 92), p(286, 92)])} fill={C.yellow} />
      <path d={box(234, 92, 140, 180, 6)} fill={C.cream} />
      <path d={box(229, 268, 154, 15, 5)} fill={C.yellow} />
      <path d={SPLASH} fill={C.purple} />
      {deep < 3 && (
        <g transform={`translate(${SPOT.x} ${SPOT.y}) scale(${1 / SMALL})`}>
          <Painter u={u} deep={deep + 1} build={build} />
        </g>
      )}
      <Figure
        pose={pose}
        look={wears('bun', C.red, C.sky, C.cream, C.hair)}
        build={b}
      />
      {hat > 0 && (
        <g transform={`translate(${at.x.toFixed(1)} ${(at.y - b.head * 0.57).toFixed(1)}) rotate(-14) scale(${(hat * (sizes(b).head / 12)).toFixed(3)})`}>
          <path d="M-20 2A20 13 0 0 1 20 2Q0 8 -20 2Z" fill={C.pink} />
          <rect x={-1.5} y={-17} width={3} height={8} fill={C.pink} />
        </g>
      )}
      <ellipse cx={166} cy={256} rx={42} ry={19} fill={C.yellow} transform="rotate(10 166 256)" />
      {[[146, 250, C.red], [164, 246, C.sea], [184, 252, C.green], [178, 265, C.cream], [156, 264, C.pink]].map(([x, y, fill]) => (
        <ellipse key={fill as string} cx={x as number} cy={y as number} rx={7} ry={4.5} fill={fill as string} />
      ))}
      <path d={limb([add(hand, p(-14, 5)), add(brush, p(-16, 6))], 6, 0, 0.5)} fill={C.yellow} />
      <path d={limb([add(brush, p(-18, 7)), add(brush, p(-6, 2))], 9, 0)} fill={C.cream} />
      <path d={limb([add(brush, p(-7, 2.5)), add(brush, p(5, -2))], 11, 0, 0)} fill={C.pink} />
      <circle cx={right.end.x} cy={right.end.y} r={sizes(b).hand} fill={C.skin} />
    </>
  );
}
function Art({ t, build }: Shot) {
  const u = wrap(t / 1.44, 1);
  const k = SMALL ** u;
  const s = SMALL / (SMALL - 1);
  const show = (z: number) => `translate(${(SPOT.x * s * (1 - z)).toFixed(2)} ${(SPOT.y * s * (1 - z)).toFixed(2)}) scale(${z.toFixed(4)})`;
  return (
    <>
      <Back fill={C.cream} />
      {/* The splash we've just come in through, on its way out past the edges. */}
      <g transform={show(k * SMALL)}>
        <path d={SPLASH} fill={C.purple} />
      </g>
      <g transform={show(k)}>
        <Painter u={u} deep={0} build={build} />
      </g>
    </>
  );
}

/* Downhill: the one that came as a still, so the ride is ours. */
function Downhill({ t, build }: Shot) {
  const u = wrap(t / 2.4, 1);
  const b = sized(build, 30);
  const z = sizes(b);
  // The ground goes by, and both wheels stay on it.
  const slope = 0.32;
  const high = (x: number) => 284 + x * slope + Math.sin(((x + u * 900) * TAU) / 300) * 6;
  const [REAR, FORE, R] = [p(157, 284), p(325, 340), 48];
  const on = (x: number) => high(x) - R * 1.05;
  const pitch = Math.atan2(on(FORE.x) - on(REAR.x), FORE.x - REAR.x) - Math.atan2(FORE.y - REAR.y, FORE.x - REAR.x);
  // Arms and legs take the bumps.
  const bump = -pitch * 26;
  const crank = p(214, 316);
  const pedal = (o: number) => add(crank, turn(p(20, 0), 0.32 + sin(u, 1) * 0.12 + o));
  const hip = p(212, 190 + bump * 0.7);
  const neck = p(262, 158 + bump * 0.4);
  const shoulder = add(hip, p((neck.x - hip.x) * 0.84, (neck.y - hip.y) * 0.84));
  const arm = joint(shoulder, p(328, 224), 46, 44, -1);
  const leg = (o: number): [P, P] => {
    const q = pedal(o);
    const { bend, end } = joint(hip, p(q.x, q.y - z.foot), 64, 62, -1);
    return [bend, end];
  };
  const pose: Pose = { hip, neck, arms: [[arm.bend, arm.end], [arm.bend, arm.end]], legs: [leg(0), leg(Math.PI)], nod: 0.25 };
  const tree = (x: number, y: number, k: number) => {
    const at = wrap(x - u * 900, 900) - 200;
    return <path key={x} d={shape([{ x: -16, y: -215, r: 18 }, { x: 16, y: -215, r: 18 }, { x: 58, y: 0, r: 20 }, { x: -58, y: 0, r: 20 }])} fill={C.amber} transform={`translate(${at.toFixed(1)} ${(y + at * slope).toFixed(1)}) scale(${k})`} />;
  };
  const ground = Array.from({ length: 30 }, (_, i) => {
    const x = i * 18 - 20;
    return p(x, high(x));
  });
  const hair = [1, 2, 3].map((k) => p(-k * 13, -k * 5 + sin(u, 5, -k * 0.16) * k * 2));
  return (
    <>
      <Back fill={C.orange} />
      {tree(120, 190, 1)}
      {tree(470, 172, 0.8)}
      {tree(700, 204, 1.25)}
      <path d={`M${ground.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}L${[...ground].reverse().map((q) => `${q.x.toFixed(1)} ${(q.y + 28).toFixed(1)}`).join('L')}Z`} fill={C.skin} />
      <g transform={`translate(0 ${(on(REAR.x) - REAR.y).toFixed(1)}) rotate(${deg(pitch)} ${REAR.x} ${REAR.y})`}>
        <Figure
          pose={pose}
          look={{ ...wears('cap', C.red, C.navy, C.cream, C.yellow), tail: C.dark }}
          build={b}
          tail={hair}
          between={<Bike rear={REAR} fore={FORE} crank={crank} seat={p(214, 236)} head={p(312, 268)} bars={p(326, 232)} r={R} tube={8} colour={C.sea} rim={C.cream} dark={C.dark} roll={u * TAU * 3} pedals={0.32 + sin(u, 1) * 0.12} mud={C.skin} />}
        />
      </g>
    </>
  );
}

/* You are here: in off the street, lost, and into the map, where nobody's turned up yet. */
const SHRUNK = 8;
/** The sandy clearing on the map, where the sign is. All of this fits inside it. */
const CLEARING = p(318, 120);
/** Where he'll be standing. */
const STAND = p(100, 424);
const TREES: [x: number, y: number, r: number][] = [[190, 104, 13], [207, 96, 16], [226, 104, 12], [192, 176, 15], [208, 186, 12], [286, 70, 11], [302, 64, 13], [438, 214, 13], [424, 222, 10], [442, 120, 12], [262, 214, 11], [276, 220, 13]];
/** The park's map, on two posts. */
function Sign({ inside }: { inside?: ReactNode }) {
  return (
    <>
      <Shadow x={314} y={416} w={360} fill={C.dune} />
      {[162, 450].map((x) => <path key={x} d={box(x, 26, 18, 390, 4)} fill={C.orange} />)}
      <path d={box(172, 44, 286, 250, 3)} fill={C.green} />
      <text x={186} y={71} fill={C.cream} style={{ font: "600 19px 'Type of Joy Display', sans-serif" }}>Sitemap</text>
      {TREES.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={C.leaf} />)}
      {/* Everything's on the way round, and it all comes out at the clearing. */}
      <g stroke={C.cream} strokeWidth={9} fill="none" strokeLinejoin="round">
        <path d={`${shape([{ ...p(246, 92), r: 34 }, { ...p(428, 72), r: 30 }, { ...p(420, 234), r: 40 }, { ...p(232, 204), r: 36 }])}`} />
        <path d="M172 142C206 150 220 134 242 140M300 152C276 156 262 150 240 158M368 186C376 200 372 212 374 226M384 142C402 138 410 140 424 138" />
      </g>
      <path d={shape([{ ...p(386, 158), r: 18 }, { ...p(412, 150), r: 14 }, { ...p(414, 206), r: 18 }, { ...p(384, 212), r: 14 }])} fill={C.sky} />
      <path d={shape([{ ...p(252, 168), r: 12 }, { ...p(290, 184), r: 14 }, { ...p(282, 204), r: 10 }, { ...p(248, 196), r: 12 }])} fill={C.sky} />
      <ellipse cx={CLEARING.x + 30} cy={CLEARING.y + 30} rx={49} ry={46} fill={C.sand} stroke={C.cream} strokeWidth={7} />
      {[[262, 118, C.red], [404, 92, C.pink], [346, 212, C.red]].map(([x, y, fill]) => (
        <g key={x as number} transform={`translate(${x} ${y})`}>
          <rect x={-7} width={14} height={11} fill={C.cream} />
          <path d="M-11 1L0 -9L11 1Z" fill={fill as string} />
        </g>
      ))}
      {/* What's what. */}
      {[C.red, C.sky, C.pink, C.yellow, C.navy, C.orange].map((fill, i) => (
        <g key={i} transform={`translate(${192 + (i % 3) * 88} ${258 + Math.floor(i / 3) * 19})`}>
          <circle r={5.5} fill={fill} />
          <rect x={11} y={-2.5} width={[46, 34, 52, 38, 50, 30][i]} height={5} rx={2.5} fill={C.cream} />
        </g>
      ))}
      {inside}
    </>
  );
}
/** His steps in, near foot then far: where each one is, where it lands, and where he is when it's halfway. */
const STEPS: [from: number, to: number, mid: number][][] = [
  [[-102, -26, -64], [-26, 50, 12], [50, 126, 82]],
  [[-140, -64, -100], [-64, 12, -26], [12, 76, 47]],
];
function Lost({ f, build }: { f: number; build: Build }) {
  const b = sized(build, 41);
  const look = wears('joy', C.red, C.navy, C.cream);
  // In from the left, slowing down as he sees it. His feet stay where he puts them.
  const go = Math.min(1, f / 2.1);
  const x = lerp(-70, STAND.x, go < 0.6 ? go * 1.25 : 1 - (1 - go) ** 2 * 1.5625);
  const foot = (steps: (typeof STEPS)[number]): P => {
    const [from, to, half] = steps.find(([, , m]) => x < m + 16) ?? steps[steps.length - 1];
    const s = clamp((x - half + 16) / 30);
    return p(lerp(from, to, s * s * (3 - 2 * s)), STAND.y - Math.sin(Math.PI * s) * 20);
  };
  const feet: [P, P] = [foot(STEPS[0]), foot(STEPS[1])];
  const up = Math.max(STAND.y - feet[0].y, STAND.y - feet[1].y) / 20;
  const walking = key(f, [[1.3, 1], [2.1, 0]]);
  // He looks first, and the rest of him comes round after.
  const gaze = key(f, [[1.55, 0], [2.15, 1]]);
  const turned = key(f, [[1.7, 0], [2.4, 1]]);
  // Head one way, head the other, still scratching it. Then the pin lands: there?
  const puzzled = key(f, [[0, 0], [0.5, -0.12], [1.1, 0.12], [1.7, 0], [2.4, 0], [2.8, -0.28], [3.2, -0.28], [3.6, 0.28], [4, 0.28], [4.4, 0]]);
  const there = key(f, [[4.4, 0], [4.8, 1, 'out']]);
  const sway = puzzled * 13 * turned + there * 8 + walking * 5;
  const hip = p(x + sway * 0.2, STAND.y - 119 - up * 3);
  const neck = p(x + sway, STAND.y - 221 - up * 3 - there * 4);
  const rub = sin(f, 3.5) * key(f, [[3.9, 1], [4.2, 0]]);
  const round = key(f, [[4.1, -99], [4.7, -22]]) + puzzled * 14 + rub * 6;
  const out = key(f, [[4.1, 56], [4.7, 92]]);
  const onHip = key(f, [[1.9, 0], [2.5, 1]]);
  return (
    <>
      <Shadow x={x + 2} y={STAND.y + 4} w={150} fill={C.dune} />
      <Standing
        look={look}
        build={b}
        hip={hip}
        neck={neck}
        turned={turned}
        gaze={gaze}
        nod={puzzled + there * 0.12}
        arms={(near, far) => {
          const scratch = joint(near, add(near, turn(p(out, 0), (round * Math.PI) / 180)), 52, 50, 1);
          const swing = add(far, p((feet[0].x - x) * 0.55 * walking - 6, 88));
          const rest = joint(far, mid(swing, p(hip.x - 32, hip.y - 18), onHip), 52, 50, 1);
          return [[scratch.bend, scratch.end], [rest.bend, rest.end]];
        }}
        feet={feet}
        stride={[49, 48]}
      >
        {(head) => {
          const pop = key(f, [[0.35, 0], [0.6, 1.15, 'out'], [0.72, 1], [4.1, 1], [4.3, 0, 'in']]);
          return pop > 0 && (
            <text textAnchor="middle" fill={C.navy} transform={`translate(${(head.x + 4).toFixed(1)} ${(head.y - 44 - Math.abs(sin(f, 0.9)) * 5).toFixed(1)}) rotate(${(sin(f, 0.9) * 9).toFixed(1)}) scale(${pop.toFixed(3)})`} style={{ font: "800 46px 'Type of Joy Display', sans-serif" }}>
              ?
            </text>
          );
        }}
      </Standing>
    </>
  );
}
/** The pin stays the size it is however far in you go. */
function Pin({ at, drop = 0, size = 1 }: { at: P; drop?: number; size?: number }) {
  return (
    <g transform={`translate(${at.x.toFixed(1)} ${(at.y - drop).toFixed(1)}) scale(${size.toFixed(3)})`}>
      <path d={shape([p(-9, -14), p(9, -14), { ...p(0, 0), r: 1.5 }])} fill={C.red} />
      <path d={box(-62, -46, 124, 34, 17)} fill={C.red} />
      <text y={-23} textAnchor="middle" fill={C.cream} style={{ font: "600 17px 'Type of Joy Display', sans-serif" }}>You are here</text>
    </g>
  );
}
function YouAreHere({ t, build }: Shot) {
  const T = 7.9;
  const f = wrap(t, T);
  const e = key(f, [[5.4, 0], [T - 0.1, 1]]);
  const k = SHRUNK ** e;
  const s = SHRUNK / (SHRUNK - 1);
  const o = p(CLEARING.x * s * (1 - k), CLEARING.y * s * (1 - k));
  // It lands on the map, and it's gone before we get there.
  const drop = key(f, [[4, 300], [4.3, 0, 'in'], [4.42, 16, 'out'], [4.54, 0, 'in']]);
  const pin = key(e, [[0.3, 1], [0.5, 0, 'in']]);
  return (
    <g>
      <Back fill={C.sand} />
      <g transform={`translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${k.toFixed(4)})`}>
        <Sign
          inside={
            e > 0.2 && (
              <g transform={`translate(${CLEARING.x} ${CLEARING.y}) scale(${1 / SHRUNK})`} opacity={clamp((e - 0.2) / 0.25)}>
                <Sign />
              </g>
            )
          }
        />
        {e < 0.9 && <Lost f={f} build={build} />}
      </g>
      {f > 4 && pin > 0 && <Pin at={add(o, add(CLEARING, p(W / SHRUNK / 2, W / SHRUNK / 2)), k)} drop={drop} size={pin} />}
    </g>
  );
}

const study = (name: string, still: number, draw: SceneDef['draw'], seated = false): SceneDef => ({ name, still, draw, seated, size: W });
/* Headwind: running flat out, and getting nowhere near the fan. */
const GUSTS = [
  { y: 132, at: 0, long: 92 },
  { y: 166, at: 330, long: 70 },
  { y: 208, at: 150, long: 104 },
  { y: 262, at: 470, long: 84 },
  { y: 306, at: 250, long: 96 },
  { y: 346, at: 60, long: 72 },
];
function Headwind({ t, build }: Shot) {
  const FRAMES = 96;
  const u = wrap(t / 3.84, 1);
  const f = u * FRAMES;
  // Close, then out in a snap to see what it is, and back in.
  const near = key(f, [[0, 1], [49, 1], [53.5, 0.06, 'out'], [89, 0], [94, 1]]);
  const zoom = lerp(1.12, 1.9, near);
  // Laughing into the fan, and it stays open.
  const laugh = (at: number) => key(at, [[49, 0], [55, 1, 'out'], [84, 1], [88.5, 0]]);
  const aah = laugh(f);
  const run = u * 8;
  const b = sized(build, 31);
  const z = sizes(b);
  const ground = 396;
  const rock = sin(run, 2, 0.1);
  const hip = p(138, 284 + rock * 4);
  // The hips lead. Anything asked about a moment ago is asked in strides, once round being eight of them.
  const loose = b.follow > 0;
  const PACE = 8 / 3.84;
  const now = u * 3.84;
  const after = (lead: (run: number, f: number) => number, rate: number, give: number) => follow((s) => lead(s * PACE, wrap(s / 3.84, 1) * FRAMES), now, { rate: rate / b.follow, give });
  const lean = loose ? after((r) => 0.62 + sin(r, 1) * 0.03 + sin(r, 2, 0.1) * 0.07, 6, 0.6) : 0.62 + sin(run, 1) * 0.03;
  const neck = add(hip, turn(p(0, -62), lean));
  const shoulder = add(neck, turn(p(0, 1), lean), z.arm * 0.6);
  const leg = (o: number, back = 0): [P, P] => {
    const a = TAU * (run + o - back);
    const off = Math.max(0, -Math.sin(a + 0.35));
    const foot = p(hip.x - 8 + Math.cos(a) * 62 - off * 14, ground - z.foot - off * 62);
    const { bend, end } = joint(hip, foot, 58, 56, -1);
    return [bend, end];
  };
  const arm = (to: P, way: 1 | -1): [P, P] => {
    const { bend, end } = joint(shoulder, to, 56, 54, way);
    return [bend, end];
  };
  const flap = sin(run, 2, -0.08);
  // The far side's a little behind the near one.
  const gap = b.apart * 0.045;
  const hand = (o: number) => (loose ? after((r) => sin(r, 2, 0.1 - o), 4.2, 0.35) * 2.1 : sin(run, 2, -0.08 - o));
  const [one, two] = [hand(0), hand(gap * 3)];
  const near0 = leg(0);
  const far0 = leg(0.5 - gap);
  const pose: Pose = {
    hip,
    neck,
    arms: [arm(add(shoulder, p(-74 + one * 1.5, -66 + one * 3)), -1), arm(add(shoulder, p(99, 14 - two * 3)), 1)],
    legs: [near0, far0],
    nod: loose ? after((r, at) => 0.12 + sin(r, 2, 0.1) * 0.13 - laugh(at) * 0.3, 3.6, 0.35) : 0.12 + flap * 0.04 - aah * 0.3,
  };
  const trail = ([near0, far0] as const).map((l, i) => sub(leg(i ? 0.5 - gap : 0, 0.045)[1], l[1])) as [P, P];
  // Joined on at the waist, and the wind has the rest of it.
  const gust0 = loose ? after((r) => sin(r, 2, 0.1), 5, 0.4) : 0;
  const blown = loose ? Array.from({ length: 13 }, (_, i) => turn(p(-i * 4.6, Math.sin(TAU * (i / 13 - run * 2)) * i * 0.42), 0.14 + gust0 * 0.12)) : undefined;
  const chest = p(178, 236);
  const fan = p(392, 212);
  const gust = ({ y, at, long }: (typeof GUSTS)[number]) => {
    const from = 520 - wrap(at + u * 7 * 660, 660);
    const dash = (a: number, c: number) => {
      const end = Math.min(c, 334);
      return a < end && <path key={a} d={`M${a.toFixed(1)} ${y}H${end.toFixed(1)}`} />;
    };
    return [dash(from, from + long), dash(from + long + 16, from + long + 24)];
  };
  return (
    <>
      <Back fill={C.sea} />
      <g transform={`translate(${lerp(156, 212, near).toFixed(1)} ${lerp(197, 214, near).toFixed(1)}) scale(${zoom.toFixed(3)}) translate(${-chest.x} ${-chest.y})`}>
        <Shadow x={hip.x} y={ground + 2} w={120} lift={Math.max(0, rock) * 40} fill={C.deep} />
        <ellipse cx={fan.x} cy={ground + 2} rx={46} ry={8} fill={C.deep} />
        <g stroke={C.sky} strokeWidth={5} strokeLinecap="round" fill="none">
          {GUSTS.map((g, i) => <g key={i}>{gust(g)}</g>)}
        </g>
        <path d={box(fan.x - 4, fan.y + 30, 8, 90)} fill={C.cream} />
        <path d={box(fan.x - 7, fan.y + 104, 14, 78, 4)} fill={C.red} />
        <path d={box(fan.x - 28, ground - 10, 56, 11, 5)} fill={C.red} />
        <circle cx={fan.x} cy={fan.y} r={46} fill={C.cream} />
        <ellipse cx={fan.x - 7} cy={fan.y} rx={31} ry={36} fill={C.navy} />
        <g transform={`translate(${fan.x - 7} ${fan.y}) scale(0.86 1) rotate(${(-u * 360 * (26 / 3)).toFixed(1)})`}>
          {[0, 120, 240].map((a) => <path key={a} d={shape([p(-3, 0), { ...p(-10, -30), r: 9 }, { ...p(10, -30), r: 9 }, p(3, 0)])} transform={`rotate(${a})`} fill={C.red} />)}
          <circle r={6.5} fill={C.cream} />
        </g>
        <Figure pose={pose} look={wears('joy', C.pink, C.navy, C.cream)} build={b} aah={aah} trail={trail} flap={blown} />
      </g>
    </>
  );
}

export const STUDIES: SceneDef[] = [
  study('You are here', 5.2, YouAreHere),
  study('Headwind', 2.8, Headwind),
  study('Art', 0, Art),
  study('Coffee', 0, Coffee),
  study('Design', 0, Design),
  study('Making beats', 0, Beats),
  study('Record collecting', 0.4, Records),
  study('Ultimate frisbee', 0, Frisbee),
  study('Working out', 0.3, Workout, true),
  study('Extreme sports', 0, Downhill, true),
  study('Yoga', 0, Yoga),
  study('Ziplining', 0, Zip, true),
];
