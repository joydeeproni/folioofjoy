'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Pace } from './dials';
import { BackBody, BackLeg, backTrunk, shoulderOf, Sleeve } from './back';
import { Bike } from './bike';
import { Figure, limbLine, moved, Shadow, sizes, type Build, type Look, type Pose } from './figure';
import { C, worn, type Tint } from './palettes';
import { add, clamp, drawn, joint, limb, lump, mid, shape, skin, turn, type P } from './shapes';
import { key, ring } from './timing';

// Each scene is set the same way. One colour fills it. Whatever isn't the story is one
// step deeper of that colour, and the only ground is a shadow. People and the one thing
// they're busy with get the other colours, the ones those things really are, and nothing
// touches its own colour.
// Things are the size they are in life, and move the way they would. One small thing
// happens, and it starts again.

const S = 800;
const p = (x: number, y: number): P => ({ x, y });
const TAU = Math.PI * 2;
const wave = (t: number, n: number, off = 0) => Math.sin(TAU * (t * n + off));
const wrap = (x: number, by: number) => ((x % by) + by) % by;
const box = (x: number, y: number, w: number, h: number, r = 0) => shape([{ x, y, r }, { x: x + w, y, r }, { x: x + w, y: y + h, r }, { x, y: y + h, r }]);
const deg = (a: number) => ((a * 180) / Math.PI).toFixed(1);

/** What someone's wearing. */
export const wears = (head: Look['head'], top: string, legs: string, shoes: string, hair = C.hair, skin = C.skin): Look => ({ head, skin: head === 'crt' ? C.cream : skin, hair, screen: C.screen, hands: skin, top, legs, shoes });

export type Shot = { t: number; build: Build };
export type SceneDef = { name: string; /** How big its square is drawn. */ size?: number; /** And how tall, if it isn't square. */ tall?: number; /** The moment to show when nothing may move. */ still: number; /** They're sitting or lying down, so they have that body. */ seated?: boolean; draw: (shot: Shot) => ReactNode };

/* Three boys in the grass with a tape player. One turns it up, and the other two can't lie still. */

const BEAT = 0.5;

/** The tape player. `thump` is how far its speakers are out. */
export function Player({ thump }: { thump: number }) {
  return (
    <>
      {/* The handle turns on two lugs, and the whole thing stands on feet. */}
      <path d={limb([p(-118, -176), p(-118, -222), p(118, -222), p(118, -176)], 20, 0.9)} fill={C.dark} />
      {[-118, 118].map((x) => (
        <path key={x} d={box(x - 19, -192, 38, 30, 7)} fill={C.dark} />
      ))}
      {[-122, 122].map((x) => (
        <path key={x} d={box(x - 24, -20, 48, 20, 6)} fill={C.dark} />
      ))}
      <path d={box(-62, -188, 44, 24, 5)} fill={C.cream} />
      <path d={box(-170, -178, 340, 168, 24)} fill={C.red} />
      {[-98, 98].map((x) => (
        <g key={x} transform={`translate(${x} -86)`}>
          <circle r={58} fill={C.dark} />
          <circle r={36 + thump * 11} fill={C.cream} />
          <circle r={12 + thump * 4} fill={C.dark} />
        </g>
      ))}
      <path d={box(-29, -122, 58, 42, 7)} fill={C.yellow} />
      {[-12, 12].map((x) => (
        <circle key={x} cx={x} cy={-101} r={6.5} fill={C.dark} />
      ))}
      <path d={box(-29, -68, 58, 14, 5)} fill={C.cream} />
    </>
  );
}

export const TUFT = 'M-20 0Q-20 -24 -32 -36Q-8 -30 -6 0ZM-9 0Q-10 -38 2 -58Q12 -34 9 0ZM6 0Q8 -26 32 -34Q22 -18 20 0Z';

