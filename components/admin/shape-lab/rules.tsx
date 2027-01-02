import { Arm, Figure, Leg, Shadow, sizes, type Build, type Look, type Pose } from './figure';
import { add, type P } from './shapes';

// The whole system at a glance: what a hand and a foot are, how things are held, and
// which poses always come out right.

const p = (x: number, y: number): P => ({ x, y });
type Held = { name: string; pose: Pose; seated?: boolean; /** A bar, a string or a pole they've got hold of. */ rope?: [P, P]; shadow?: [x: number, w: number] };

/** Every limb is a straight line or one easy curve, and there's daylight between them. */
const WORKS: Held[] = [
  { name: 'Stand', pose: { hip: p(200, 190), neck: p(202, 82), arms: [[p(206, 142), p(212, 192)], [p(198, 142), p(192, 192)]], legs: [[p(180, 258), p(178, 322)], [p(222, 258), p(224, 322)]] } },
  { name: 'Walk', pose: { hip: p(200, 192), neck: p(210, 84), arms: [[p(176, 146), p(146, 186)], [p(240, 146), p(272, 178)]], legs: [[p(248, 250), p(262, 322)], [p(178, 262), p(130, 306)]] } },
  { name: 'Push', pose: { hip: p(160, 196), neck: p(200, 94), arms: [[p(256, 122), p(304, 118)], [p(256, 120), p(304, 116)]], legs: [[p(136, 262), p(88, 318)], [p(212, 256), p(206, 322)]] }, rope: [p(318, 20), p(318, 360)] },
  { name: 'Arms up', pose: { hip: p(200, 196), neck: p(200, 90), arms: [[p(246, 74), p(272, 26)], [p(154, 74), p(128, 26)]], legs: [[p(178, 262), p(174, 322)], [p(224, 262), p(228, 322)]] } },
  { name: 'Point', pose: { hip: p(190, 190), neck: p(192, 82), arms: [[p(246, 104), p(300, 74)], [p(186, 142), p(178, 192)]], legs: [[p(170, 258), p(166, 322)], [p(212, 258), p(216, 322)]] } },
  { name: 'Leap', pose: { hip: p(196, 200), neck: p(222, 94), arms: [[p(270, 90), p(316, 62)], [p(168, 96), p(120, 84)]], legs: [[p(270, 220), p(330, 256)], [p(128, 232), p(70, 246)]] }, shadow: [200, 130] },
  { name: 'Hang on', seated: true, pose: { hip: p(168, 268), neck: p(122, 156), arms: [[p(168, 176), p(212, 172)], [p(168, 176), p(212, 172)]], legs: [[p(262, 262), p(318, 312)], [p(262, 254), p(330, 296)]] }, rope: [p(206, 20), p(206, 300)], shadow: [230, 200] },
  { name: 'Lean back', seated: true, pose: { hip: p(160, 322), neck: p(106, 218), arms: [[p(78, 288), p(58, 340)], [p(84, 288), p(68, 340)]], legs: [[p(244, 204), p(306, 312)], [p(250, 334), p(344, 334)]] }, shadow: [214, 330] },
  { name: 'Lie down', seated: true, pose: { hip: p(190, 322), neck: p(100, 290), arms: [[p(64, 336), p(22, 344)], [p(64, 336), p(22, 344)]], legs: [[p(268, 204), p(326, 312)], [p(276, 334), p(360, 334)]], nod: -1 }, shadow: [200, 360] },
];
/** Something goes over itself, behind the head or into the body, and there's nothing left to read. */
const FAILS: Held[] = [
  { name: 'Hands behind the head', seated: true, pose: { hip: p(226, 326), neck: p(122, 310), arms: [[p(44, 340), p(106, 342)], [p(44, 342), p(106, 344)]], legs: [[p(296, 262), p(336, 322)], [p(302, 330), p(362, 330)]], nod: -1.1 }, shadow: [210, 340] },
  { name: 'Scratching the head', pose: { hip: p(200, 190), neck: p(202, 82), arms: [[p(268, 74), p(208, 44)], [p(198, 142), p(192, 192)]], legs: [[p(180, 258), p(178, 322)], [p(222, 258), p(224, 322)]] } },
  { name: 'Hand on the hip', pose: { hip: p(200, 190), neck: p(202, 82), arms: [[p(266, 142), p(214, 180)], [p(198, 142), p(192, 192)]], legs: [[p(180, 258), p(178, 322)], [p(222, 258), p(224, 322)]] } },
  { name: 'On the elbows', seated: true, pose: { hip: p(160, 326), neck: p(264, 262), arms: [[p(284, 344), p(330, 268)], [p(296, 344), p(336, 268)]], legs: [[p(66, 330), p(36, 262)], [p(70, 330), p(84, 260)]], nod: 0.4 }, shadow: [190, 320] },
  { name: 'Kneeling', pose: { hip: p(190, 246), neck: p(216, 142), arms: [[p(262, 200), p(222, 236)], [p(250, 190), p(214, 222)]], legs: [[p(260, 300), p(196, 334)], [p(250, 238), p(270, 322)]] } },
  { name: 'Hugging the knees', seated: true, pose: { hip: p(160, 322), neck: p(168, 200), arms: [[p(210, 268), p(252, 254)], [p(214, 262), p(250, 244)]], legs: [[p(256, 232), p(216, 322)], [p(262, 236), p(226, 322)]] }, shadow: [200, 220] },
];
const FEET = [{ n: 3, name: 'Little shoe' }, { n: 2, name: 'Bare' }, { n: 1, name: 'Sock' }, { n: 0, name: 'Nothing' }];

