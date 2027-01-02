import { type ReactNode, useId } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

const r1 = (n: number) => Math.round(n * 10) / 10;
const rnd = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const frond = 'M0 1Q8-12 24-2 13-6 3 4Z';

// The small and compact dies have no mask: ink strokes and paper cuts are drawn directly.
const stroke = (d: string, width = 3) => (
  <path d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
);
const carve = (d: string, width = 2.2) => (
  <path d={d} fill="none" stroke={paper} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
);
const hole = (d: string) => <path d={d} fill={paper} />;

// A palm whose trunk and fronds are one piece.
function palm(x: number, y: number, h: number, s = 1, lean = 2): ReactNode {
  const w = 1.6 / s;
  return at(
    x,
    y,
    s,
    <>
      {ink(`M${-w} 0Q${lean - w} ${-h / 2} ${-w} ${-h}h${2 * w}Q${lean + w} ${-h / 2} ${w} 0Z`)}
      {[-64, -24, 16].map((a) => (
        <g key={a} transform={`translate(0 ${-h})`}>
          <g transform={`rotate(${a})`}>{ink(frond)}</g>
          <g transform={`scale(-1 1) rotate(${a + 6})`}>{ink(frond)}</g>
        </g>
      ))}
      {at(0, -h, 1, ink('M-2.4 1L0-14 2.4 1Z'))}
    </>,
  );
}

// The theatre's saddle roof: highest over the front entrance, sweeping down to both sides.
const theatreRoof = (x: number) => -29 - 10 * (1 - Math.max(0, Math.abs(x) - 5) / 53) ** 2;
const theatreCrown =
  'M-58-18' +
  Array.from({ length: 59 }, (_, i) => `L${-58 + i * 2} ${r1(theatreRoof(-58 + i * 2))}`).join('') +
  'L58-18Z';

function Nigeria() {
  const cell = (i: number, d: string, w = 2.2) => at(16.5 + i * 23, 15, 1, line(d, w, true));
  const ring = (x: number, y: number) => (
    <>
      {dot(x, y, 6.5, true)}
      {dot(x, y, 3.2)}
    </>
  );
  return (
    <>
      <path d="M5 5h230v147H5Z" fill="none" stroke="white" strokeWidth="4" />
      {ink('M5 5h230v20H5Z')}
      {repeat(9, (i) => line(`M${28 + i * 23} 8v14`, 2.2, true))}
      {cell(0, 'M-6-5v10M-2-5v10M2-5v10M6-5v10')}
      {cell(1, 'M0-6.5l6.5 6.5-6.5 6.5-6.5-6.5Z', 3.1)}
      {cell(2, 'M-6-5l12 10M6-5l-12 10')}
      {ring(85.5, 15)}
      {cell(4, 'M-7-2l3.5-3 3.5 3 3.5-3 3.5 3M-7 5l3.5-3 3.5 3 3.5-3 3.5 3')}
      {cell(5, 'M0-6v12M-7 0h14')}
      {cell(6, 'M-6-5h12M-6 0h12M-6 5h12')}
      {repeat(4, (i) => dot(177.5 + (i % 2 ? 4 : -4), 15 + (i < 2 ? -3.5 : 3.5), 2.1, true))}
      {cell(8, 'M-6.5-5.5h13v11h-13Z', 3.1)}
      {cell(9, 'M-6 5l6-5 6 5M-6-1l6-5 6 5')}

      {dot(120, 64, 22)}
      {repeat(9, (i) =>
        at(120, 64, 1, ink(i % 2 ? 'M-1.6-26.5h3.2l.6-6h-4.4Z' : 'M-1.6-26.5h3.2l1-9h-5.2Z'), -72 + i * 18),
      )}
      {at(
        120,
        105,
        1.1,
        <>
          <path d={theatreCrown} fill="black" stroke="black" strokeWidth="6.6" strokeLinejoin="round" />
          {dot(0, -41, 8.4, true)}
          {ink(theatreCrown)}
          {dot(0, -41, 5)}
          {dot(0, -41, 2.1, true)}
          {repeat(25, (i) => {
            const x = -53.6 + i * 4.47;
            return line(`M${r1(x)} ${r1(theatreRoof(x) + 3.6)}V-21.6`, 1.9, true);
          })}
          {ink('M-64-19h128q3 4 0 8h-128q-3-4 0-8Z')}
          {repeat(14, (i) => cut(`M${-61.3 + i * 9} -16.4h5.6v2.6h-5.6Z`))}
          {ink('M-54-12h108V0h-108Z')}
          {repeat(8, (i) => cut(`M${-50 + i * 5.4} -9.2h2.6v6.6h-2.6Z`))}
          {repeat(8, (i) => cut(`M${9.6 + i * 5.4} -9.2h2.6v6.6h-2.6Z`))}
          {cut('M-5.5 0v-7q5.5-3.6 11 0v7Z')}
          {ink('M-80 8Q-38-1 0-1q38 0 80 9v3.2Q38 2.4 0 2.4-38 2.4-80 11.2Z')}
        </>,
      )}

      {palm(24, 113, 98, 0.6)}
      {palm(216, 113, 90, 0.6, -2)}
      {[33, 39.6].map((x, i) => (
        <g key={x}>
          {line(`M${x} 107V${82 + i * 4}`, 2.4)}
          {dot(x, 81 + i * 4, 1.9)}
        </g>
      ))}
      {ink('M196.5 105V85h7.5v9h6v11Z')}
      {cut('M199 88h2.6v2.4H199ZM199 93.4h2.6v2.4H199ZM199 98.8h2.6v2.4H199Z')}
      {line('M200.2 85v-6', 2.4)}
      {line('M48 36h24M56 43h12M168 38h22M176 45h10', 2.6)}

      {line('M108 127l6-13M132 127l-6-13', 2.6)}
      {line('M120 119v6', 2.4)}
      {line('M12 121h14M33 121h32M73 121h24M14 127h38M60 127h34M143 121h22M173 121h34M214 121h13M146 127h38M192 127h34', 2.6)}

      {ink('M5 131h230v21H5Z')}
      <g fill="black">
        {stampLabel('LAGOS', 120, 148.2, 19, 'Wide')}
        {stampLabel('19', 46, 148.2, 19)}
        {stampLabel('77', 194, 148.2, 19)}
      </g>
      {ring(18, 141.5)}
      {ring(222, 141.5)}
      {stampLabel('নাইজেরিয়া', 120, 188, 24, 'Wide')}
      {line('M9 178h22M209 178h22', 3)}
    </>
  );
}