/** What the three of them are going along with. */
export type Groove = { /** Keeping time, 0 to 1 on every beat. */ tap: number; /** Side to side, -1 to 1 over two beats. */ nod: number; loud: number; /** The hand going to the volume, 0 to 1, and turning it. */ reach: number; twist: number; /** Heels in the air, for one and then the other. */ heel: (off: number) => number };
/** Three boys lying about: one flat on his back, one leaning back on his hands, one on his elbows by the player. */
export function lazing(full: Build, { tap, nod, loud, reach, twist, heel }: Groove) {
  // Slimmer and longer than the others: lying down, you need to see daylight between the limbs, and a head clear of its arm.
  const build: Build = { ...full, thick: full.thick * 0.74, head: full.head * 1.25, height: Math.max(1, full.height), arms: Math.min(1, full.arms), neck: Math.max(0, full.neck), belly: 0 };
  const z = sizes(build);
  const low = z.torso / 2;
  const ground = -z.arm / 2;
  // Flat on his back with both arms stretched out past his head, knees up, one leg over the other and that foot keeping time.
  const sway = loud * nod * 6;
  const flat: Pose = {
    hip: p(250, -low),
    neck: p(136, -low - 20),
    arms: [[p(92, ground - 12), p(36, ground)], [p(92, ground - 16), p(28, ground - 2)]],
    legs: [[p(330 + sway, -134), p(402 + sway, -74 - tap * (4 + loud * 16))], [p(306 + sway, -116), p(350, -z.foot)]],
    nod: -1.1 + nod * (0.04 + loud * 0.12),
  };
  // Leaning back on his hands with his legs out, and his head going.
  const lean = loud * nod * 0.05;
  const back = add(p(232, -low), turn(p(0, -116), -0.56 + lean));
  const shoulder = add(back, turn(p(0, 1), -0.56 + lean), z.arm * 0.6);
  const prop = (x: number): [P, P] => {
    const { bend, end } = joint(shoulder, p(x, ground), 56, 54, 1);
    return [bend, end];
  };
  const lounge: Pose = {
    hip: p(232, -low),
    neck: back,
    arms: [prop(112), prop(130)],
    legs: [[p(296, -100 - loud * tap * 4), p(340, -z.foot)], [p(312, -z.leg / 2), p(392, -z.leg / 2)]],
    nod: -0.2 + nod * (0.06 + loud * 0.22),
  };
  // On his front, up on two straight arms, heels going, and now and then a hand out to the volume.
  const shin = (off: number): [P, P] => {
    const knee = p(150, -z.leg / 2);
    const a = (off ? -0.75 : -1.05) + heel(off) * (0.16 + loud * 0.16);
    return [knee, add(knee, { x: Math.sin(a), y: -Math.cos(a) }, 76)];
  };
  const dial: Pose = {
    hip: p(250, -low),
    neck: p(352, -low - 60),
    arms: [[mid(p(384, -44), p(420, -62), reach), mid(p(410, -12), p(480 + twist, -84), reach)], [p(400, -42), p(428, -12)]],
    legs: [shin(0), shin(0.5)],
    nod: 0.4 + nod * (0.04 + loud * 0.1),
  };
  const boy = (pose: Pose, look: Look, at: P, flip: 1 | -1, pillow = false) => (
    <g transform={`translate(${at.x} ${at.y}) scale(${0.94 * flip} 0.94) translate(-250 0)`}>
      <Shadow x={246} y={2} w={390} fill={C.shade} />
      <Figure pose={pose} look={look} build={pillow ? { ...build, spine: 0, neck: -0.15 } : build} pillow={pillow} />
    </g>
  );
  return {
    flat: (at: P) => boy(flat, wears('joy', C.yellow, C.navy, C.cream), at, 1, true),
    lounge: (at: P) => boy(lounge, wears('joy', C.pink, C.cream, C.dark, C.orange, C.tan), at, -1),
    dial: (at: P) => boy(dial, wears('cap', C.cream, C.purple, C.yellow, C.red), at, 1),
  };
}

