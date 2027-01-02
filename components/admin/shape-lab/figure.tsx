import { useId } from 'react';
import { C, folded as foldOf } from './palettes';
import { add, chain, clamp, crease, crook, drawn, far, hose, knead, lerp, lump, mid, roll, sculpt, shape, side, skin, smear, smooth, strip, sub, trim, tube, turn, unit, weld, type Mass, type P } from './shapes';

/** What a body's made like. The first three are sizes; most of the rest are how many times the usual, so 1 is as it's drawn. */
export const BUILD = {
  thick: 58,
  head: 18,
  /** A monitor for a head is the one that isn't small: how many of those it is. */
  monitor: 2.2,
  /** How evenly a limb bends, from a near corner to a full round arc. */
  round: 0.85,
  body: 1,
  height: 1,
  shoulders: 1,
  belly: 0,
  pinch: 0.1,
  waist: 1,
  arms: 1,
  legs: 1,
  hands: 1,
  /** How much thinner a limb is at the end. Below nothing, it flares. */
  taper: 1,
  armLength: 1,
  legLength: 1,
  sleeve: 1,
  neck: 0,
  neckWidth: 1,
  hair: 1,
  /** How the legs end: cut off round (0), a sock (1), bare, out of the trousers the way a hand is out of a sleeve (2), or a little pill of a shoe that floats just under the trousers (3). */
  feet: 3,
  /** Limbs never fold up (1). Without it (0) they go wherever the joints say. */
  easy: 1,
  /** Dough keeps its volume: fatter when it's folded, thinner when it's stretched. */
  dough: 1,
  /** Folded, an arm is coming towards you. */
  swell: 1,
  /** The soft corners where limbs leave the body. */
  soft: 1,
  spine: 1,
  /** How far the shoulders are under the neck. */
  slope: 1,
  /** The outline of the back and the front: nothing is as it's drawn, more is further out, less is further in. */
  upperBack: 0,
  upperBackAt: 0.74,
  lowerBack: 0,
  lowerBackAt: 0.28,
  chest: 0,
  bum: 0,
  bumAt: -0.3,
  frontHip: 0,
  hips: 0,
  thighs: 1,
  hipSoft: 1,
  /** Which way the top of the trousers slopes, from the side. */
  tilt: 0,
  wobble: 0,
  wobbleSpeed: 1,
  /** The time, for what wobbles by itself. */
  t: 0,
  /** What's being tried out, each from off (0) to on (1): loose parts arrive late, left and right never move as one, darker folds in the clothes, and a stretched shape behind whatever's fast. */
  follow: 0,
  apart: 0,
  folds: 0,
  smear: 0,
};
export type Build = typeof BUILD;
export const sizes = ({ thick, head, round, body, arms, legs, hands }: Build) => ({ leg: thick * legs, arm: thick * 0.58 * arms, /** The round corner an arm turns on. */ shoulder: thick * 0.32 * arms, torso: thick * 1.5 * body, hand: Math.min(head * 0.84, thick * 0.27) * hands, /** How far the foot goes below the end of the leg. */ foot: thick * 0.66, head, round });
/** What colour comes out of the trousers. */
export const footOf = ({ shoes, hands }: Look, build: Build) => (build.feet === 3 ? shoes : hands);
/** How big the head on them is. */
export const headOf = ({ head }: Look, build: Build) => build.head * (head === 'crt' ? build.monitor : 1);
/** Where the neck really is, once the body's been made longer or shorter. */
export const neckOf = (hip: P, neck: P, { height }: Build): P => (height === 1 ? neck : add(hip, sub(neck, hip), height));
/** How far the top of them has moved because of that, for hands that aren't holding on to anything and so come along. */
export const moved = (hip: P, neck: P, build: Build): P => sub(neckOf(hip, neck, build), neck);

/** One flat colour for each thing they wear. */
export type Look = {
  head: 'joy' | 'crt' | 'bun' | 'cap';
  /** The head, and the neck that joins it on. */
  skin: string;
  hair: string;
  /** What a monitor shows when it's off. */
  screen: string;
  hands: string;
  top: string;
  legs: string;
  /** Not drawn at the moment: legs just end, round. */
  shoes: string;
  /** How far down the arm their top goes. Short unless it says otherwise. */
  sleeve?: 'none' | 'short' | 'long';
  /** Long hair, for under a cap. */
  tail?: string;
};

/** Joints only. Everything faces right. */
export type Pose = {
  hip: P;
  neck: P;
  /** Elbow and hand, near then far. */
  arms: [[P, P], [P, P]];
  /** Knee and ankle, near then far. */
  legs: [[P, P], [P, P]];
  nod?: number;
};

