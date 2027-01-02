import type { ReactNode } from 'react';
import { Shadow, type Build } from './figure';
import { C } from './palettes';
import { Standing } from './rig';
import { wears } from './scenes';
import { add, clamp, joint, lerp, mid, shape, turn, type P } from './shapes';
import { key } from './timing';

const W = 480;
const p = (x: number, y: number): P => ({ x, y });
const sin = (u: number, n = 1) => Math.sin(Math.PI * 2 * u * n);
const box = (x: number, y: number, w: number, h: number, r = 0) => shape([{ x, y, r }, { x: x + w, y, r }, { x: x + w, y: y + h, r }, { x, y: y + h, r }]);
const sized = (b: Build, thick: number): Build => ({ ...b, thick: (thick * b.thick) / 58, head: (thick * 0.36 * b.head) / 18 });

/* You are here: in off the street, lost, and into the map, where nobody's turned up yet. */
const SHRUNK = 8;
/** How much of it shows, past its own square: a page is wider or taller than that. */
export type Seen = { x0: number; x1: number; y0: number; y1: number };
const SQUARE: Seen = { x0: 0, x1: W, y0: 0, y1: W };
/** The sandy clearing on the map, where the sign is. All of this fits inside it. */
const CLEARING = p(318, 120);
/** Where he'll be standing. */
const STAND = p(100, 424);
const TREES: [x: number, y: number, r: number][] = [[190, 104, 13], [207, 96, 16], [226, 104, 12], [192, 176, 15], [208, 186, 12], [286, 70, 11], [302, 64, 13], [438, 214, 13], [424, 222, 10], [442, 120, 12], [262, 214, 11], [276, 220, 13]];
/** The park's map, on two posts. The clearing opens up as you go in, until it's all there is to see. */
function Sign({ inside, open = 0, seen = SQUARE }: { inside?: ReactNode; open?: number; seen?: Seen }) {
  const at = (v: number, from: number) => from + v / SHRUNK;
  const clearing = {
    cx: lerp(CLEARING.x + 30, at((seen.x0 + seen.x1) / 2, CLEARING.x), open),
    cy: lerp(CLEARING.y + 30, at((seen.y0 + seen.y1) / 2, CLEARING.y), open),
    rx: lerp(49, Math.max(49, ((seen.x1 - seen.x0) / SHRUNK) * 0.74), open),
    ry: lerp(46, Math.max(46, ((seen.y1 - seen.y0) / SHRUNK) * 0.74), open),
  };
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
      <ellipse {...clearing} fill={C.sand} stroke={C.cream} strokeWidth={7} />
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
const T = 7.9;
export function Sitemap({ t, build, seen }: { t: number; build: Build; seen?: Seen }) {
  const f = t % T;
  const e = key(f, [[5.4, 0], [T - 0.1, 1]]);
  const k = SHRUNK ** e;
  const s = SHRUNK / (SHRUNK - 1);
  const o = p(CLEARING.x * s * (1 - k), CLEARING.y * s * (1 - k));
  // It lands on the map, and it's gone before we get there.
  const drop = key(f, [[4, 300], [4.3, 0, 'in'], [4.42, 16, 'out'], [4.54, 0, 'in']]);
  const pin = key(e, [[0.3, 1], [0.5, 0, 'in']]);
  return (
    <g>
      <g transform={`translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) scale(${k.toFixed(4)})`}>
        <Sign
          seen={seen}
          open={seen && key(e, [[0.3, 0], [0.9, 1]])}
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