function Grass({ t, build }: Shot) {
  const u = wrap(t, BEAT * 16);
  const loud = key(u, [[2.3, 0], [2.7, 1], [6.4, 1], [7.6, 0]]);
  const boys = lazing(build, {
    loud,
    tap: Math.abs(Math.sin((Math.PI * u) / BEAT)),
    nod: wave(u, 1 / (BEAT * 2)),
    reach: key(u, [[1.3, 0], [1.9, 1], [2.6, 1], [3.2, 0]]),
    twist: Math.sin(clamp((u - 2) / 0.6) * Math.PI * 2) * 4,
    heel: (off) => wave(u, 1 / (BEAT * 4), off),
  });
  return (
    <>
      <rect width={S} height={S} fill={C.green} />
      {[[84, 440, 0.62], [716, 236, 0.5], [420, 470, 0.56], [330, 128, 0.46], [96, 690, 0.7], [736, 560, 0.6], [560, 120, 0.42]].map(([x, y, k], i) => (
        <path key={i} d={TUFT} fill={C.leaf} transform={`translate(${x} ${y}) scale(${k}) skewX(${(wave(t, 0.25, x / 300) * 5).toFixed(1)})`} />
      ))}
      {boys.flat(p(262, 290))}
      {boys.lounge(p(560, 462))}
      <g transform="translate(594 652) scale(0.4)">
        <Shadow x={0} y={2} w={440} fill={C.shade} />
        <Player thump={(1 - wrap(u, BEAT) / BEAT) ** 2 * (0.35 + loud * 0.9)} />
      </g>
      {boys.dial(p(300, 652))}
    </>
  );
}

/* Two on the beach, one ice cream, and a gull who's seen it. */

function Gull({ flap }: { flap: number }) {
  const wing = (x: number, k: number) => {
    const end = p(x + 46, -flap * 96 * k);
    return (
      <>
        <path d={shape([p(x - 26, 2), { ...end, r: 7 }, p(x + 34, 4)])} fill={C.cream} />
        <path d={shape([add(end, { x: -20, y: flap * 27 * k }), { ...end, r: 6 }, add(end, { x: -3, y: flap * 28 * k })])} fill={C.dark} />
      </>
    );
  };
  return (
    <>
      {wing(8, 0.8)}
      <path d={shape([p(-50, -14), p(-50, -3), p(-72, -3)])} fill={C.orange} />
      <path d={shape([{ x: -54, y: -24, r: 15 }, { x: -18, y: -24, r: 30 }, { x: 52, y: -6 }, { x: 62, y: 8 }, { x: 6, y: 26, r: 30 }, { x: -40, y: 22, r: 30 }])} fill={C.cream} />
      {wing(-4, 1)}
    </>
  );
}

function Cone() {
  return (
    <>
      <path d={shape([p(-15, -30), p(15, -30), { ...p(0, 18), r: 4 }])} fill={C.orange} />
      <circle cy={-40} r={19} fill={C.pink} />
      <circle cy={-64} r={14} fill={C.cream} />
    </>
  );
}

