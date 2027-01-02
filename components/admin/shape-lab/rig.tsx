import type { ReactNode } from 'react';
import { backTrunk, HIPS } from './back';
import { Arm, Head, footOf, headOf, Leg, legMass, neckOf, sizes, solidly, type Build, type Look } from './figure';
import { add, chain, drawn, joint, lerp, lump, skin, sub, trim, turn, unit, type P } from './shapes';

// Someone who can turn round. From side on to facing away it's the same body all the
// way: the shoulders come apart, the hair goes round, and nothing's swapped for anything.

export type Standing = {
  look: Look;
  build: Build;
  hip: P;
  neck: P;
  /** From side on, facing right (0), to facing away (1). */
  turned?: number;
  /** The head can go first. */
  gaze?: number;
  nod?: number;
  aah?: number;
  /** Elbow and hand, near then far, from where the shoulders are. Facing away, near is on the right. */
  arms: (near: P, far: P) => [[P, P], [P, P]];
  /** Where the feet are on the ground, near then far, and how long thigh and shin are. */
  feet: [P, P];
  stride: [number, number];
  /** Long hair, as steps away from the back of the head. */
  tail?: P[];
  /** Over the top of them. */
  children?: (head: P) => ReactNode;
};

export function Standing({ look, build, hip, neck: asked, turned = 0, gaze = turned, nod = 0, aah = 0, arms, feet, stride, tail, children }: Standing) {
  const z = sizes(build);
  const up = unit(sub(asked, hip));
  const fwd = { x: -up.y, y: up.x };
  const waist = add(hip, up, z.leg * HIPS);
  // Side on, there's a bit less of them.
  const narrow: Build = { ...build, shoulders: build.shoulders * lerp(0.84, 1, turned) };
  const shape = { build: narrow, waist, neck: asked, whole: true, turned };
  const trunk = backTrunk(shape);
  const neck = neckOf(waist, asked, build);
  const wide = Math.max(0, z.torso * 0.55 * narrow.shoulders - z.shoulder);
  const root = add(neck, up, -z.shoulder * 1.25 * build.slope);
  const near = add(root, fwd, lerp(-z.arm * 0.08, wide, turned));
  const far = add(root, fwd, lerp(z.arm * 0.16, -wide, turned));
  const [a, b] = arms(near, far);

  const seat = Math.max(0, z.torso / 2 - z.leg * 0.4) * lerp(0.35, 1, turned);
  const slim = lerp(1, 0.8, turned);
  const leg = (i: 0 | 1) => {
    const from = add(hip, fwd, i ? -seat : seat);
    const drop = z.foot * slim;
    const { bend, end } = joint(from, add(feet[i], { x: 0, y: -drop }), stride[0], stride[1], -1);
    return { from, knee: bend, ankle: end, width: z.leg * slim, drop, build, toes: 1 - turned };
  };
  const [front, back] = [leg(0), leg(1)];
  const mass = lump(trunk);
  // Across the waist, straight or at a slant.
  const cut = turn(up, build.tilt * (1 - turned));
  const belt = { at: waist, up: cut, fill: look.top };

  const size = headOf(look, build);
  const nape = z.head * 0.5;
  const top = add(neck, up, size * (0.2 + build.neck));
  const head = add(top, turn({ x: 0, y: -1 }, nod), size * (1 + aah * 0.5) * 0.96);
  const big = size * (1 + aah * 0.5);
  const hair = add(head, turn({ x: lerp(-0.55, 0, gaze) * big, y: 0.3 * big }, nod));
  return (
    <>
      <Arm from={far} elbow={b[0]} hand={b[1]} look={look} build={build} out={mass} hem={{ at: waist, away: { x: -cut.x, y: -cut.y } }} />
      <Leg {...back} fill={look.legs} foot={footOf(look, build)} out={[mass]} waist={belt} />
      <Leg {...front} fill={look.legs} foot={footOf(look, build)} out={[mass, legMass(back)]} waist={belt} />
      <path d={drawn(trim(trunk, add(waist, cut), cut))} {...solidly(look.legs)} />
      <path d={drawn(skin([{ ...add(neck, up, -nape), r: nape * build.neckWidth }, { ...head, r: nape * Math.min(1.9, build.neckWidth) }]))} fill={look.skin} />
      <path d={drawn(trim(trunk, waist, { x: -cut.x, y: -cut.y }))} {...solidly(look.top)} />
      {tail && gaze < 0.5 && <path d={chain([{ ...hair, r: big * 0.5 }, ...tail.map((q, i) => ({ ...add(hair, q), r: lerp(big * 0.5, big * 0.12, (i + 1) / tail.length) }))])} fill={look.hair} />}
      <Head look={look} at={head} size={big} tilt={nod} aah={gaze < 0.5 ? aah : 0} turned={gaze} hair={build.hair} t={build.t} />
      {tail && gaze >= 0.5 && <path d={chain([{ ...hair, r: big * 0.5 }, ...tail.map((q, i) => ({ ...add(hair, q), r: lerp(big * 0.5, big * 0.12, (i + 1) / tail.length) }))])} fill={look.hair} />}
      <Arm from={near} elbow={a[0]} hand={a[1]} look={look} build={build} out={mass} hem={{ at: waist, away: { x: -cut.x, y: -cut.y } }} />
      {children?.(head)}
    </>
  );
}