function PixelNigeria() {
  return (
    <>
      <path d="M32 2h8v6h6v4h8v4h8v8h8v6h-8v26H10V30H2v-6h8v-8h8v-4h8V8h6Z" />
      {hole(
        'M35 4h2v2h-2ZM14 18h2v4h-2ZM20 14h2v8h-2ZM26 10h2v12h-2ZM32 10h2v12h-2ZM38 10h2v12h-2ZM44 10h2v12h-2ZM50 14h2v8h-2ZM56 18h2v4h-2Z',
      )}
      {initial('ন', 36, 43, 18, true)}
    </>
  );
}

function SouthAfrica() {
  const peaks =
    'M12 126V114Q22 104 30 90L39 76L47 87Q54 95 61 93L64 88L67 74L69 72H164L166 74L168 94Q172 104 180 112L185 104L189 93L192 86L195 87L198 95Q202 106 207 110Q214 104 222 108L228.5 113V126Z';
  const heights = [3, 5, 3, 6, 4, 9, 5, 12, 6, 4, 8, 5, 3, 10, 6, 4, 7, 3, 5, 3, 6, 4, 3];
  let x = 40;
  let lights = '';
  const city =
    `M${x} 126` +
    heights
      .map((h, i) => {
        const w = h > 8 ? 7.4 : 5 + ((i * 7) % 4);
        if (h > 8) lights += `M${r1(x + 2.7)} ${128.6 - h}h2v2.2h-2Z`;
        x += w;
        return `V${126 - h}h${w}`;
      })
      .join('') +
    'V126Z';
  const wave = (x0: number, y: number, n: number) => `M${x0} ${y}q3.5-3 7 0${'t7 0'.repeat(n - 1)}`;
  const band = (d: string, bx: number, w = 3, flip = false) =>
    at(bx, 169, 1, <g transform={flip ? 'scale(-1 1)' : undefined}>{line(d, w, true)}</g>);
  return (
    <>
      <path
        d="M6 180V56h18c18 0 14-22 34-22h8v-6q54-36 108 0v6h8c20 0 16 22 34 22h18V180Z"
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {stampLabel('1085 M', 120, 30.4, 16, 'Condensed')}
      {stampLabel('CAPE TOWN', 120, 48.8, 17, 'Condensed')}

      <path
        d="M75 67Q69 60 77.6 59.6Q82 54 91 57Q97 53 105 56.4Q112 52.6 120 56Q127 53.4 133 56.6Q140 54 146 57.6Q153.6 59 150 67Z"
        fill="none"
        stroke="white"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {ink(peaks)}
      {ink('M157 73v-6.4h6.4V73Z')}
      {cut('M113.4 71h5.4l-1.4 18-2.2 22-1.4-22Z')}
      {[79.6, 84.6, 89.6].map((y) => (
        <g key={y}>{line(`M70 ${y}h7.6M85.6 ${y}h7.8M100.8 ${y}h9M122 ${y}h5.4M136 ${y}h7.6M152.4 ${y}h2`, 2, true)}</g>
      ))}
      {line('M82 76l-1 18M97 76.6v17.4M131 76l1 18M147 76.6l1.6 17.4M157.6 77l1.4 16', 2, true)}
      {line('M76 99l-6 16M94 99l-3 14M104 103l-1 11M127 103l2 11M139 99l4 15M153 99l7 15M163.6 76L177 109', 2, true)}
      {line('M39 83l-9 24M42 88l7 18M25 103l-6 13M192.6 93l-2.6 11M198.6 101l3 7M212 113h10', 2, true)}

      <path d={city} fill="black" stroke="black" strokeWidth="6" strokeLinejoin="round" />
      {ink(city)}
      {cut(lights)}
      {ink('M10 125.6h220v3H10Z')}

      {dot(212, 76, 6.5)}
      {repeat(8, (i) => at(212, 76, 1, ink('M-1.4-10.2h2.8l.5-5h-3.8Z'), i * 45 + 22.5))}
      {line('M14 66h14M19 72.6h9M172 62h14', 2.6)}

      {line(wave(24, 135.4, 6), 2.8)}
      {line(wave(80, 135.4, 6), 2.8)}
      {line(wave(164, 135.4, 8), 2.8)}
      {line(wave(94, 142.6, 4), 2.8)}
      {line(wave(178, 142.6, 6), 2.8)}
      {line(wave(108, 149.8, 2), 2.8)}
      {line(wave(164, 149.8, 9), 2.8)}
      {at(
        146,
        143,
        1,
        <>
          {ink('M-15 0H15L11 5.4H-12ZM4 0v-5h8v5ZM7-5v-3h3.2v3ZM-10 0v-3.4h9.6V0Z')}
        </>,
      )}
      {line('M12.6 145Q44 142 76 150', 2.8)}
      {[
        [18, 151],
        [30, 150.6],
        [42, 151.4],
        [54, 152.8],
      ].map(([cx, cy]) => (
        <g key={cx}>{dot(cx, cy, 1.4)}</g>
      ))}

      {ink('M6 158h228v22H6Z')}
      {band('M0-7l8 7-8 7-8-7Z', 120)}
      {[1, -1].map((s) => (
        <g key={s}>
          {band('M-4-6.5l6 6.5-6 6.5M3-6.5l6 6.5-6 6.5', 120 + s * 21, 2.4, s < 0)}
          {band('M0-6.5l7.5 12.5h-15Z', 120 + s * 45)}
          {band('M-3-6.5v13M3-6.5v13', 120 + s * 64.5, 2.4)}
          {band('M0 6.5l7.5-12.5h-15Z', 120 + s * 84)}
          {band('M-3-6.5l6 6.5-6 6.5', 120 + s * 103, 2.4, s < 0)}
        </g>
      ))}
      {stampLabel('SOUTH AFRICA', 120, 208, 22)}
    </>
  );
}