function Beach({ t, build }: Shot) {
  const joy = wears('joy', C.cream, C.navy, C.cream);
  const friend = wears('crt', C.pink, C.purple, C.dark, C.hair, C.tan);
  const z = sizes(build);
  const T = 7.2;
  const u = wrap(t, T);
  const GRAB = 1.5;
  const K = 1.24;
  const SAND = 560;
  // Gone. Slump, lean in, and find another one.
  const slump = key(u, [[GRAB + 0.7, 0], [GRAB + 1.4, 1], [5, 1], [5.7, 0]]);
  const lean = key(u, [[2.9, 0], [3.6, 1], [4.7, 1], [5.3, 0]]);
  const start = ring(u - GRAB, 2, 4) * 0.12;
  const breath = wave(t, 0.3) * 1.5;
  const one = { waist: p(248, SAND - 42), neck: p(248 + lean * 8, SAND - 144 - breath) };
  const two = { waist: p(372, SAND - 42), neck: p(372 - lean * 18, SAND - 142 - breath + slump * 10 - key(u, [[GRAB, 0], [GRAB + 0.25, 6, 'out'], [GRAB + 0.9, 0]])) };
  const a = shoulderOf(one.waist, one.neck, 1, build);
  const b = shoulderOf(two.waist, two.neck, 1, build);
  const prop = shoulderOf(one.waist, one.neck, -1, build);
  // Up with the cone, a grab at thin air, then down into the cool box for the next.
  const raise = key(u, [[GRAB, 1], [GRAB + 0.25, 1.2, 'out'], [GRAB + 0.9, 1.15], [GRAB + 1.5, 0], [5, 0], [5.7, 1]]);
  const held = u < GRAB || u > 5;
  const reach = mid(p(62, 84), p(60, -40), raise);
  const arm = joint(b, add(b, reach), 54, 52, 1);
  const hand = arm.end;
  const mouth = add(b, p(60, -40));
  const cone = p(mouth.x * K, mouth.y * K - 6);
  const q = (u - 0.3) / 2.7;
  const g = (GRAB - 0.3) / 2.7;
  const gull = p(cone.x + 48 - (q - g) * 1050, cone.y - 30 - (q < g ? ((g - q) / g) ** 2 * 220 : (0.5 * ((q - g) / (1 - g)) + 0.5 * ((q - g) / (1 - g)) ** 2) * 420));
  const look = key(u, [[0.9, 0], [1.3, 0.22], [GRAB + 0.1, 0.26], [GRAB + 1.1, -0.34], [2.9, -0.1], [3.6, -0.28], [4.7, -0.28], [5.2, 0.24], [5.8, 0]]);
  const sit = (x: number, who: Look) => {
    const half = z.torso / 2;
    return <path d={shape([p(x - half, SAND - 44), p(x + half, SAND - 44), { ...p(x + 88, SAND - 34), r: 24 }, { ...p(x + 84, SAND + 8), r: 22 }, { ...p(x - 84, SAND + 8), r: 22 }, { ...p(x - 88, SAND - 34), r: 24 }])} fill={who.legs} />;
  };
  const tide = wave(t, 0.2) * 8;
  const [mine, theirs] = [lump(backTrunk({ build, ...one })), lump(backTrunk({ build, ...two }))];
  return (
    <>
      <rect width={S} height={S} fill={C.sand} />
      <clipPath id="sl-horizon">
        <rect width={S} height={380} />
      </clipPath>
      <circle cx={400} cy={338 + lean * 16} r={178} fill={C.red} clipPath="url(#sl-horizon)" />
      {/* The sea is a cut-out, scalloped where it comes in. */}
      <path d={`M${-200 - wrap(t * 14, 100)} 372V${474 + tide}${'a50 24 0 0 0 100 0'.repeat(12)}V372Z`} fill={C.sea} />
      <g transform={`scale(${K})`}>
        <path d={shape([p(126, SAND - 10), p(546, SAND - 10), p(576, SAND + 42), p(96, SAND + 42)])} fill={C.dune} />
        <path d={shape([p(126, SAND - 16), p(546, SAND - 16), p(576, SAND + 32), p(96, SAND + 32)])} fill={C.red} />
        {sit(two.waist.x, friend)}
        {sit(one.waist.x, joy)}
        <BackBody look={friend} build={build} {...two} nod={look + start} />
        <BackBody look={joy} build={build} {...one} nod={lean * 0.2 + key(u, [[GRAB + 0.1, 0], [GRAB + 0.5, 0.2], [GRAB + 1.1, -0.28], [2.9, 0]])} />
        <Sleeve from={prop} elbow={add(prop, p(-40, 50))} hand={add(prop, p(-62, 102))} look={joy} build={build} out={mine} />
        <Sleeve from={a} elbow={add(a, p(50, 40))} hand={p(two.waist.x + 16, two.waist.y - 34 + breath + lean * wave(u, 1.4) * 3)} look={joy} build={build} out={mine} />
        {held && (
          <g transform={`translate(${(hand.x + 2).toFixed(1)} ${(hand.y - 21).toFixed(1)}) rotate(${deg(start)}) scale(${0.56})`}>
            <Cone />
          </g>
        )}
        <Sleeve from={b} elbow={arm.bend} hand={hand} look={friend} build={build} out={theirs} />
        <path d={box(458, SAND - 40, 74, 52, 7)} fill={C.cream} />
        <path d={box(458, SAND - 26, 74, 12)} fill={C.sea} />
      </g>
      {q > 0 && q < 1 && (
        <g transform={`translate(${gull.x.toFixed(1)} ${gull.y.toFixed(1)}) rotate(${(key(q, [[0, -16], [g, 0], [1, 14]])).toFixed(1)}) scale(0.78)`}>
          {q > g && (
            <g transform="translate(-62 34) rotate(10) scale(0.9)">
              <Cone />
            </g>
          )}
          <Gull flap={q > g ? wave(u, 3) : 0.55 + wave(u, 1) * 0.2} />
        </g>
      )}
    </>
  );
}