/** A head is a circle cut once: half hair, half skin. No face; the tilt says it all. */
/** Wide at the top with the corners up, and round at the bottom. */
const LOOK = 5.2;
/** How open the monitor's eyes are, and how happy: a while normal with a blink in it, then shut and up into a smile, and back. */
const mood = (t: number) => {
  const at = ((t % LOOK) + LOOK) % LOOK;
  const shut = (when: number, half = 0.11) => 1 - smooth(clamp(Math.abs(at - when) / half));
  const happy = at > 2.7 && at < 4.9;
  return { happy, open: 1 - Math.max(shut(1.3), shut(2.7), shut(3.9, 0.09) * 0.7, shut(4.9)), lift: happy ? Math.sin(((at - 2.7) / 2.2) * Math.PI) : 0 };
};
/** A monitor: two green lines for eyes on its screen, or the vents if it's facing away. */
export function Monitor({ look, t = 0, away, asleep, across = 3.5 }: { look: Look; t?: number; /** Eyes shut. */ asleep?: boolean; away?: boolean; /** Where the middle of the screen is: 0 is straight at us. */ across?: number }) {
  const { happy, open, lift } = asleep ? { happy: false, open: 0, lift: 0 } : mood(t);
  const eye = (x: number) => {
    // Shut, both of them are the same short flat line.
    const wide = happy ? 5.8 : 5 * (1 - smooth(clamp(open / 0.5)));
    const tall = open * (happy ? 13 : 7.5);
    const top = (3 - tall * 1.33).toFixed(2);
    return happy
      ? `M${x - wide} 3C${x - wide} ${top} ${x + wide} ${top} ${x + wide} 3`
      : `M${(x - wide).toFixed(2)} 0H${(x + wide).toFixed(2)}M${x} ${(-tall).toFixed(2)}V${tall.toFixed(2)}`;
  };
  return (
    <>
      <path d={shape([{ x: -36, y: -34, r: 10 }, { x: 36, y: -34, r: 10 }, { x: 36, y: 30, r: 10 }, { x: -36, y: 30, r: 10 }])} fill={look.skin} />
      {away ? (
        [-18, -4, 10].map((y) => <rect key={y} x={-18} y={y} width={36} height={6} fill={look.screen} />)
      ) : (
        <>
          <path d={shape([{ x: across - 23.5, y: -23, r: 7 }, { x: across + 23.5, y: -23, r: 7 }, { x: across + 23.5, y: 17, r: 7 }, { x: across - 23.5, y: 17, r: 7 }])} fill={look.screen} />
          <path d={eye(-10.8) + eye(10.8)} transform={`translate(${across} ${(-3 - lift * 2).toFixed(2)})`} fill="none" stroke={C.eyes} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </>
  );
}

/** Hair: how far round the head it starts, and how far it goes. From the side it's a slanted cut, from behind it's nearly all of it. */
const SIDE = [150, 150];
const BACK = [158.6, 222.8];
const FRONT = [195.4, 149.2];
export const mop = (from: number[], to: number[], turned: number, much: number) => {
  const sweep = Math.min(359, lerp(from[1], to[1], turned) * much);
  const start = lerp(from[0], to[0], turned) + lerp(from[1], to[1], turned) / 2 - sweep / 2;
  const on = (a: number) => `${(Math.cos((a * Math.PI) / 180) * 30).toFixed(2)} ${(Math.sin((a * Math.PI) / 180) * 30).toFixed(2)}`;
  return sweep < 1 ? '' : `M${on(start)}A30 30 0 ${sweep > 180 ? 1 : 0} 1 ${on(start + sweep)}Z`;
};
export const HAIR = { SIDE, BACK, FRONT };

const LAUGH = 'M-17 -4Q0 5 16 -5Q19 -5 19 -1C19 15 11 29 -1 29C-13 29 -20 15 -20 0Q-20 -4 -17 -4Z';

export function Head({ look, at, size: r, tilt = 0, aah = 0, turned = 0, hair = 1, t = 0, asleep }: { look: Look; at: P; size: number; tilt?: number; t?: number; asleep?: boolean; /** From side on (0) to facing away (1). */ turned?: number; /** How much of it there is. */ hair?: number; /** How far into a laugh they are. It's the only face there is, and it drags the jaw down with it. */ aah?: number }) {
  const id = `sl-${useId()}`;
  const place = `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${((tilt * 180) / Math.PI).toFixed(1)}) scale(${(r / 30).toFixed(3)})`;
  if (look.head === 'crt')
    return (
      <g transform={place}>
        <Monitor look={look} t={t} away={turned >= 0.5} asleep={asleep} />
      </g>
    );
  return (
    <g transform={place}>
      {look.head === 'bun' && <circle cx={-20 * (1 - turned)} cy={-27 - 6 * turned} r={17} fill={look.hair} />}
      <circle r={30} fill={look.skin} />
      {aah > 0.02 && (
        <>
          <path d={drawn(skin([{ x: 0, y: 0, r: 30 }, { x: 5 * aah, y: 11 * aah, r: 30 - 2 * aah }]))} fill={look.skin} />
          <g transform={`translate(12 4) scale(${(0.45 + 0.3 * aah).toFixed(3)} ${(aah * 0.75).toFixed(3)})`}>
            <clipPath id={id}>
              <path d={LAUGH} />
            </clipPath>
            <path d={LAUGH} fill={C.mouth} />
            <ellipse cx={-1} cy={28} rx={13} ry={12} fill={C.tongue} clipPath={`url(#${id})`} />
          </g>
        </>
      )}
      {look.tail && <path d="M-30 -1A30 30 0 0 0 -13 27L-7 -1Z" fill={look.tail} />}
      <path d={look.head !== 'cap' && (turned || hair !== 1) ? mop(SIDE, BACK, turned, hair) : `M${look.head === 'cap' ? '-30 0A30 30 0 0 1 30 0' : '-26 15A30 30 0 0 1 15 -26'}Z`} fill={look.hair} />
      {look.head === 'cap' && turned < 0.9 && <path d={shape([{ x: 10, y: -9 }, { x: 50 - 24 * turned, y: -9, r: 9 }, { x: 50 - 24 * turned, y: 0 }, { x: 10, y: 0 }])} fill={look.hair} />}
    </g>
  );
}

/** How evenly a hose bends, off the Bends slider. */
export const slack = (round: number) => 0.95 - clamp(round) * 0.4;
/** How folded a limb is: 0 is straight. */
const foldOfLimb = (from: P, bend: P, to: P) => clamp(1 - far(from, to) / (far(from, bend) + far(bend, to)));
/** Nobody folds up. The tightest an arm and a leg can go, in half turns at the bend: closer than that and the limb's only shorter, still one easy curve. */
const TIGHTEST = { arm: 0.86, leg: 0.68 };
const eased = (from: P, bend: P, to: P, kind: 'arm' | 'leg', { easy }: Build): P => {
  if (!easy) return bend;
  const middle = mid(from, to);
  const gap = sub(bend, middle);
  const most = far(from, to) / 2 / Math.tan(TIGHTEST[kind]);
  const out = Math.hypot(gap.x, gap.y);
  return out <= most ? bend : add(middle, gap, most / out);
};
/** Dough keeps its volume: folded, a limb is fatter in the middle; pulled straight, it's thinner. */
const plump = (fold: number, t: number, dough: number) => 1 + lerp(-0.13, 0.15, smooth(clamp(fold / 0.4))) * dough * Math.sin(Math.PI * t);
/** The line of a limb, bent, stretched and wobbling the way this body does. */
export const limbLine = (from: P, bend: P, to: P, b: Build, kind: 'arm' | 'leg') =>
  hose(from, eased(from, bend, to, kind, b), to, slack(b.round), { stretch: kind === 'arm' ? b.armLength : b.legLength, wave: b.wobble * sizes(b)[kind] * 0.5, at: b.t * b.wobbleSpeed + (kind === 'arm' ? 0 : 0.35) });

type LegShape = { from: P; knee: P; ankle: P; width: number; /** From the ankle to the ground. */ drop: number; build: Build; /** Which way the toes point: 1 is right, and 0 straight at us or away. */ toes?: number };
/** A leg's hose, and how fat it is along the way. */
const legLine = ({ from, knee, ankle, width, drop, build, toes = 1 }: LegShape) => {
  // How much of its width it has left at the end.
  const END = Math.max(0.58, 1 - 0.1 * build.taper);
  const fold = foldOfLimb(from, eased(from, knee, ankle, 'leg', build), ankle);
  // Standing, it comes straight down onto the ground; stretched out, it carries on the way it was going.
  const d = unit(sub(ankle, knee));
  const lean = Math.atan2(-d.x, d.y);
  const r = (width / 2) * END;
  // Over a little shoe, trousers go on getting narrower below the knee.
  const slim = build.feet === 3 ? 0.68 : 1;
  const fat = (t: number) => (width / 2) * lerp(1, END, t) * lerp(1, slim, smooth(clamp((t - 0.25) / 0.75))) * plump(fold, t, build.dough) * (build.thighs === 1 ? 1 : 1 + (build.thighs - 1) * Math.sin(Math.PI * clamp(t / 0.7)) ** 2);
  const tip = lean * smooth(clamp((Math.abs(lean) - 0.95) / 0.5));
  if (build.feet === 3) {
    // The leg's end is round, like an arm's, and the shoe's under it with daylight between. Flat on the ground, till the heel comes up behind or the leg's off the ground in front.
    const roll = lean * smooth(clamp(lean * toes > 0 ? (lean * toes - 0.25) / 0.6 : (Math.abs(lean) - 0.5) / 0.3));
    const [high, gap] = [r * 0.7, r * 0.26];
    const end = add(ankle, turn({ x: 0, y: drop - high - gap - fat(1) }, roll));
    const half = r * lerp(0.46, 0.52, Math.abs(toes));
    const at = (x: number) => add(ankle, turn({ x: toes * r * 0.24 + x, y: drop - high / 2 }, roll));
    return { r, sole: [at(-half), at(half)], shoe: high / 2, line: limbLine(from, knee, end, build, 'leg'), fat };
  }
  const on = turn({ x: 0, y: drop - r * (build.feet ? 0.8 : 1) }, tip);
  // The foot's the same hose, turned forward: flat on the ground, or the way the shin's going.
  const heel = add(ankle, on);
  const room = build.feet ? r * 1.1 : 0;
  const end = add(heel, unit(sub(heel, add(knee, on, 0.5))), -room);
  const line = limbLine(from, add(knee, on, 0.5), end, build, 'leg');
  const way = turn({ x: toes, y: 0 }, tip);
  const out = unit(sub(line[line.length - 1], line[line.length - 3]));
  const corner = add(end, out, room);
  const toe = add(corner, way, r * 1.7);
  // It starts up inside the trouser leg, which is cut straight across over it.
  const sole = [add(end, out, -r * 0.5), ...Array.from({ length: 9 }, (_, i) => mid(mid(end, corner, i / 8), mid(corner, toe, i / 8), i / 8))];
  return { r, sole, shoe: 0, line, fat };
};
/** A leg as something for the other one to grow out of. */
export const legMass = (leg: LegShape): Mass => {
  const { line, fat } = legLine(leg);
  return roll(line, (i) => fat(i / (line.length - 1)));
};

/** Filled, with a hair over the edge so nothing shows between the pieces. */
export const solidly = (fill?: string) => ({ fill, stroke: fill, strokeWidth: 0.8, strokeLinejoin: 'round' as const });
/** Soft corners, each on its own: in one path with the limb, a piece that crosses itself would cut a hole in it. */
const Soft = ({ joins, fill }: { joins: P[][]; fill?: string }) => joins.map((q, i) => q.length > 2 && <path key={i} d={drawn(q)} {...solidly(fill)} />);

/** Everything on one side of a line through `at`, as a shape to clip with. */
const half = (at: P, way: P): P[] => [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => add(add(at, { x: -way.y, y: way.x }, x * 900), way, y * 900));

/** A leg is one hose, and the foot is the end of it. It grows softly out of whatever's in `out`; above the `waist` that's in the colour of the top. */
export function Leg({ fill, foot, out = [], waist, trail, ...leg }: LegShape & { fill: string; /** What's out of the end of it, if that's another colour. */ foot?: string; out?: Mass[]; waist?: { at: P; up: P; fill?: string; /** Where it meets the front of the body. */ front?: P }; /** How far back the foot was a moment ago. */ trail?: P }) {
  const { from, width } = leg;
  const { line, fat, r, sole, shoe } = legLine(leg);
  const joins = out.length ? weld(line, fat, out, width * 0.5 * leg.build.soft * leg.build.hipSoft, 0.64) : [];
  // A thigh that only just comes up over the waist would break the line of it, so that bit's in the colour of the top. The higher it's lifted, the steeper the line goes up from the front of the body, till the thigh's all in front.
  const over = waist?.fill ? Math.max(0, ...line.map((q, i) => (q.x - waist.at.x) * waist.up.x + (q.y - waist.at.y) * waist.up.y + fat(i / (line.length - 1)))) : 0;
  const steep = smooth(clamp((over - 4) / 18)) * 1.8;
  const hem = waist && { at: steep ? waist.front ?? waist.at : waist.at, up: turn(waist.up, -steep) };
  const cut = (k: 1 | -1) => joins.map((q) => trim(q, hem!.at, { x: k * hem!.up.x, y: k * hem!.up.y }));
  const end = line[line.length - 1];
  const clip = `sl-${useId()}`;
  const above = over > 0.3 && steep < 1.79;
  const whole = tube(line, fat) + drawn(skin([{ ...from, r: width / 2 }]), leg.build.feet && !shoe ? [] : skin([{ ...end, r: fat(1) }]));
  const tip = sole[sole.length - 1];
  const flat = shoe ? drawn(skin(sole.map((q) => ({ ...q, r: shoe })))) : leg.build.feet ? tube(sole, (t) => r * lerp(0.84, 0.8, t)) + drawn(skin([{ ...tip, r: r * 0.8 }])) : '';
  const folds = leg.build.folds ? crook(line, fat, leg.knee, foldOfLimb(from, leg.knee, leg.ankle), leg.build.folds) : [];
  return (
    <>
      {flat && <path d={flat} {...solidly(leg.build.feet === 1 ? fill : foot ?? fill)} />}
      {trail && <path d={drawn(smear(end, add(end, trail), fat(1)))} fill={fill} />}
      {waist?.fill && <Soft joins={cut(-1)} fill={waist.fill} />}
      <Soft joins={waist ? cut(1) : joins} fill={fill} />
      {/* Its round start is the trunk's own corner. */}
      <path d={whole} {...solidly(fill)} clipPath={above ? `url(#${clip}-low)` : undefined} />
      {above && (
        <>
          <clipPath id={`${clip}-low`}>
            <path d={drawn(half(add(hem!.at, hem!.up, 0.6), { x: -hem!.up.x, y: -hem!.up.y }))} />
          </clipPath>
          <clipPath id={`${clip}-top`}>
            <path d={drawn(half(add(hem!.at, hem!.up, -0.4), hem!.up))} />
          </clipPath>
          <path d={whole} {...solidly(waist!.fill)} clipPath={`url(#${clip}-top)`} />
        </>
      )}
      {folds.length > 0 && (
        <>
          <clipPath id={clip}>
            <path d={whole} />
            {(waist ? cut(1) : joins).map((q, i) => q.length > 2 && <path key={i} d={drawn(q)} />)}
          </clipPath>
          <path d={drawn(...folds)} fill={foldOf(fill)} clipPath={`url(#${clip})`} />
        </>
      )}
    </>
  );
}

/** All the ground there is: an oval under whatever stands on it, smaller the higher it goes. */
export function Shadow({ x, y, w, lift = 0, fill }: { x: number; y: number; w: number; lift?: number; fill: string }) {
  const k = Math.max(0.35, 1 - lift / 320);
  return <ellipse cx={x} cy={y} rx={(w / 2) * k} ry={Math.min(17, w * 0.06) * k} fill={fill} />;
}

/** How thick an arm is at the end. That's the hand: no ball on it, just the round end of the arm. */
const wristOf = (b: Build, fold: number) => sizes(b).shoulder * Math.max(0.6, 1 - 0.18 * b.taper) * (0.6 + 0.4 * b.hands ** 0.5) * (1 + fold * 0.3 * b.swell);

/** An arm is one hose from the shoulder to the fingertips, in skin, and the sleeve is a colour on top of it. Folded, it's coming towards you, so it gets bigger. */
export function Arm({ from, elbow, hand, look, build, plain, out, solid, loose, hem }: { from: P; elbow: P; hand: P; look: Look; build: Build; plain?: string; /** The body it grows out of. */ out?: Mass; /** Folded against the body, with nothing showing through the crook of it. */ solid?: P; /** Only joined on at the shoulder, for when it comes back in front of the body. */ loose?: boolean; /** Where the top ends, so the sleeve never runs onto the trousers. */ hem?: { at: P; away: P } }) {
  const z = sizes(build);
  const fold = foldOfLimb(from, eased(from, elbow, hand, 'arm', build), hand);
  const line = limbLine(from, elbow, hand, build, 'arm');
  const wrist = wristOf(build, fold);
  const fat = (t: number) => lerp(z.shoulder, wrist, t) * plump(fold, t, build.dough);
  const away = unit(sub(hand, line[line.length - 3]));
  const cuff = { none: 0, short: Math.min(1, 0.4 * build.sleeve), long: 1 }[look.sleeve ?? 'short'];
  const whole = skin([{ ...hand, r: wrist }, { ...add(hand, away, wrist * 0.5), r: wrist }]);
  // Cut square where a long sleeve ends.
  const fist = cuff < 1 ? whole : trim(whole, add(hand, away, -1), { x: -away.x, y: -away.y });
  const joins = out ? weld(line, fat, [out], z.shoulder * 1.1 * build.soft, solid || loose ? 0.35 : Math.max(0.3, Math.min(0.7, cuff))) : [];
  const top = drawn(skin([{ ...from, r: z.shoulder }]));
  const clip = `sl-${useId()}`;
  // Sleeve and top are one colour, so a short sleeve over the trousers would break the straight line of the waist. Over the body it stops at the waist too; further out, or a long one, it goes on to its own cuff.
  const below = (q: P) => (hem ? (q.x - hem.at.x) * hem.away.x + (q.y - hem.at.y) * hem.away.y : 0);
  const end = line[Math.round(cuff * (line.length - 1))];
  const over = hem ? Math.abs((end.x - hem.at.x) * hem.away.y - (end.y - hem.at.y) * hem.away.x) / (z.torso / 2) : 0;
  const across = side(unit(sub(end, line[Math.max(0, Math.round(cuff * (line.length - 1)) - 1)])));
  const low = smooth(clamp((over - 0.65) / 0.4)) * Math.max(0, ...[1, -1].map((k) => below(add(end, across, k * fat(cuff)))));
  // Hanging down, it's the arm that shows below the waist, from the cuff up. Held out or up, there's only the trousers.
  const down = hem ? unit(sub(end, from)) : UP;
  const bare = hem ? cuff * (1 - smooth(clamp((down.x * hem.away.x + down.y * hem.away.y - 0.3) / 0.35))) : cuff;
  const floor = hem && cuff > 0 && cuff < 0.7 ? add(hem.at, hem.away, low) : undefined;
  if (solid) joins.push([...line, solid]);
  return (
    <>
      <Soft joins={hem ? joins.map((q) => trim(q, hem.at, hem.away)) : joins} fill={plain ?? (cuff ? look.top : look.hands)} />
      <path d={drawn(fist) + (cuff < 1 ? tube(line, fat, Math.max(0, cuff - 0.01), 1) : '') + (cuff ? '' : top)} {...solidly(plain ?? look.hands)} />
      {floor && (
        <>
          <clipPath id={clip}>
            <path d={drawn(half(floor, { x: -hem!.away.x, y: -hem!.away.y }))} />
          </clipPath>
          <clipPath id={`${clip}-bare`}>
            <path d={drawn(half(floor, hem!.away))} />
          </clipPath>
          {bare < cuff - 0.01 && <path d={tube(line, fat, bare, cuff)} {...solidly(plain ?? look.hands)} clipPath={`url(#${clip}-bare)`} />}
        </>
      )}
      {cuff > 0 && <path d={tube(line, fat, 0, cuff) + top} {...solidly(plain ?? look.top)} clipPath={floor && `url(#${clip})`} />}
    </>
  );
}

const UP: P = { x: 0, y: -1 };
type FigureProps = {
  pose: Pose;
  look: Look;
  build?: Build;
  bones?: boolean;
  plain?: string;
  /** What they're astride: in front of the far leg, behind the near one. */
  between?: React.ReactNode;
  /** Long hair, as steps away from the back of the head. */
  tail?: P[];
  /** Once round the neck, then off behind. */
  scarf?: { steps: P[]; fill: string };
  /** What they're holding on to: always in front of the hand, and the end of the hand shows past it. */
  hold?: React.ReactNode;
  /** In two goes, for putting someone between them and their near arm. */
  part?: 'body' | 'arm';
  /** Both arms behind them, under their head. */
  pillow?: boolean;
  asleep?: boolean;
  /** A moment of the monitor's mood to hold on to. */
  mood?: number;
  aah?: number;
  /** How far back the feet were a moment ago, near then far. */
  trail?: [P, P];
  /** The back of their top, come loose and blown out behind: its line, from where it's joined on. */
  flap?: P[];
};
/** A belly's one more ball inside the skin, out at the front; seen from behind it's in the middle. */
export const belly = (hip: P, neck: P, half: number, { belly: big }: Build, out = 1) => {
  const up = unit(sub(neck, hip));
  return big > 0.01 ? [{ ...add(mid(hip, neck, 0.3), { x: -up.y, y: up.x }, half * 0.55 * big * out), r: half * (0.8 + 0.35 * big) }] : [];
};
/** The outline dials, on a trunk from the waist up to the neck. From behind there's no back or front, so both sides get some of it. */
export const outline = (body: P[], waist: P, neck: P, half: number, b: Build, turned = 0) => {
  const both = [{ by: b.hips, at: -0.25, over: 0.6 }];
  const spine = [{ by: b.upperBack, at: b.upperBackAt, over: 0.62 }, { by: b.lowerBack, at: b.lowerBackAt, over: 0.4 }, { by: b.bum, at: b.bumAt, over: 0.55 }];
  const some = (k: number) => spine.map((q) => ({ ...q, by: q.by * k }));
  return sculpt(body, waist, neck, half, [...some(lerp(1, 0.6, turned)), ...both], [...some(0.6 * turned), ...both, { by: b.chest * (1 - turned), at: 0.62, over: 0.6 }, { by: b.frontHip * (1 - turned), at: -0.15, over: 0.42 }]);
};
/** The body is one skin round the hips and the shoulders. Top and trousers are two colours on it, and the arms and legs turn on its own round corners. */
export function Figure({ pose, look, build = BUILD, bones, plain, between, tail, scarf, hold, part, pillow, asleep, mood: held, aah, trail, flap }: FigureProps) {
  const clip = `sl-${useId()}`;
  const z = sizes(build);
  const { hip, arms, legs, nod = 0 } = pose;
  const neck = neckOf(hip, pose.neck, build);
  const up = unit(sub(neck, hip));
  const fwd = { x: -up.y, y: up.x };
  const half = z.torso / 2;
  const seat = Math.max(0, half - z.leg / 2);
  const seats = [add(hip, fwd, -seat), add(hip, fwd, seat)];
  const drop = z.shoulder * 1.25 * (build.slope - 1);
  const ball = (y: number, x: number, r: number) => ({ ...add(add(neck, up, -y), fwd, x), r });
  const [back, chest] = [half * 0.86 * build.shoulders, half * 0.6 * build.shoulders];
  // Folded at the hips, the back rounds; stretched out, it arches.
  const thigh = unit(sub(mid(legs[0][0], legs[1][0]), hip));
  const bow = -(thigh.x * fwd.x + thigh.y * fwd.y) * z.torso * 0.13 * build.spine * Math.min(1, build.height) ** 2;
  // Squashed or stretched next to how long this body is, or a short one would always bulge.
  const give = clamp(far(hip, neck) / (build.thick * 2.1 * build.height) - 1, -0.2, 0.2);
  const trunk = outline(
    knead(skin([{ ...seats[0], r: z.leg / 2 }, { ...seats[1], r: z.leg / 2 }, ball(back + drop, back - half, back), ball(chest + drop, half - chest, chest), ...(drop ? [ball(z.head * 0.62, 0, z.head * 0.7)] : []), ...belly(hip, neck, half, build)]), hip, neck, bow, build.pinch + give * 0.9 * build.spine, half),
    add(hip, up, z.leg * 0.42),
    neck,
    half,
    build,
  );
  const body = lump(trunk);
  const waist = add(hip, up, build.thick * 0.62 * build.waist);
  // Across the waist, straight or at a slant.
  const cut = build.tilt ? turn(up, build.tilt) : up;
  const torso = lump(trim(trunk, waist, { x: -cut.x, y: -cut.y }));
  const edge = trim(trunk, waist, { x: -cut.x, y: -cut.y }).filter((q) => Math.abs((q.x - waist.x) * cut.x + (q.y - waist.y) * cut.y) < 0.5);
  const front = edge.reduce((a, b) => ((b.x - a.x) * fwd.x + (b.y - a.y) * fwd.y > 0 ? b : a), edge[0] ?? waist);
  const shoulders = [ball(z.shoulder + drop, -z.arm * 0.08, 0), ball(z.shoulder + drop, z.arm * 0.16, 0)];
  // The head turns on the end of the neck, never away from it.
  const upright = Math.atan2(up.x, -up.y);
  const off = Math.atan2(Math.sin(nod - upright), Math.cos(nod - upright));
  const tilt = upright + clamp(off, -0.5, 0.5);
  const size = headOf(look, build) * (1 + (aah ?? 0) * 0.5);
  // However big the head, the neck's only as thick as the rest of them.
  const nape = z.head * 0.6;
  // With an arm up either side, the shoulders come up round it, so a small one's lifted clear.
  const sides = arms.map(([elbow]) => (elbow.x - neck.x) * fwd.x + (elbow.y - neck.y) * fwd.y);
  const raised = Math.min(...arms.map(([elbow], i) => { const to = unit(sub(elbow, shoulders[i])); return to.x * up.x + to.y * up.y; }));
  const cheer = look.head === 'crt' ? 0 : smooth(clamp((raised - 0.1) / 0.45)) * smooth(clamp(Math.min(Math.max(...sides), -Math.min(...sides)) / (z.arm * 0.5)));
  const top = add(neck, up, size * (0.2 + build.neck + 3.3 * cheer));
  const headAt = add(top, turn(UP, tilt), size * 0.96);
  const c = (colour: string) => plain ?? colour;
  const arm = (i: 0 | 1) => <Arm from={shoulders[i]} elbow={arms[i][0]} hand={arms[i][1]} look={look} build={build} plain={plain} out={torso} hem={{ at: waist, away: { x: -cut.x, y: -cut.y } }} />;
  const limbOf = (i: 0 | 1) => ({ from: seats[i], knee: legs[i][0], ankle: legs[i][1], width: z.leg, drop: z.foot, build });
  const leg = (i: 0 | 1) => <Leg {...limbOf(i)} fill={c(look.legs)} foot={c(footOf(look, build))} out={i || between ? [body] : [body, legMass(limbOf(1))]} waist={{ at: waist, up: cut, fill: c(look.top), front }} trail={build.smear ? trail?.[i] : undefined} />;
  const strand = (root: P, steps: P[], from: number, to: number) => chain([{ ...root, r: from }, ...steps.map((q, i) => ({ ...add(root, q), r: from + ((to - from) * (i + 1)) / steps.length }))]);
  // A monitor's big enough to be in front of its own shoulder.
  const face = plain ? <circle cx={headAt.x} cy={headAt.y} r={size} fill={plain} /> : <Head look={look} at={headAt} size={size} tilt={tilt} aah={aah} hair={build.hair} t={held ?? build.t} asleep={asleep} />;
  // With an arm up, a small head would be lost behind it.
  if (part === 'arm') return <>{arm(0)}{face}</>;
  const shirt = trim(trunk, waist, { x: -cut.x, y: -cut.y });
  // Sitting, the front of it's squeezed, and two go up from the waist like the folds in a curtain.
  const tight = smooth(clamp((thigh.x * fwd.x + thigh.y * fwd.y - 0.4) / 0.4));
  const high = far(waist, neck);
  const pleats = !build.folds || tight < 0.04 ? [] : [0, 1].map((i) => {
    const root = add(waist, fwd, half * (-0.35 + i * 0.5));
    return crease(add(root, up, -6), add(add(root, up, high * (i ? 0.5 : 0.72) * tight), fwd, half * (i ? 0.3 : 0.16)), half * 0.26 * build.folds, -half * 0.14);
  });
  // It starts well inside the body, so there's never a gap.
  const tail0 = flap && add(add(waist, up, half * 0.34), fwd, -half * 0.2);
  const blown = tail0 ? flap.map((q) => add(tail0, q)) : [];
  const width = (t: number) => half * lerp(0.42, 0.3, t);
  return (
    <g>
      {arm(1)}
      {pillow && arm(0)}
      {leg(1)}
      {between}
      {leg(0)}
      <path d={drawn(trim(trunk, add(waist, cut), cut))} {...solidly(c(look.legs))} />
      <path d={drawn(skin([{ ...add(neck, up, -nape), r: nape * build.neckWidth }, { ...headAt, r: nape * Math.min(1.9, build.neckWidth) }]))} fill={c(look.skin)} />
      {blown.length > 0 && (
        <>
          <path d={drawn(strip(blown, width))} {...solidly(c(look.top))} />
          {build.folds > 0 && <path d={drawn(strip(blown.slice(6), (t) => width(lerp(6 / 12, 1, t)), (t) => lerp(1, 0, smooth(clamp(t / 0.7)))))} fill={foldOf(c(look.top))} />}
        </>
      )}
      <path d={drawn(shirt)} {...solidly(c(look.top))} />
      {pleats.length > 0 && (
        <>
          <clipPath id={clip}>
            <path d={drawn(shirt)} />
          </clipPath>
          <path d={drawn(...pleats)} fill={foldOf(c(look.top))} clipPath={`url(#${clip})`} />
        </>
      )}
      {scarf && <path d={strand(add(add(neck, up, size * 0.16), fwd, -size * 0.3), scarf.steps, size * 0.46, size * 0.6) + drawn(skin([{ ...add(add(neck, up, size * 0.16), fwd, -size * 0.4), r: size * 0.46 }, { ...add(add(neck, up, size * 0.1), fwd, size * 0.5), r: size * 0.46 }]))} fill={scarf.fill} />}
      {tail && <path d={strand(add(headAt, turn({ x: -size * 0.55, y: size * 0.3 }, tilt)), tail, size * 0.5, size * 0.12)} fill={c(look.tail ?? look.hair)} />}
      {!(look.head === 'crt' && part !== 'body' && !pillow) && face}
      {part !== 'body' && !pillow && arm(0)}
      {look.head === 'crt' && part !== 'body' && !pillow && face}
      {hold}
      {bones && (
        <g fill="none" stroke="#ffffff" strokeWidth={3}>
          {[[hip, neck, headAt], [shoulders[0], ...arms[0]], [shoulders[1], ...arms[1]], [seats[0], ...legs[0]], [seats[1], ...legs[1]]].map((l, i) => (
            <g key={i}>
              <polyline points={l.map((p) => `${p.x},${p.y}`).join(' ')} />
              {l.map((p, j) => (
                <circle key={j} cx={p.x} cy={p.y} r={6} fill="#111" />
              ))}
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** The middle of their back, where a friend's hands go. */
export const backOf = (pose: Pose, build: Build, t: number): P => {
  const up = unit(sub(pose.neck, pose.hip));
  return add(mid(pose.hip, pose.neck, t), { x: up.y, y: -up.x }, sizes(build).torso / 2);
};