function PixelSouthAfrica() {
  return (
    <>
      <path d="M28 5h4V3h8v2h6V3h8v2h4v2H28Z" />
      <path d="M2 42V30h2v-6h2v-4h2v-4h2v-4h4v4h2v4h2v4h2v4h4V10h38v18h4v-2h2v-4h2v-4h4v4h2v4h2v4h6v12Z" />
      <path d="M4 46h16v2H4ZM26 46h20v2H26ZM52 46h16v2H52ZM74 46h8v2h-8Z" />
      {initial('দ', 43, 26, 20, true)}
    </>
  );
}

function Kenya() {
  return (
    <>
      <path d="M4 4h162v218H4Z" fill="none" stroke="white" strokeWidth="3" />
      <path d="M18 18h134v190H18Z" fill="none" stroke="white" strokeWidth="3" />
      {repeat(16, (i) => (
        <>
          {dot(11 + i * 9.867, 11, 2.5)}
          {dot(11 + i * 9.867, 215, 2.5)}
        </>
      ))}
      {repeat(20, (i) => (
        <>
          {dot(11, 20.71 + i * 9.714, 2.5)}
          {dot(159, 20.71 + i * 9.714, 2.5)}
        </>
      ))}
      {line('M18 181h134', 3)}
      {stampLabel('কেনিয়া', 85, 203, 18, 'Wide')}
      {ink('M32 190.6l4.2 4.2-4.2 4.2-4.2-4.2ZM138 190.6l4.2 4.2-4.2 4.2-4.2-4.2Z')}

      {stampLabel('19', 35.4, 64, 15)}
      {stampLabel('73', 35.4, 82, 15)}
      {line('M24 95h18M29 101.6h11', 2.6)}

      {ink('M53 152V43L47.4 36.6V30H53v-3.4h18V30h5.6v6.6L71 43v109Z')}
      {repeat(6, (i) => cut(`M${50 + i * 4.4} 32.2h2.6v2.2h-2.6Z`))}
      {repeat(22, (i) => cut(`M55.4 ${47 + i * 4.6}h5.4v2h-5.4ZM63.2 ${47 + i * 4.6}h3.6v2h-3.6Z`))}

      {line('M80 110L86 101Q90 97 95 101L99 104L105 96Q110 92 115 97L119 101L125 95Q130 92 134 97L138 102L142 99.6L146.6 106', 2.6)}
      {line('M90.4 99.6l-2 7M108 94.6l-2.4 9M112.6 95l3 8M128 93.6l-2.4 9M132.4 95l3 7', 2.4)}

      {ink('M84 152l1.2-4.6Q100 141 105.6 124q4.4-4 8.8 0Q120 141 132.8 147.4l1.2 4.6Z')}
      {line('M110 129v19M105.4 132L98.6 148M114.6 132l6.8 16M99.6 141.6L91 148M120.4 141.6l8.6 6.4', 2, true)}
      {ink('M46 149.6h101v8.4H46Z')}
      {repeat(11, (i) => cut(`M${50.6 + i * 8.6} 152.6h4.6v2.8h-4.6Z`))}
      {line('M51 162.5h91M47.5 168.4h97', 2.6)}
      {line('M52 174.6h16m6 0h16m6 0h16m6 0h16m6 0h12', 2.6)}

      {[139, 145.5].map((px, i) => (
        <g key={px}>
          {line(`M${px} 150V${127 + i * 5}`, 2.4)}
          {dot(px, 126 + i * 5, 1.7)}
        </g>
      ))}

      {ink('M33.6 150.4v-28h3v28Z')}
      {dot(35, 120, 7.5)}
      {dot(28.4, 123, 5.5)}
      {dot(41.6, 123, 5.5)}
      {dot(31, 114.6, 5.5)}
      {dot(39.6, 114.4, 5.5)}
      {dot(30, 117, 1.2, true)}
      {dot(38.4, 115, 1.2, true)}
      {dot(34.6, 123, 1.2, true)}
      {dot(41.4, 122.4, 1.2, true)}
      {dot(27.6, 123.6, 1.2, true)}

      {line('M24 176h20', 2.6)}
      {line('M27 170v-4M33.5 170v-8M40 170v-4', 2.4)}
      {dot(27, 160.4, 1.4)}
      {dot(40, 160.4, 1.4)}
      {dot(33.5, 156.2, 1.4)}

      {dot(118, 44, 9)}
      {repeat(10, (i) => at(118, 44, 1, ink(i % 2 ? 'M-1.5-13h3l.4-4h-3.8Z' : 'M-1.5-13h3l.6-6h-4.2Z'), i * 36))}
      {line('M84 30h12M88 36.4h7', 2.6)}
      {stampLabel('NAIROBI', 113.4, 84, 15, 'Condensed')}
    </>
  );
}