/* Across town with a dog in the basket, ears out in the wind. */

const TOWN: [w: number, h: number, roof: 'flat' | 'gable' | 'step' | 'dome' | 'spire' | 'round'][] = [
  [176, 310, 'gable'],
  [148, 388, 'step'],
  [202, 232, 'flat'],
  [124, 418, 'spire'],
  [216, 264, 'flat'],
  [256, 326, 'dome'],
  [162, 356, 'gable'],
  [148, 294, 'step'],
  [135, 465, 'round'],
  [202, 248, 'flat'],
];
const GAP = 30;
const LONG = TOWN.reduce((n, [w]) => n + w + GAP, 0);

function Town({ shift, base, fill, glass }: { shift: number; base: number; fill: string; glass: string }) {
  let x = -wrap(shift, LONG);
  return (
    <>
      {[...TOWN, ...TOWN].map(([w, h, roof], i) => {
        const at = x;
        x += w + GAP;
        if (at > S || at + w < 0) return null;
        const c = w / 2;
        const top = {
          flat: '',
          gable: `M0 1L${c} ${-w * 0.6}L${w} 1Z`,
          step: `M0 1V-20H${w * 0.2}V-42H${w * 0.38}V-64H${w * 0.62}V-42H${w * 0.8}V-20H${w}V1Z`,
          dome: `M${w * 0.08} 1A${w * 0.42} ${w * 0.42} 0 0 1 ${w * 0.92} 1ZM${c - 5} ${-w * 0.4 - 44}H${c + 5}V${-w * 0.4}H${c - 5}Z`,
          spire: `M0 1L${c - 4} -150H${c + 4}L${w} 1Z`,
          round: `M0 1A${c} ${c} 0 0 1 ${w} 1Z`,
        }[roof];
        const floors = Math.floor((h - 40) / 64);
        return (
          <g key={i} transform={`translate(${at.toFixed(1)} ${base - h})`}>
            <path d={`M0 0H${w}V${h}H0Z${top}`} fill={fill} />
            {Array.from({ length: floors * 2 }, (_, k) => ((i * 3 + k * 5) % 3 ? null : <rect key={k} x={c - 34 + (k % 2) * 48} y={34 + Math.floor(k / 2) * 64} width={20} height={30} fill={glass} />))}
          </g>
        );
      })}
    </>
  );
}