export function Rules({ looks, build, seated, sky, deep, rope }: { looks: Look[]; build: Build; seated: Build; sky: string; deep: string; rope: string }) {
  const tile = (key: string, children: React.ReactNode, label: string) => (
    <figure key={key}>
      <svg viewBox="0 0 400 400" role="img" aria-label={label}>
        <rect width={400} height={400} fill={sky} />
        {children}
      </svg>
      <figcaption className="lab-meta">{label}</figcaption>
    </figure>
  );
  const posed = ({ name, pose, seated: low, rope: held, shadow = [200, 210] }: Held, i: number, over: Partial<Build> = {}, label = name) =>
    tile(
      name + label,
      <>
        <Shadow x={shadow[0]} y={362} w={shadow[1]} fill={deep} />
        <Figure pose={pose} look={looks[i % looks.length]} build={{ ...(low ? seated : build), ...over }} hold={held && <path d={`M${held[0].x} ${held[0].y}L${held[1].x} ${held[1].y}`} stroke={rope} strokeWidth={10} />} />
      </>,
      label,
    );
  const big: Build = { ...build, thick: build.thick * 1.9 };
  const z = sizes(big);
  const arm = { from: p(70, 110), look: { ...looks[1], sleeve: 'short' as const }, build: big };
  return (
    <>
      <section>
        <h2 className="lab-heading">Three rules</h2>
        <div className="sl-row sl-rules" style={{ '--n': 3 } as React.CSSProperties}>
          {tile('hand', <Arm {...arm} elbow={p(220, 110)} hand={p(290, 250)} />, 'A hand is the round end of the arm')}
          {tile('hold', <><Arm {...arm} from={p(50, 200)} elbow={p(170, 210)} hand={p(286, 190)} /><path d="M276 0V400" stroke={rope} strokeWidth={22} /></>, 'What it holds goes over it')}
          {tile('foot', <Leg from={p(140, -200)} knee={p(150, 0)} ankle={add(p(150, 330), p(0, -z.foot))} width={z.leg} drop={z.foot} build={big} fill={looks[0].legs} foot={looks[0].shoes} />, 'A shoe is a pill, with a gap above it')}
        </div>
      </section>
      <section>
        <h2 className="lab-heading">Feet</h2>
        <div className="sl-row" style={{ '--n': 4 } as React.CSSProperties}>
          {FEET.flatMap(({ n, name }) => [posed(WORKS[1], 0, { feet: n }, name), posed(WORKS[6], 1, { feet: n }, name)])}
        </div>
      </section>
      <section>
        <h2 className="lab-heading">Poses that always work</h2>
        <div className="sl-row" style={{ '--n': 5 } as React.CSSProperties}>{WORKS.map((q, i) => posed(q, i % 2))}</div>
      </section>
      <section>
        <h2 className="lab-heading">Poses to leave out</h2>
        <div className="sl-row" style={{ '--n': 6 } as React.CSSProperties}>{FAILS.map((q, i) => posed(q, i % 2, { easy: 0 }))}</div>
      </section>
    </>
  );
}