function PixelKenya() {
  return (
    <>
      <path d="M12 60V12H8v-2H6V6h4V4h12v2h4v4h-2v2h-4v48h8v-4h2v-4h2v-4h2v-4h8v4h2v4h2v4h2v4h4v4H4v-4Z" />
      {hole(
        'M14 16h4v2h-4ZM14 22h4v2h-4ZM14 28h4v2h-4ZM14 34h4v2h-4ZM14 40h4v2h-4ZM14 46h4v2h-4ZM14 52h4v2h-4ZM37 48h2v10h-2ZM32 54h2v4h-2ZM42 54h2v4h-2Z',
      )}
      {initial('ক', 39, 22, 20)}
    </>
  );
}

// A hill of flat-roofed houses: solid cubes, plain plaster faces and small windows.
function town(o: {
  cx: number;
  base: number;
  tiers: number;
  h: number;
  half: number;
  shrink: number;
  wall: number;
  cut: string;
}) {
  const cubes: ReactNode[] = [];
  const faces: ReactNode[] = [];
  for (let t = 0; t < o.tiers; t++) {
    const half = o.half - t * o.shrink + rnd(t + 1) * o.shrink * 0.45;
    const mid = o.cx + (rnd(t + 20) - 0.5) * o.shrink * 0.5;
    const y = o.base - (t + 1) * o.h;
    const end = mid + half;
    let x = mid - half;
    for (let k = 0; x < end - 1; k++) {
      let w = o.h * (1.15 + rnd(t * 31 + k * 7 + 3) * 0.8);
      if (end - x - w < o.h * 1.1) w = end - x;
      const lift = rnd(t * 13 + k * 5) * 2.2;
      const key = `${t}-${k}`;
      cubes.push(
        <rect key={key} x={r1(x)} y={r1(y - lift)} width={r1(w + 0.3)} height={r1(o.h + lift + 0.3)} />,
      );
      const kind = rnd(t * 17 + k * 3 + 5);
      const l = x + (k === 0 ? o.wall : o.wall / 2);
      const r = x + w - (x + w >= end - 0.01 ? o.wall : o.wall / 2);
      if (kind < 0.42) {
        faces.push(
          <rect key={key} x={r1(l)} y={r1(y + o.wall)} width={r1(r - l)} height={r1(o.h - o.wall)} fill={o.cut} />,
        );
      } else if (kind < 0.85) {
        const two = w > o.h * 1.6;
        faces.push(
          <path
            key={key}
            fill={o.cut}
            d={(two ? [0.3, 0.7] : [0.5])
              .map((f) => `M${r1(x + w * f - 1)} ${r1(y + o.wall - 0.1)}h2v2.2h-2Z`)
              .join('')}
          />,
        );
      }
      x += w;
    }
  }
  return (
    <>
      {cubes}
      {faces}
    </>
  );
}