function City({ t, build }: Shot) {
  const z = sizes(build);
  const who = wears('bun', C.red, C.navy, C.cream);
  const SPEED = 330;
  const K = 1.24;
  const ROAD = 556;
  const MID = 392;
  const R = 76;
  const [REAR, FORE] = [-124, 138];
  // Cobbles: just enough to feel.
  const shake = (wave(t, 3.1) + wave(t, 4.7, 0.3)) * 0.9;
  const hub = ROAD - R;
  const crank = p(0, hub + 8);
  const roll = (t * SPEED) / K / R;
  const pedal = (o: number) => add(crank, turn(p(32, 0), roll * 0.5 + o));
  const bob = Math.sin(roll) * 2.5;
  const hip = p(-54, ROAD - 232 + bob);
  const lean = 0.4 + bob * 0.006;
  const neck = add(hip, turn(p(0, -122), lean));
  const shoulder = add(neck, turn(p(0, 1), lean), z.arm * 0.6);
  const leg = (o: number, seat: number): [P, P] => {
    const foot = pedal(o);
    const { bend, end } = joint(add(hip, p(seat, 0)), p(foot.x, foot.y - z.foot), 82, 80, -1);
    return [bend, end];
  };
  const arm = joint(shoulder, p(98, ROAD - 232), 70, 68, -1);
  const pose: Pose = { hip, neck, arms: [[arm.bend, arm.end], [arm.bend, arm.end]], legs: [leg(0, -12), leg(Math.PI, 12)], nod: 0.12 + bob * 0.02 };
  const scarf = [1, 2, 3, 4].map((k) => p(-k * 25, 2 - k * 6 + wave(t, 1.6, -k * 0.18) * k * 5));
  // Nose up for a good sniff, then a shake of the head.
  const v = wrap(t, 5);
  const sniff = key(v, [[0.6, 0], [1.1, -0.34], [2.1, -0.34], [2.6, 0]]) + (v > 1.2 && v < 2 ? wave(v, 3) * 0.03 : 0);
  const shaking = key(v, [[3.1, 0], [3.25, 1], [3.8, 1], [4.1, 0]]) * wave(v, 5);
  const ears = 0.75 + wave(t, 2.2) * 0.14 + shaking * 0.8;
  return (
    <>
      <rect width={S} height={S} fill={C.sky} />
      <circle cx={648} cy={150} r={72} fill={C.yellow} />
      <Town shift={t * 48} base={622} fill={C.block} glass={C.glass} />
      <Shadow x={MID + 8} y={ROAD * K + 2} w={560} fill={C.town} />
      <g transform={`translate(${MID} ${shake.toFixed(1)}) scale(${K})`}>
        <Figure
          pose={pose}
          look={who}
          build={build}
          scarf={{ steps: scarf, fill: C.pink }}
          between={
            <Bike rear={p(REAR, hub)} fore={p(FORE, hub)} crank={crank} seat={p(-46, ROAD - 176)} head={p(98, ROAD - 190)} bars={p(84, ROAD - 232)} r={R} tube={12} colour={C.yellow} rim={C.cream} dark={C.dark} roll={roll} pedals={roll * 0.5}>
              <g transform={`translate(154 ${ROAD - 252 + shake}) rotate(${deg(sniff + shaking * 0.12)} 0 20) scale(0.74)`}>
                <path d={limb([p(0, 62), p(0, 4)], 44, 1, 0.45)} fill={C.cream} />
                <path d={shape([{ ...p(-22, -28), r: 20 }, { ...p(14, -28), r: 16 }, p(18, -12), { ...p(46, -10), r: 8 }, { ...p(46, 10), r: 9 }, { ...p(-22, 14), r: 14 }])} fill={C.cream} />
                <circle cx={44} cy={-8} r={6.5} fill={C.dark} />
                <path d={limb([p(-8, -18), add(p(-8, -18), turn(p(-4, 36), ears))], 17, 0, 0.5)} fill={C.tan} />
              </g>
              <path d={limb([p(100, ROAD - 196), p(130, ROAD - 196)], 9, 0, 0.5)} fill={C.dark} />
              <path d={shape([p(114, ROAD - 224), p(196, ROAD - 224), { ...p(186, ROAD - 174), r: 12 }, { ...p(124, ROAD - 174), r: 12 }])} fill={C.orange} />
              <path d={box(109, ROAD - 230, 92, 12, 6)} fill={C.tan} />
            </Bike>
          }
        />
      </g>
    </>
  );
}

/* Dancing with a glass of wine: hips first, and not a drop spilled. */

