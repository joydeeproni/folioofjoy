import { Arm, belly, footOf, HAIR, headOf, Leg, legMass, Monitor, mop, neckOf, outline, type Build, type Look, sizes, solidly } from './figure';
import { add, drawn, knead, lump, skin, sub, trim, turn, unit, type Mass, type P } from './shapes';

// The same people from behind: shoulders on both sides, and hair instead of a face.

const deg = (a: number) => ((a * 180) / Math.PI).toFixed(1);

export function BackHead({ look, at, size: r, tilt = 0, face, hair = 1, t = 0 }: { look: Look; t?: number; at: P; size: number; tilt?: number; hair?: number; /** Turned to us: still no face, only less hair. */ face?: boolean }) {
  const place = `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${deg(tilt)}) scale(${(r / 30).toFixed(3)})`;
  if (look.head === 'crt')
    return (
      <g transform={place}>
        <Monitor look={look} t={t} away={!face} across={0} />
      </g>
    );
  return (
    <g transform={place}>
      {look.head === 'bun' && <circle cy={-33} r={17} fill={look.hair} />}
      <circle r={30} fill={look.skin} />
      <path d={hair !== 1 ? mop(face ? HAIR.FRONT : HAIR.BACK, HAIR.BACK, 0, hair) : face ? 'M-29 -8A30 30 0 0 1 29 -8Z' : 'M-28 11A30 30 0 1 1 28 11Z'} fill={look.hair} />
    </g>
  );
}

export const Sleeve = Arm;

/** Their trunk as one lump of dough: if the hips go one way and the shoulders the other, the back bends between them. */
export function backTrunk({ build, waist, neck: asked, tip = 0, whole, turned = 1 }: { build: Build; waist: P; neck: P; tip?: number; whole?: boolean; /** Side on, a belly's out at the front. */ turned?: number }): P[] {
  const z = sizes(build);
  const neck = neckOf(waist, asked, build);
  const half = z.torso / 2;
  const up = unit(sub(neck, waist));
  const hem = (x: number, y = 0) => add(waist, turn({ x, y }, tip));
  const thigh = z.leg * 0.4;
  const bow = (tip - Math.atan2(up.x, -up.y)) * Math.hypot(neck.x - waist.x, neck.y - waist.y) * 0.15 * build.spine;
  return outline(knead(skin([
    { ...shoulderOf(waist, asked, -1, build), r: z.shoulder },
    { ...shoulderOf(waist, asked, 1, build), r: z.shoulder },
    ...belly(waist, neck, half, build, 1 - turned),
    { ...add(neck, up, -z.head * 0.62), r: z.head * 0.7 },
    ...(whole ? [-1, 1].map((k) => ({ ...hem(k * (half - thigh), HIPS * z.leg), r: thigh })) : [-1, 1].map((k) => ({ ...hem(k * half), r: 0.1 }))),
  ]), waist, neck, bow, build.pinch), waist, neck, half, build, turned);
}

/** Neck, head and top, down to a waist that can tip one way while the shoulders go the other. `whole` carries on into the hips. */
export function BackBody({ look, build, waist, neck: asked, tip = 0, nod = 0, face, whole }: { look: Look; build: Build; waist: P; neck: P; tip?: number; nod?: number; face?: boolean; whole?: boolean }) {
  const z = sizes(build);
  const neck = neckOf(waist, asked, build);
  const up = unit(sub(neck, waist));
  const hem = (x: number, y = 0) => add(waist, turn({ x, y }, tip));
  const size = headOf(look, build);
  const nape = z.head * 0.5;
  const top = add(neck, up, size * (0.2 + build.neck));
  const head = add(top, turn({ x: 0, y: -1 }, nod), size * 0.96);
  const trunk = backTrunk({ build, waist, neck: asked, tip, whole });
  return (
    <>
      {whole && <path d={drawn(trim(trunk, hem(0, -1), turn({ x: 0, y: -1 }, tip)))} {...solidly(look.legs)} />}
      <path d={drawn(skin([{ ...add(neck, up, -nape), r: nape * build.neckWidth }, { ...head, r: nape * Math.min(1.9, build.neckWidth) }]))} fill={look.skin} />
      <path d={drawn(trim(trunk, waist, turn({ x: 0, y: 1 }, tip)))} {...solidly(look.top)} />
      <BackHead look={look} at={head} size={size} tilt={nod} face={face} hair={build.hair} t={build.t} />
    </>
  );
}
/** How far under the waist the legs turn. */
export const HIPS = 0.42;
/** Where an arm starts: -1 is the left shoulder, 1 the right. It turns on the trunk's own round corner. */
export const shoulderOf = (waist: P, asked: P, which: -1 | 1, build: Build): P => {
  const z = sizes(build);
  const neck = neckOf(waist, asked, build);
  const up = unit(sub(neck, waist));
  return add(add(neck, up, -z.shoulder * 1.25 * build.slope), { x: -up.y, y: up.x }, which * Math.max(0, z.torso * 0.55 * build.shoulders - z.shoulder));
};

type Behind = { seat: P; knee: P; ankle: P; build: Build };
const behind = ({ seat, knee, ankle, build }: Behind) => ({ from: seat, knee, ankle, width: sizes(build).leg * 0.8, drop: sizes(build).foot * 0.8, build, toes: 0 });
/** A leg from behind, a little slimmer so there's room for two. It grows out of the trunk, and out of the `other` one. */
export function BackLeg({ look, trunk, other, waist, tip = 0, ...leg }: Behind & { look: Look; trunk: P[]; other?: Behind; waist: P; tip?: number }) {
  const out: Mass[] = [lump(trunk), ...(other ? [legMass(behind(other))] : [])];
  return <Leg {...behind(leg)} fill={look.legs} foot={footOf(look, leg.build)} out={out} waist={{ at: waist, up: turn({ x: 0, y: -1 }, tip), fill: look.top }} />;
}