function Algeria() {
  const id = useId();
  const lozenge = (x: number) =>
    at(
      x,
      164,
      1,
      <>
        {cut('M0-8l9 8-9 8-9-8Z')}
        {dot(0, 0, 2.4)}
      </>,
    );
  return (
    <>
      <path d="M8 175V80A102 72 0 0 1 212 80V175Z" fill="none" stroke="white" strokeWidth="4" />
      <path id={id} d="M24 80A86 56 0 0 1 196 80" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 15, letterSpacing: 4 }}>
        <textPath href={'#' + id} startOffset="50%">
          GHARDAIA
        </textPath>
      </text>

      {dot(60, 56, 9)}
      {line('M30 70h14M36 76.5h8M160 58h20M168 64.5h10', 2.6)}
      {line('M210 101h-8l-4-6h-11l-3.4 4', 2.6)}
      {line('M190 105.6h8', 2.4)}

      {ink('M113 71L114.6 36L113.8 31.4L116.2 33.6H119.8L122.2 31.4L121.4 36L123 71Z')}
      {cut('M117 40h2v4h-2ZM117 55h2v3.4h-2Z')}
      {town({ cx: 118, base: 124, tiers: 8, h: 7, half: 73, shrink: 8.5, wall: 2.6, cut: 'black' })}
      {ink('M41 123.6h155v12H41Z')}
      {repeat(7, (i) => cut(`M${104 + i * 9.4} 135.6v-5.6q3-4.4 6 0v5.6Z`))}
      {cut('M68 135.6v-7q4.4-5.4 8.8 0v7Z')}
      {line('M47 129h14M83 129h14M172 129h7m4.6 0h6', 2, true)}

      {palm(26.4, 135.6, 118, 0.5)}
      {palm(36, 135.6, 96, 0.5, -3)}

      {line('M78 141.4q16 2 32 0t32 0 32 0 20-.8', 2.6)}
      {line('M14 147.4q16 2 32 0t32 0 32 0 32 0 32 0 30 .4', 2.6)}
      {dot(30, 141, 1.5)}
      {dot(44, 141.8, 1.5)}
      {dot(58, 141.2, 1.5)}

      {ink('M8 153h204v22H8Z')}
      {[-72, -36, 0, 36, 72].map((dx) => (
        <g key={dx}>{lozenge(110 + dx)}</g>
      ))}
      {[-90, -54, -18, 18, 54, 90].map((dx) => (
        <g key={dx}>{at(110 + dx, 164, 1, cut('M-5-7.5h10L-5 7.5h10Z'))}</g>
      ))}
      {stampLabel('আলজেরিয়া', 110, 206, 26, 'Wide')}
    </>
  );
}

function PixelAlgeria() {
  return (
    <>
      <path d="M31 4h4v10h2v10h3v6h6v6h6v6h6v6h4v6H4v-6h4v-6h6v-6h6v-6h6v-6h3V14h2Z" />
      {hole(
        'M32 28h2v2h-2ZM25 34h2v2h-2ZM39 34h2v2h-2ZM19 40h2v2h-2ZM32 40h2v2h-2ZM45 40h2v2h-2ZM13 46h2v2h-2ZM25 46h2v2h-2ZM39 46h2v2h-2ZM51 46h2v2h-2ZM9 52h2v4H9ZM19 52h2v4h-2ZM31 52h4v4h-4ZM45 52h2v4h-2ZM55 52h2v4h-2Z',
      )}
      {initial('আ', 14, 15, 18)}
    </>
  );
}

// Left edge of the Kasubi dome at height y; the right edge mirrors it about x = 105.
function domeEdge(y: number) {
  if (y >= 90) {
    const s = (52 - Math.sqrt(2704 - 64 * (126 - y))) / 32;
    return 55 + 2 * s + 23 * s * s;
  }
  return 80 + 25 * (1 - Math.sqrt(1 - (90 - y) / 5));
}

function Uganda() {
  const id = useId();
  const dome = 'M55 126Q56 100 80 90Q105 80 130 90Q154 100 155 126Z';
  const fence = (from: number, to: number) => {
    const posts = Array.from({ length: Math.round((to - from) / 5) + 1 }, (_, i) => {
      const x = from + i * 5;
      return [x, 126 + 20 * Math.sqrt(1 - ((x - 105) / 62) ** 2)] as const;
    });
    return (
      <>
        {line(posts.map(([x, y]) => `M${x} ${r1(y)}v8`).join(''), 2.4)}
        {line('M' + posts.map(([x, y]) => `${x} ${r1(y + 1.8)}`).join('L'), 2.2)}
        {line('M' + posts.map(([x, y]) => `${x} ${r1(y + 6.2)}`).join('L'), 2.2)}
      </>
    );
  };
  const leafy = (x: number, y: number, flip = 1) =>
    at(
      x,
      y,
      1,
      <g transform={`scale(${flip} 1)`}>
        {dot(0, 2, 8.4)}
        {dot(8, -4, 7)}
        {dot(-7, -2, 6.4)}
        {dot(1, -7, 6)}
        {line('M-9-2q3-3 6 0M4-6q3-3 6 0M-2 3q3-3 6 0M-1-9.6q2.4-2 4.6 0', 2, true)}
      </g>,
    );
  return (
    <>
      <circle cx="105" cy="105" r="100" fill="none" stroke="white" strokeWidth="4" />
      {repeat(44, (i) => at(105, 105, 1, ink('M-4.6-98.6L0-89.4 4.6-98.6Z'), (i * 360) / 44))}
      <circle cx="105" cy="105" r="83" fill="none" stroke="white" strokeWidth="2.6" />
      <circle cx="105" cy="105" r="77" fill="none" stroke="white" strokeWidth="2.6" />
      <path id={id} d="M45 105a60 60 0 0 1 120 0" fill="none" />
      <path id={id + 'b'} d="M36 105a69 69 0 0 0 138 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 15, letterSpacing: 4 }}>
        <textPath href={'#' + id} startOffset="50%">
          KASUBI
        </textPath>
      </text>
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 14, letterSpacing: 2 }}>
        <textPath href={'#' + id + 'b'} startOffset="50%">
          1882
        </textPath>
      </text>

      {line('M80 79Q93 72 105 75.6T129 79', 2.6)}
      {line('M110 63h17M117 69h9', 2.4)}
      {at(48, 103, 0.85, leafy(0, 0, -1))}
      {at(162, 102, 0.85, leafy(0, 0))}
      {leafy(61, 90)}
      {leafy(149, 89, -1)}
      <path d={dome} fill="black" stroke="black" strokeWidth="6.4" strokeLinejoin="round" />
      {ink(dome)}
      {[120.5, 115.2].map((y) => {
        const x = domeEdge(y) + 3.2;
        return (
          <g key={y}>
            {line(`M${r1(x)} ${y}Q${r1((x + 92) / 2)} ${y - 1} 92 ${y - 1.4}`, 2, true)}
            {line(`M118 ${y - 1.4}Q${r1((328 - x) / 2)} ${y - 1} ${r1(210 - x)} ${y}`, 2, true)}
          </g>
        );
      })}
      {[110.1, 105.2, 100.5, 96, 91.7].map((y) => {
        const x = domeEdge(y) + 3.2;
        return <g key={y}>{line(`M${r1(x)} ${y}Q105 ${y - 3} ${r1(210 - x)} ${y}`, 2, true)}</g>;
      })}
      {cut('M96 126v-8q9-9 18 0v8Z')}
      {ink('M99.2 126.4v-7q5.8-5.6 11.6 0v7Z')}
      {cut('M101.6 127v-6.6h2.2V127ZM106.2 127v-6.6h2.2V127Z')}

      {ink('M38.5 126q0-9.6 6-9.6t6 9.6Z')}
      {cut('M43.3 126.4v-4h2.4v4Z')}
      {ink('M159.5 126q0-9.6 6-9.6t6 9.6Z')}
      {cut('M164.3 126.4v-4h2.4v4Z')}

      {fence(46, 91)}
      {fence(119, 164)}
      {line('M97 141.4v13M113 141.4v13', 3)}

      {stampLabel('UGANDA', 105, 236, 26, 'Wide')}
    </>
  );
}