function Dance({ t, build }: Shot) {
  const joy = wears('joy', C.yellow, C.sea, C.cream);
  const z = sizes(build);
  const T = 4.2;
  const BEATS = 8;
  const beat = wrap((t / T) * BEATS, BEATS);
  // Three slow ones, a quick shake, one big bump, and hold it.
  const sway = (off = 0) => {
    const b = wrap(beat + off, BEATS);
    const quick = key(b, [[3, 0], [3.4, 1], [5.4, 1], [5.7, 0]]);
    const slow = key(b, [[0, 1], [2.7, 1], [3.3, 0], [7.2, 0], [8, 1]]);
    const bump = key(b, [[5.5, 0], [6, -1], [6.22, 1.25, 'out'], [6.6, 1, 'soft'], [7.4, 1], [8, 0]]);
    return Math.sin(Math.PI * b) * 30 * slow + Math.sin(Math.PI * 4 * b) * 15 * quick + bump * 34;
  };
  const s = sway();
  const late = sway(-0.13);
  const quick = key(beat, [[3, 0], [3.4, 1], [5.4, 1], [5.7, 0]]);
  const dip = Math.abs(s) * 0.2 + quick * 20 + key(beat, [[5.5, 0], [6, 22], [6.3, 0, 'out'], [8, 0]]);
  const K = 1.28;
  const FLOOR = 552;
  const X = S / 2 / K;
  const half = z.torso / 2;
  const tip = s * 0.0075;
  const hip = p(X + s, FLOOR - 166 + dip);
  const at = (x: number, y: number) => add(hip, turn(p(x, y), tip));
  const waist = at(0, -22);
  const neck = p(X - s * 0.36, FLOOR - 290 + dip * 0.9);
  const seats = [at(-25, 6), at(25, 6)];
  const ankles = [-1, 1].map((out) => p(X + out * 54, FLOOR - z.foot * 0.8 - Math.max(0, -out * s) * 0.34));
  const knees = ankles.map((ankle, i) => joint(seats[i], ankle, 70, 68, i ? -1 : 1).bend);
  const l = shoulderOf(waist, neck, -1, build);
  const r = shoulderOf(waist, neck, 1, build);
  const low = moved(waist, neck, build);
  const glass = add(p(X + 104 - s * 0.24, FLOOR - 340 + dip * 0.4), low);
  const raised = joint(r, glass, 62, 60, -1);
  const free = joint(l, add(p(X - 112 - s * 0.5, FLOOR - 300 + s * 0.9 - quick * 20 + wave(t, 3.8) * quick * 8), low), 60, 58, 1);
  const slosh = clamp(-s * 0.005, -0.15, 0.15);
  const lag = (late - s) * 0.46;
  const drop = Math.abs(late - s) * 0.14;
  // Each half of them is one skin, from the belt round to the thigh.
  const cheek = (out: -1 | 1) => {
    const i = out > 0 ? 1 : 0;
    const low = { ...add(at(out * 26, 14), p(lag, drop)), r: 33 };
    return skin([{ ...at(0, -24), r: 0.1 }, { ...at(out * half * 0.97, -24), r: 0.1 }, low, { ...limbLine(seats[i], knees[i], ankles[i], build, 'leg')[6], r: z.leg * 0.4 }]);
  };
  const cheeks = [cheek(-1), cheek(1)];
  const legs = ([0, 1] as const).map((i) => ({ seat: seats[i], knee: knees[i], ankle: ankles[i], build }));
  const trunk = lump(backTrunk({ build, waist, neck, tip }));
  const pocket = (x: number) => shape([at(x - 12 + lag, -7), at(x + 12 + lag, -7), at(x + 12 + lag, 11), at(x + lag, 20), at(x - 12 + lag, 11)]);
  const seam = [at(0, -24), at(lag * 0.8, 14), at(lag, 49)];
  return (
    <>
      <rect width={S} height={S} fill={C.rose} />
      {/* A mirror ball, keeping out of it. */}
      <g transform="translate(168 0)">
        <rect x={-3} width={6} height={90} fill={C.ball} />
        <clipPath id="sl-ball">
          <circle cy={146} r={62} />
        </clipPath>
        <circle cy={146} r={62} fill={C.ball} />
        <g clipPath="url(#sl-ball)">
          {Array.from({ length: 5 }, (_, row) => Array.from({ length: 6 }, (_, k) => ((k + row) % 2 ? null : <rect key={`${row}-${k}`} x={wrap(k * 28 + t * 24, 168) - 84} y={90 + row * 26} width={15} height={13} fill={C.rose} />)))}
        </g>
      </g>
      <g transform={`scale(${K})`}>
        <Shadow x={X + s * 0.3} y={FLOOR} w={250} fill={C.petal} />
        {legs.map((leg, i) => <BackLeg key={i} {...leg} look={joy} trunk={cheeks[i]} other={i ? legs[0] : undefined} waist={waist} tip={tip} />)}
        <path d={drawn(...cheeks)} fill={joy.legs} />
        <path d={`M${seam.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}`} stroke={C.rose} strokeWidth={4} fill="none" />
        <path d={pocket(-28)} fill={joy.top} />
        <path d={pocket(28)} fill={joy.top} />
        <BackBody look={joy} build={build} waist={waist} neck={neck} tip={tip} nod={s * 0.01 + wave(t, 3.8) * quick * 0.12} />
        <Sleeve from={l} elbow={free.bend} hand={free.end} look={joy} build={build} out={trunk} />
        <g transform={`translate(${raised.end.x.toFixed(1)} ${raised.end.y.toFixed(1)}) rotate(${deg(slosh)}) scale(0.68)`}>
          <path d="M-24 -88H24V-66C24 -50 12 -43 4 -41Q2.5 -40 2.5 -36V-4Q3 2 16 4V9H-16V4Q-3 2 -2.5 -4V-36Q-2.5 -40 -4 -41C-12 -43 -24 -50 -24 -66Z" fill={C.cream} />
          <clipPath id="sl-wine">
            <path d="M-19 -88H19V-66A19 19 0 0 1 -19 -66Z" />
          </clipPath>
            <g clipPath="url(#sl-wine)">
              <rect x={-50} y={-70} width={100} height={50} fill={C.wine} transform={`rotate(${deg(-slosh - (late - s) * 0.012)} 0 -68)`} />
            </g>
        </g>
        <Sleeve from={r} elbow={raised.bend} hand={raised.end} look={joy} build={build} out={trunk} />
      </g>
    </>
  );
}