function PixelUganda() {
  return (
    <>
      <path d="M2 32V22h2v-6h2v-4h4V8h6V6h6V4h20v2h6v2h6v4h4v4h2v6h2v10Z" />
      {hole(
        'M18 12v-2h28v2ZM10 20v-2h6v-2h32v2h6v2h-8v-2H18v2ZM6 28v-2h6v-2h12v2H14v2ZM58 28v-2h-6v-2H40v2h10v2ZM28 32v-4h2v-2h4v2h2v4Z',
      )}
      <path d="M2 36h2v4h2v-4h2v4h2v-4h2v4h2v-4h2v14h-2v-8h-2v8h-2v-8H8v8H6v-8H4v8H2Z" />
      <path d="M48 36h2v4h2v-4h2v4h2v-4h2v4h2v-4h2v14h-2v-8h-2v8h-2v-8h-2v8h-2v-8h-2v8h-2Z" />
      {initial('উ', 32, 50, 22)}
    </>
  );
}

function Cameroon() {
  const id = useId();
  const roof = 'M40 116Q63 90 86.5 51Q90 44 93.5 51Q117 90 140 116V122.4H40Z';
  const roofEdge = (y: number) => {
    const s = (-52 + Math.sqrt(2704 + 52 * (116 - y))) / 26;
    return 40 + 46 * s + 0.5 * s * s;
  };
  const post = 'M-2.5 0v8h1.1v3h-1.1v7.4h1.1v3h-1.1V30h5v-8.6h-1.1v-3h1.1V11h-1.1V8h1.1V0Z';
  const hutShape = 'M-7.5 0v-7h-2l9.5-14 9.5 14h-2v7Z';
  const hut = (x: number, y: number, s: number) =>
    at(
      x,
      y,
      s,
      <>
        <path d={hutShape} fill="black" stroke="black" strokeWidth={6.4 / s} />
        {ink(hutShape)}
        {cut('M-1.3 .4v-4.6h2.6V.4Z')}
        {line('M-3.6-11h7.2', 2 / s, true)}
      </>,
    );
  const leaf = 'M0 1Q-6.4-9 0-20Q6.4-9 0 1Z';
  const banana = (bx: number) =>
    at(
      bx,
      183,
      1,
      <>
        {at(0, 0, 1, ink(leaf), -42)}
        {at(0, 0, 1.12, ink(leaf), 2)}
        {at(0, 0, 1, ink(leaf), 44)}
      </>,
    );
  const slope = { fontFamily: stampFaces.Condensed, fontSize: 14, letterSpacing: 1.5 };
  return (
    <>
      <path d="M8 209V80L90 9l82 71v129Z" fill="none" stroke="white" strokeWidth="4" strokeLinejoin="round" />
      <path id={id} d="M18.1 91.7L100.1 20.7" fill="none" />
      <path id={id + 'b'} d="M79.9 20.7L161.9 91.7" fill="none" />
      <text textAnchor="middle" style={slope}>
        <textPath href={'#' + id} startOffset="45%">
          BANDJOUN
        </textPath>
      </text>
      <text textAnchor="middle" style={slope}>
        <textPath href={'#' + id + 'b'} startOffset="55%">
          17 M
        </textPath>
      </text>
      {at(105, 37.6, 1, ink('M0-3.6l3.6 3.6-3.6 3.6-3.6-3.6Z'))}
      {at(150.6, 77, 1, ink('M0-3.6l3.6 3.6-3.6 3.6-3.6-3.6Z'))}

      {ink('M13.2 124V106Q16 99 22 102Q26 94 34 98Q41 95 44 103Q49 106 47 112L44 124Z')}
      {line('M17 109q3-3 6 0M29 104q3-3 6 0M22 117q3-3 6 0M35 113q3-3 6 0', 2, true)}
      {ink('M166.8 124V104Q163 98 158 101Q153 93 146 97Q139 95 137 103Q131 107 133 113L136 124Z')}
      {line('M157 107q3-3 6 0M144 103q3-3 6 0M150 116q3-3 6 0M139 111q3-3 6 0', 2, true)}

      <path d={roof} fill="black" stroke="black" strokeWidth="6.6" strokeLinejoin="round" />
      {dot(90, 43, 6, true)}
      {ink(roof)}
      {ink('M88.4 50v-6h3.2v6Z')}
      {dot(90, 42.6, 2.7)}
      {line('M45.4 115h89.2', 2, true)}
      {[108.4, 101, 93.6, 86.2, 78.8, 71.4, 64, 57].map((y) => {
        const x = roofEdge(y) + 3.2;
        return <g key={y}>{line(`M${r1(x)} ${y}Q90 ${y - 2.4} ${r1(180 - x)} ${y}`, 2, true)}</g>;
      })}
      {[46, 59.5, 73, 107, 120.5, 134].map((px) => (
        <g key={px}>{at(px, 122, 1, ink(post))}</g>
      ))}
      {line('M52.8 122v30M66.2 122v30M113.8 122v30M127.2 122v30', 2.4)}
      {ink('M79.2 122h21.6v30H79.2Z')}
      {cut('M86.4 147v-16h7.2v16Z')}
      {repeat(4, (i) => cut(`M81.8 ${125 + i * 6}h2.2v2.4h-2.2ZM96 ${125 + i * 6}h2.2v2.4H96Z`))}
      {ink('M40 151.6h100v4.6H40Z')}

      {hut(26, 148, 1)}
      {hut(154, 148, 1)}
      {hut(27, 184, 1.3)}
      {hut(153, 184, 1.3)}
      {banana(58)}
      {banana(122)}
      {line('M80 183l5-22M100 183l-5-22', 2.6)}
      {line('M90 166v4M90 176v5', 2.4)}
      {line('M68 160.8h9M103 160.8h9', 2.4)}

      {ink('M8 187h164v22H8Z')}
      {[24, 90, 156].map((bx) => (
        <g key={bx}>
          {dot(bx, 198, 6, true)}
          {dot(bx, 198, 2.8)}
        </g>
      ))}
      {[57, 123].map((bx) => (
        <g key={bx}>
          {at(bx, 198, 1, cut('M0-7.4l7.4 7.4-7.4 7.4-7.4-7.4Z'))}
          {at(bx, 198, 1, ink('M0-2.7l2.7 2.7-2.7 2.7-2.7-2.7Z'))}
        </g>
      ))}
      {[40.5, 73.5, 106.5, 139.5].map((bx) => (
        <g key={bx}>{at(bx, 198, 1, line('M-6 1.6q1.5-5 3-1.6t3 0 3 0 3-1.6', 2.2, true))}</g>
      ))}
      {stampLabel('CAMEROON', 90, 236, 22)}
    </>
  );
}

function PixelCameroon() {
  return (
    <>
      <path
        d="M26 2h4v4h2v4h2v4h2v4h2v4h2v4h2v4h2v4h2v4h4v4h4v4h-6v16h4v4H4v-4h4V46H2v-4h4v-4h4v-4h2v-4h2v-4h2v-4h2v-4h2v-4h2v-4h2V6h2ZM12 46v16h14V46ZM30 46v16h14V46Z"
        fillRule="evenodd"
      />
      {hole('M24 12h8v2h-8ZM22 18h12v2H22Z')}
      {initial('ক', 28, 33, 16, true)}
    </>
  );
}

export const regular = {
  NG: [240, 196, Nigeria],
  ZA: [240, 214, SouthAfrica],
  KE: [170, 226, Kenya],
  DZ: [220, 213, Algeria],
  UG: [210, 242, Uganda],
  CM: [180, 242, Cameroon],
} satisfies Record<string, Regular>;

export const small = {
  NG: (
    <g transform="translate(64 58.6) scale(.86)">
      <circle cy="-36" r="17" />
      {repeat(7, (i) => at(0, -36, 1, ink('M-2-21.5h4l.8-6.5h-5.6Z'), -66 + i * 22))}
      <path d={theatreCrown} fill={paper} stroke={paper} strokeWidth="7.4" strokeLinejoin="round" />
      <circle cy="-41" r="9" fill={paper} />
      {ink(theatreCrown)}
      <circle cy="-41" r="5.4" />
      {repeat(13, (i) => {
        const x = -51.6 + i * 8.6;
        return carve(`M${r1(x)} ${r1(theatreRoof(x) + 4.4)}V-22`, 2.6);
      })}
      {ink('M-64-19h128q3 4 0 8h-128q-3-4 0-8ZM-54-12h108V0h-108Z')}
      {repeat(6, (i) => hole(`M${-50 + i * 7.2} -8.6h3.4v6h-3.4ZM${10.6 + i * 7.2} -8.6h3.4v6h-3.4Z`))}
      {hole('M-5.5 .2v-7q5.5-3.6 11 0v7Z')}
    </g>
  ),
  ZA: (
    <>
      {stroke('M40 13.4Q35 8 42 7.6 45 3 52 5.6 57 2 63 5 68 2 74 5.6 80 3.6 84 7.6 90 9 86 13.4Z', 2.8)}
      {ink(
        'M5 51V44Q11 38 15 30L20 22L25 30Q28 35 32 34L33.6 31L35 19L36 18H90L91 19L92.4 35Q95 41 100 44L103 38L106 30L108 29L110 30.6L112 37Q114 42 117 43Q120 41 123 42L124 44V51Z',
      )}
      {hole('M61.4 17.6h2.6l-.5 9-.8 9-.8-9Z')}
      {carve('M40 24.4h7M51.6 24.4h6M67.4 24.4h6M78 24.4h8M40 29.6h7M51.6 29.6h6M67.4 29.6h6M78 29.6h8')}
      {carve('M44 37l-2.4 8M56 38l-1 7M71 38l1 7M83 37l2.4 8M20 30l-4 12')}
      {stroke('M8 57.6q4-3 8 0t8 0 8 0 8 0M48 57.6q4-3 8 0t8 0 8 0 8 0 8 0M96 57.6q4-3 8 0t8 0 8 0', 2.8)}
    </>
  ),
  KE: {
    art: (
      <>
        {ink('M39.5 55V14L35.5 9.5V6h3.5V3.6h10V6h3.5v3.5L48.5 14v41Z')}
        {repeat(8, (i) => hole(`M41.7 ${16.6 + i * 4.8}h4.6v2.2h-4.6Z`))}
        {ink('M60 55l1-4Q71 45 75.5 34q2.5-3 5 0Q85 45 95 51l1 4Z')}
        {carve('M78 38v13M74.4 40L68.4 51M81.6 40l6 11', 2)}
        {ink('M28 54.6h76v4.8H28Z')}
        {stroke('M91 33L96 25.6Q99.4 22.4 103 26L106 29L110.6 23Q114 20 117.6 24.4L123 31.6', 3)}
        {stroke('M108.6 54V40M116 54V44', 3)}
        <circle cx="16" cy="40" r="7.4" />
        <circle cx="10.6" cy="45" r="5" />
        <circle cx="21.6" cy="45" r="5" />
        {ink('M14.4 59.4V46h3.2v13.4Z')}
        <circle cx="16" cy="12" r="6" />
      </>
    ),
    bar: true,
  },
  DZ: (
    <>
      {ink('M68.2 21L69.8 4.6L69.2 1.4L71.4 3H74.6L76.8 1.4L76.2 4.6L77.8 21Z')}
      {town({ cx: 73, base: 51.6, tiers: 5, h: 6.4, half: 43, shrink: 8.4, wall: 2.8, cut: paper })}
      {ink('M26 51.4h94v8H26Z')}
      {repeat(6, (i) => hole(`M${56 + i * 9.4} 59.6v-3.6q3-4 6 0v3.6Z`))}
      {palm(13.5, 59.4, 86, 0.42)}
      <circle cx="108" cy="13" r="6.4" />
    </>
  ),
  UG: (
    <>
      {ink('M14 49Q15 23 39 14Q64 5 89 14Q113 23 114 49Z')}
      {carve(
        'M19.6 42Q38 40.6 53 40.4M75 40.4Q90 40.6 108.4 42M22 34.4Q64 30 106 34.4M27 27Q64 22.4 101 27M35 20.4Q64 16 93 20.4M46.6 14.6Q64 11.6 81.4 14.6',
      )}
      {hole('M56 49.2v-6q8-8 16 0v6Z')}
      {ink('M59.4 49.2v-4.8q4.6-4.4 9.2 0v4.8Z')}
      {repeat(10, (i) => (
        <>
          <path d={`M${5 + i * 4.8} 53.4h2.4v6.6h-2.4Z`} />
          <path d={`M${120.6 - i * 4.8} 53.4h2.4v6.6h-2.4Z`} />
        </>
      ))}
      {ink('M5 55h45.6v3H5ZM77.4 55H123v3H77.4Z')}
    </>
  ),
  CM: {
    art: (
      <>
        {ink('M30 38Q46 26 61.6 6Q64 2 66.4 6Q82 26 98 38v5.4H30Z')}
        {carve('M40.6 31.4Q64 29.4 87.4 31.4M48 24.4Q64 22.4 80 24.4M54 17.2Q64 15.6 74 17.2')}
        {ink(
          'M33.2 43h3.6v13.4h-3.6ZM44.7 43h3.6v13.4h-3.6ZM79.7 43h3.6v13.4h-3.6ZM91.2 43h3.6v13.4h-3.6ZM54 43h20v13.4H54Z',
        )}
        {hole('M60.4 53.6v-7.4h7.2v7.4Z')}
        {ink('M28 56h72v3.6H28Z')}
        {ink('M6 59.6v-7H4l10-13 10 13h-2v7ZM106 59.6v-7h-2l10-13 10 13h-2v7Z')}
        {hole('M12.6 59.8v-4.4h2.8v4.4ZM112.6 59.8v-4.4h2.8v4.4Z')}
      </>
    ),
    bar: true,
  },
} satisfies Record<string, Small>;

export const compact = {
  NG: [72, 58, PixelNigeria],
  ZA: [86, 50, PixelSouthAfrica],
  KE: [54, 68, PixelKenya],
  DZ: [66, 58, PixelAlgeria],
  UG: [64, 64, PixelUganda],
  CM: [56, 68, PixelCameroon],
} satisfies Record<string, Compact>;