export const SCENES: SceneDef[] = [
  { name: 'Three boys in the grass with a tape player', still: 0.3, seated: true, draw: Grass },
  { name: 'A couple on the beach and a hungry gull', still: 1, seated: true, draw: Beach },
  { name: 'Cycling across the city with a dog in the basket', still: 0.4, seated: true, draw: City },
  { name: 'Dancing with a glass of wine', still: 0.26, draw: Dance },
];

export function Scene({ scene, build, rough, tint, pace }: { scene: SceneDef; build: Build; rough?: string; tint?: Tint; pace: Pace }) {
  const [t, setT] = useState(scene.still);
  const el = useRef<SVGSVGElement>(null);
  const clock = useRef(scene.still);
  const going = useRef(pace);
  useEffect(() => {
    going.current = pace;
  });
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const { speed, fps } = going.current;
      clock.current += dt * speed;
      // Fewer frames than the screen shows, and it holds on each one.
      setT(fps < 60 ? Math.floor(clock.current * fps) / fps : clock.current);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    seen.observe(el.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <svg ref={el} viewBox={`0 0 ${scene.size ?? S} ${scene.tall ?? scene.size ?? S}`} role="img" aria-label={scene.name} style={worn(tint)}>
      <g filter={rough}>{scene.draw({ t, build: { ...build, t } })}</g>
    </svg>
  );
}
