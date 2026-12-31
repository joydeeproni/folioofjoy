import { useId } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel, windows } from './kit';

// A strip of paper around a part that stands in front of what is already drawn.
const clear = (d: string, width = 6) => (
  <path d={d} fill="black" stroke="black" strokeWidth={width} strokeLinejoin="round" />
);
const outline = (d: string, width = 2.6) => (
  <path d={d} fill="none" stroke="white" strokeWidth={width} strokeLinejoin="miter" />
);

function UnitedStates() {
  const rays = [-81, -64, -47, -30, -13, 13, 30, 47, 64, 81];
  const reach = [66, 50, 58, 48, 42, 42, 48, 58, 52, 64];
  const tank = 'M39.5 131.5v-9.5l6.5-5 6.5 5v9.5Z';
  const tankLegs = 'M42 137v-6M50 137v-6';
  const tank2 = 'M146.5 135.5v-9.5l6-4.5 6 4.5v9.5Z';
  const tankLegs2 = 'M149 141v-6M156 141v-6';
  const b1 = 'M6 176V150h13v-5h7v5h5v26Z';
  const b2 = 'M35.3 176V137.3H57.7V176Z';
  const b3 = 'M62 176V151h10v4h12v21Z';
  const b4 = 'M88.3 176V150.3H110.7V176Z';
  const b5 = 'M115 176V154h4v-5h11v5h8v22Z';
  const b6 = 'M142.3 176V141.3H164V176Z';
  return (
    <>
      {repeat(10, (i) => at(85, 55, 1, ink(`M-1.3-28L-2.3-${reach[i]}h4.6L1.3-28Z`), rays[i]))}
      {line('M110 68h22m6 0h9M119 74.5h25', 2.6)}
      {stampLabel('381 M', 37, 74, 12)}
      {line('M38 92h20M46 98.5h18', 2.6)}

      {outline('M13.3 160V108.3H28.7V160')}
      {line('M13.3 115h15.4M13.3 121.7h15.4M13.3 128.4h15.4M13.3 135.1h15.4M13.3 141.8h15.4M21 108v-9', 2.4)}
      {ink('M115.5 160V91h4v-7h13v7h4v69Z')}
      {windows(119, 95, 3, 9, 5.6, 6.4, 2.8, 3.4)}
      {cut('M124.9 86.5h2.2v3.5h-2.2Z')}

      {line('M85 38V16', 2.6)}
      {ink(
        'M83.7 37L82 42v6h-1.5v5H79v4h-2v6h-2.5v11H72v46h-3.5v6H65v6h-3.5v32h47v-32H105v-6h-3.5v-6H98V74h-2.5V63H93v-6h-2v-4h-1.5v-5H88v-6l-1.7-5Z',
      )}
      {line('M85 60v56M80.4 66v50M89.6 66v50M75.9 78v38M94.1 78v38', 2, true)}
      {line('M85 124v40M80.4 124v40M89.6 124v40M75.9 124v40M94.1 124v40M71.3 130v34M98.7 130v34M66.7 136v28M103.3 136v28', 2, true)}

      {clear(b1)}
      {clear(b2, 8.6)}
      {clear(tank)}
      {clear(b3)}
      {clear(b4, 8.6)}
      {clear(b5)}
      {clear(b6, 8.6)}
      {clear(tank2)}
      <path
        d="M21 6H149v5h5v5h5v5h5V181h-5v5h-5v5h-5v5H21v-5h-5v-5h-5v-5H6V21h5v-5h5v-5h5Z"
        fill="none"
        stroke="white"
        strokeWidth="4"
      />
      {ink('M6 172H164v9h-5v5h-5v5h-5v5H21v-5h-5v-5h-5v-5H6Z')}
      {ink(b1)}
      {windows(10, 154, 3, 3, 6.5, 6, 3, 3.4)}
      {outline(b2)}
      {ink(tank)}
      {line(tankLegs, 2.4)}
      {repeat(4, (j) => repeat(2, (i) => <rect x={40.3 + i * 8.9} y={142.6 + j * 7} width="3.5" height="4" />))}
      {ink(b3)}
      {windows(65.5, 159, 3, 2, 6.2, 6.4, 3, 3.4)}
      {outline(b4)}
      {line('M88.3 157.4h22.4M88.3 164.4h22.4', 2.4)}
      {ink(b5)}
      {windows(118.5, 158.5, 3, 2, 6.2, 6.4, 3, 3.4)}
      {outline(b6)}
      {ink(tank2)}
      {line(tankLegs2, 2.4)}
      {repeat(3, (j) => repeat(2, (i) => <rect x={147.3 + i * 7.6} y={146.6 + j * 7} width="3.5" height="4" />))}
      <g fill="black">{stampLabel('NEW YORK', 85, 192, 23, 'Condensed')}</g>

      {repeat(10, (i) => at(15 + i * 14.4, 204, 1, line('M0 0l4.2 5 4.2-5', 2.6)))}
      {stampLabel('UNITED STATES', 85, 230, 18, 'Condensed')}
    </>
  );
}

// El Castillo seen from a corner, projected from its measured size in metres:
// a 55.3 base, nine terraces to 24, a 6 m temple, a 45° stair on each face.
function Castillo({
  k,
  ox,
  oy,
  inkFill,
  cutFill,
  fine = true,
}: {
  k: number;
  ox: number;
  oy: number;
  inkFill: string;
  cutFill: string;
  fine?: boolean;
}) {
  const turn = (33 * Math.PI) / 180;
  const s = Math.sin(turn);
  const c = Math.cos(turn);
  const P = (x: number, y: number, z: number) => {
    const d = 118 + x * s + y * c;
    return `${(ox + (k * (x * c - y * s)) / d).toFixed(1)} ${(oy - (k * (z - 2)) / d).toFixed(1)}`;
  };
  const poly = (points: string[]) => `M${points.join('L')}Z`;
  const seg = (a: string, b: string) => `M${a}L${b}`;
  const half = (i: number) => 27.65 - 1.983 * i;
  const level = (i: number) => (i * 24) / 9;
  const tiers = Array.from({ length: 9 }, (_, i) => i);
  // The stepped edge where two faces meet, or where a stair wall meets a face.
  const profile = (at: (h: number, z: number) => string) => [
    ...tiers.flatMap((i) => [at(half(i), level(i)), at(half(i) - 1, level(i + 1))]),
  ];
  const near = profile((h, z) => P(-h, -h, z));
  const right = profile((h, z) => P(h, -h, z));
  const left = profile((h, z) => P(-h, h, z));
  const w = fine ? 2.4 : 2.6;
  const stroke = { fill: 'none', stroke: inkFill, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  const carve = { fill: 'none', stroke: cutFill, strokeLinecap: 'round' } as const;

  const courses = tiers
    .map((i) => (i ? seg(P(-half(i) - 0.98, -half(i) - 0.98, level(i)), P(half(i) + 0.98, -half(i) - 0.98, level(i))) : seg(P(-half(0), -half(0), 0), P(half(0), -half(0), 0))))
    .concat(seg(P(-10.79, -10.79, 24), P(10.79, -10.79, 24)))
    .join('');
  const panels = tiers
    .flatMap((i) => {
      const n = i < 8 ? 3 : 2;
      return Array.from({ length: n - 1 }, (_, j) => {
        const x = 4.4 + ((half(i) - 0.5 - 4.4) * (j + 1)) / n;
        return [x, -x].map((u) => seg(P(u, -half(i), level(i)), P(u, -half(i) + 1, level(i + 1)))).join('');
      });
    })
    .join('');
  const rungs = (n: number, across: (t: number) => string) =>
    Array.from({ length: n }, (_, j) => across((j + 0.5) / n)).join('');

  return (
    <>
      <path
        d={poly([
          ...left,
          P(-7.1, 7.1, 24),
          P(-7.1, 7.1, 31.5),
          P(-7.1, -7.1, 31.5),
          P(7.1, -7.1, 31.5),
          P(7.1, -7.1, 24),
          ...right.toReversed(),
          P(4.4, -33.8, 0),
          P(-4.4, -33.8, 0),
          P(-27.65, -27.65, 0),
          P(-33.8, -4.4, 0),
          P(-33.8, 4.4, 0),
        ])}
        fill={cutFill}
        stroke={cutFill}
        strokeWidth={fine ? 9.4 : 7}
        strokeLinejoin="round"
      />
      <path d={poly([...left, ...near.toReversed()])} fill={inkFill} />
      {fine && (
        <path
          d={tiers
            .slice(1)
            .map((i) => seg(P(-half(i) - 0.5, -half(i) + 2.4, level(i)), P(-half(i) - 0.5, half(i) - 3.2, level(i))))
            .join('')}
          {...carve}
          strokeWidth="2"
        />
      )}
      <path d={courses + (fine ? panels : '')} {...stroke} strokeWidth={w} />
      <path d={`M${right.join('L')}`} {...stroke} strokeWidth={w + 0.2} />

      <path
        d={poly([P(-33.8, -4.4, 0), P(-9.8, -4.4, 24), ...profile((h, z) => P(-h, -4.4, z)).toReversed()])}
        fill={cutFill}
      />
      <path d={poly([P(-33.8, -4.4, 0), P(-33.8, 4.4, 0), P(-9.8, 4.4, 24), P(-9.8, -4.4, 24)])} fill={inkFill} />
      <path
        d={rungs(fine ? 9 : 4, (t) => seg(P(-33.8 + 24 * t, -1.5, 24 * t), P(-33.8 + 24 * t, 1.7, 24 * t)))}
        {...carve}
        strokeWidth="2"
      />
      <path d={seg(P(-33.8, -4.4, 0), P(-27.65, -4.4, 0))} {...stroke} strokeWidth={w} />
      <path d={seg(P(-10.79, -10.79, 24), P(-10.79, 10.79, 24))} {...stroke} strokeWidth="3" />

      <path
        d={poly([P(-4.4, -33.8, 0), P(4.4, -33.8, 0), P(4.4, -9.8, 24), P(-4.4, -9.8, 24)])}
        fill={cutFill}
        stroke={cutFill}
        strokeWidth="1"
      />
      <path
        d={poly([P(-4.4, -33.8, 0), P(-4.4, -9.8, 24), ...profile((h, z) => P(-4.4, -h, z)).toReversed()])}
        fill={inkFill}
      />
      <path
        d={
          seg(P(-3.8, -33.8, 0), P(-3.8, -9.8, 24)) +
          seg(P(3.8, -33.8, 0), P(3.8, -9.8, 24)) +
          (fine ? rungs(14, (t) => seg(P(-3.8, -33.8 + 24 * t, 24 * t), P(3.8, -33.8 + 24 * t, 24 * t))) : '')
        }
        {...stroke}
        strokeWidth={w}
      />

      <path d={poly([P(-6.7, -6.7, 24.3), P(-6.7, 6.7, 24.3), P(-6.7, 6.7, 29), P(-6.7, -6.7, 29)])} fill={inkFill} />
      <path d={poly([P(-6.7, -1, 24), P(-6.7, 1, 24), P(-6.7, 1, 27.2), P(-6.7, -1, 27.2)])} fill={cutFill} />
      <path
        d={poly([
          P(-7.2, 7.2, 28.5),
          P(-7.2, -7.2, 28.5),
          P(7.2, -7.2, 28.5),
          P(7.2, -7.2, 30),
          P(-7.2, -7.2, 30),
          P(-7.2, 7.2, 30),
        ])}
        fill={inkFill}
      />
      <path d={seg(P(6.1, -6.7, 23.6), P(6.1, -6.7, 29))} {...stroke} strokeWidth={w} />
      <path
        d={[
          [-3.05, -1.75],
          [-0.65, 0.65],
          [1.75, 3.05],
          [-5, -3.8],
          [3.6, 4.8],
        ]
          .map(([a, b], i) =>
            i < 3
              ? poly([P(a, -6.7, 23.6), P(b, -6.7, 23.6), P(b, -6.7, 27.3), P(a, -6.7, 27.3)])
              : poly([P(a, -7.2, 29.8), P(b, -7.2, 29.8), P(b, -7.2, 31.4), P(a, -7.2, 31.4)]),
          )
          .join('')}
        fill={inkFill}
      />
    </>
  );
}

const fret = 'M0 0v-3.6h3.5v-3h3.5v-3h3.5v-3h3.2v12.6Z';
const hook = 'M12.5-11.35h9.6v6.2h-5v-2.2';
const cloudLine = 'M0 0h34M3.5 0q-2-7 5.5-7 2.5-6.5 10-3.5 6.5-2.5 8 4 5 .5 4 6.5';

function Mexico() {
  const bumps = [9, 7, 11, 8, 6, 10, 7, 9, 12, 7, 8, 10, 6, 9, 11, 7, 8, 9, 6, 10, 8, 7, 11, 9];
  const rise = [6, 8, 5, 9, 6, 7, 10, 5, 7, 6, 9, 5, 8, 6, 5, 8, 6, 9, 7, 5, 8, 6, 7, 6];
  return (
    <>
      <rect x="6" y="6" width="220" height="154" fill="none" stroke="white" strokeWidth="4" />
      {outline('M6 29H127l8-23')}
      {stampLabel('CHICHEN ITZA', 67, 23, 16, 'Condensed')}
      {at(
        194,
        38,
        1,
        <>
          <circle r="7.5" />
          {repeat(12, (i) => at(0, 0, 1, ink(i % 2 ? 'M-1.3-11.5L-1.8-17h3.6L1.3-11.5Z' : 'M-1.3-11.5L-2-21h4L1.3-11.5Z'), i * 30 + 8))}
        </>,
      )}
      {at(18, 54, 1, outline(cloudLine))}
      {at(50, 76, 0.8, outline(cloudLine, 3.2))}
      {at(142, 52, 0.75, outline(cloudLine, 3.4))}

      {ink(`M5.5 127V117${Array.from({ length: 26 }, (_, i) => `q${bumps[i % 24] / 2}-${rise[i % 24] + 3} ${bumps[i % 24]} 0`).join('')}V127Z`)}
      {line('M13 122q2.5-3 5 0M24 123q2.5-3 5 0M203 123q2.5-3 5 0M214 122q2.5-3 5 0', 2, true)}
      <Castillo k={264} ox={112} oy={126} inkFill="white" cutFill="black" />
      {line('M13.5 133.5h9M210 133.5h8M14 140h12m6 0h22m8 0h9m7 0h30m6 0h12m9 0h24m7 0h10m8 0h18m6 0h9', 2.4)}

      {repeat(8, (i) =>
        at(
          11.6 + i * 26.5,
          158.6,
          1,
          <>
            {ink(fret)}
            <path d={hook} fill="none" stroke="white" strokeWidth="2.5" />
          </>,
        ),
      )}
      {stampLabel('MEXICO', 116, 188, 26, 'Wide')}
      {line('M10 179h18M204 179h18', 3)}
    </>
  );
}

function PixelMexico() {
  return (
    <>
      <path d="M26 12h20v2h-2v8h4v6h6v6h6v6h6v6h4v6H2v-6h4v-6h6v-6h6v-6h6v-6h4v-8h-2Z" />
      <path fill={paper} d="M33 16h6v6h-6ZM32 24h8v4h-8ZM32 30h8v4h-8ZM32 36h8v4h-8ZM32 42h8v4h-8ZM32 48h8v4h-8Z" />
      <path d="M56 4h6v2h2v6h-2v2h-6v-2h-2V6h2Z" />
      {initial('ম', 11, 12, 14)}
    </>
  );
}

function Canada() {
  const id = useId();
  return (
    <>
      <circle cx="100" cy="100" r="94" fill="none" stroke="white" strokeWidth="4" />
      <circle cx="100" cy="100" r="87.4" fill="none" stroke="white" strokeWidth="2.4" />
      <clipPath id={id}>
        <circle cx="100" cy="100" r="82.8" />
      </clipPath>
      {stampLabel('TORONTO', 131, 60, 14, 'Condensed')}
      {stampLabel('553 M', 131, 74, 11)}
      <g clipPath={`url(#${id})`}>
        {line('M32 68h20m5.5 0h7M40 75h18M27 93h15M33 99.7h22', 2.6)}
        <g transform="translate(0 22) scale(1 .946) translate(0 -22)">
          {line('M82 42V22', 2.6)}
          {ink('M78.5 45v-3.2l1.5-1.3h4l1.5 1.3V45ZM80 58V44h4v14ZM75 57.5h14l3 3.6v3l-4.5 5.4h-11L72 64.1v-3Z')}
          {line('M76 61h12M76.6 65.8h10.8', 2.1, true)}
          {ink('M78.5 69V86Q79 112 73.5 134H90.5Q85 112 85.5 86V69Z')}
          {line('M82 75V128', 2, true)}
        </g>
        <g transform="translate(0 -6)">
          {outline('M27 134v-6.5q2-13.5 20-13.5t20 13.5v6.5')}
          {line('M27 127.5h40M37 116.5q-4 5-4.5 11M47 114v13.5M57 116.5q4 5 4.5 11', 2.4)}

          {ink('M95 135V106h12v29Z')}
          {line('M98.2 111h5.6M98.2 116.5h5.6M98.2 122h5.6M98.2 127.5h5.6', 2.2, true)}
          {outline('M111.3 135V88.3h11.4V135')}
          {line('M117 88.3V135M111.3 97.6h11.4M111.3 106.9h11.4M111.3 116.2h11.4M111.3 125.5h11.4', 2.4)}
          {ink('M127 135V91h12v44Z')}
          {windows(129.7, 95, 2, 6, 5.2, 6.2, 2.4, 3.4)}
          {outline('M143.3 135V103.3h4v-5h5.4V135')}
          {line('M143.3 110.5h9.4M143.3 117.5h9.4M143.3 124.5h9.4', 2.4)}
          {ink('M157 135V112h12v23Z')}
          {windows(159.7, 116, 2, 3, 5.2, 6, 2.4, 3.2)}
          {line('M10 134.5H190', 3)}

          {ink('M95 150h46l-3.5 6.5h-39ZM100 150v-7h36v7ZM112 143v-3.6h12v3.6Z')}
          {windows(103.5, 144.8, 6, 1, 5.4, 6, 2.6, 2.4)}
          {ink('M44 152h18l-3 4.5H48ZM52 150v-9l8 9Z')}
          {line('M52 153V141', 2.4)}
          {line('M22 144h12M66 142h12m6 0h6M68 149.5h18M24 151h10M149 142h22M147 149.5h9m6 0h16M146 157h20', 2.6)}

          {ink(
            'M30 206V174L50 172.5 52 171 56 161 60 171.5Q64 164 70 167Q75 162 80 167.5L82 170 86 160.5 90 170.5 93 164 96.5 171Q101 163.5 107 167Q112 162.5 117 168L119 170 123 160.5 127 171 129 170.5 132 164 135 171.5Q140 164 146 168Q151 165 155 171L170 173V206Z',
          )}
          {line('M56 178h26m6 0h20m6 0h26M67 170.5l3-1.5M103.5 170.5l3-1.5M142.5 171.5l3-1.5M62 184h14m7 0h30m6 0h18', 2, true)}
        </g>
      </g>
      {stampLabel('কানাডা', 100, 229, 30, 'Wide')}
      {line('M12 218h20M168 218h20', 3)}
    </>
  );
}

function PixelCanada() {
  return (
    <>
      <path d="M14 2h4v14h2v4h-2v6h6v2h2v6h-2v2h-6v10h2v10h2v10H10V56h2V46h2V36H8v-2H6v-6h2v-2h6v-6h-2v-4h2Z" />
      <path fill={paper} d="M10 30h12v2H10Z" />
      <path d="M30 40h26v26H30Z" />
      {initial('ক', 43, 53, 20, true)}
    </>
  );
}

function Cuba() {
  const id = useId();
  const rock = 'M97 182Q103 176 100 170Q97 163 103 158.5Q111 155 122 158L140 157 154 160.5 168 159 181 162V182Z';
  return (
    <>
      <path id={id} d="M26 92a69 69 0 0 1 138 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 15, fontWeight: 400, letterSpacing: 0 }}>
        <textPath href={'#' + id} startOffset="50%">
          LA HABANA
        </textPath>
      </text>
      {line('M106.5 64.5L50 46M106.5 70L30 71M129.5 64.5L156 50M129.5 70L166 67', 2.4)}
      {line('M30 100h18m5 0h8M134 102h18m5 0h8M141 109h16', 2.6)}
      {stampLabel('1845', 47, 128, 13)}

      {line('M9 164H83', 2.6)}
      <path d="M36 164a22 22 0 0 1 44 0" fill="none" stroke="white" strokeWidth="2.6" />
      {ink('M52 164a6 6 0 0 1 12 0Z')}
      {repeat(5, (i) => at(58, 164, 1, <path d="M-10 0H-22" stroke="white" strokeWidth="2.6" />, 30 + i * 30))}
      {line('M16 174q3.5-3 7 0t7 0M28 183q3.5-3 7 0t7 0M84 175q3.5-3 7 0M80 184q3.5-3 7 0', 2.6)}
      {ink('M49 176.5q13 4 29 0l-3.5 6.5h-22ZM57 180v-8h9v8Z')}
      {line('M71 179.5v-8', 2.4)}
      {dot(91, 160, 1.8)}
      {dot(94, 168.5, 1.8)}
      {dot(95.5, 151.5, 1.8)}

      {clear(rock)}
      {ink(rock)}
      {line('M108 164l-2 6M116 162l-3 8M126 164l-2 6.5M137 163l-3 7.5M147 166l-2 5.5M158 165l-3 7M169 166l-2 5.5', 2, true)}
      {line('M104 177.5q3.5-3 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0', 2, true)}
      {outline('M103.3 158.5L106.3 128.3H137L138.2 136.3H160L161 142.3H181')}
      {line('M138.2 136.3L139.6 159M161 142.3L162.2 161M106 134.5H137.6M139 142.3H160.6M162 148.3H181', 2.4)}
      {line('M112 142.5h7M125 142.5h7M110.5 150.5h5M121.5 150.5h6M146 150.5h8', 2.4)}
      {ink('M157.6 136.5v-5q2.4-4.4 4.8 0v5Z')}

      {ink('M111 128L112.7 77h10.6l1.7 51ZM110.5 77.5v-4h15v4ZM113.5 74v-10h9v10ZM112.3 64.3q5.7-9 11.4 0Z')}
      {line('M118 59v-5.5', 2.4)}
      {cut('M116.6 66h2.8v6h-2.8ZM116.8 90h2.4v5.5h-2.4ZM116.8 108h2.4v5.5h-2.4Z')}

      {line('M9 191H181', 3)}
      {line('M9 198.2H181M24 191v7M41 191v7M55 191v7M73 191v7M88 191v7M106 191v7M121 191v7M139 191v7M153 191v7M168 191v7M16 198v8M33 198v8M48 198v8M64 198v8M81 198v8M97 198v8M113 198v8M130 198v8M146 198v8M161 198v8M174 198v8', 2.4)}
      {line('M20 191V150', 2.6)}
      {ink('M16 150.5l1.6-6.5h4.8l1.6 6.5ZM16.6 144.5l3.4-3.5 3.4 3.5Z')}
      <path d="M9 206V92A86 86 0 0 1 181 92V206Z" fill="none" stroke="white" strokeWidth="4" />

      {stampLabel('CUBA', 95, 237, 28, 'Wide')}
      {line('M11 220h22M11 232h22M13.5 216v20M19.2 216v20M24.9 216v20M30.6 216v20M157 220h22M157 232h22M159.4 216v20M165.1 216v20M170.8 216v20M176.5 216v20', 2.4)}
    </>
  );
}

function PixelCuba() {
  return (
    <>
      <path d="M14 2h4v2h2v2h2v6h2v4h-2v24h8v4h12v4h12v16H4V40h8V16h-2v-4h2V6h2Z" />
      <path fill={paper} d="M15 7h2v4h-2Z" />
      <path d="M28 6h8v2h-8ZM40 6h6v2h-6ZM28 12h6v2h-6Z" />
      {initial('ক', 17, 52, 18, true)}
    </>
  );
}

const frond = 'M0 0q6-7.5 12 .5';

function Brazil() {
  const wave = (y: number) => `M8 ${y}q6-5 12 0${'t12 0'.repeat(17)}`;
  const boat = (
    <>
      {ink('M-9 0H9L6.5 4.2h-12ZM-1 .5v-3h5.5v3Z')}
      {line('M-3.5 0v-10', 2.4)}
    </>
  );
  const palm = (x: number, y: number, tall: number) =>
    at(
      x,
      y,
      1,
      <>
        {line(`M0 0q-2.5-${tall / 2} .5-${tall}`, 2.8)}
        {repeat(6, (i) => at(0.5, -tall, tall > 17.2 ? 1 : 0.85, line(frond, 2.6), [-158, -112, -62, -14, 28, -200][i]))}
      </>,
    );
  return (
    <>
      <path d="M8 139V26Q8 8 26 8H206Q224 8 224 26V139" fill="none" stroke="white" strokeWidth="4" />
      {line(wave(139) + wave(151.5) + wave(164), 6)}
      {stampLabel('RIO DE', 175, 26, 14)}
      {stampLabel('JANEIRO', 175, 41, 14)}
      {stampLabel('396 M', 37, 41, 11)}
      <g transform="translate(0 -4)">
        {dot(32, 75, 8.5)}
        {line('M8 98q8-8 17-5 8 3 14 1 7 0 10 6', 2.6)}
        {ink('M54 107Q56 84 62 62Q69 31 86 29Q101 28 109 46Q117 67 126 87Q131 97 139 91Q145 72 154 68Q168 62 182 66Q187 68 188 80Q189 98 198 107Z')}
        {ink('M84 30.5v-5h8v5ZM175 67v-6h9v6Z')}
        {line('M74 44Q66 66 64 93M84 37Q78 64 78 94M95 37Q94 66 96 94M104 47Q110 70 114 93M152 77q-3 10-2 17M166 71q1 12-1 23M178 73q3 10 3 21', 2.2, true)}
        {line(`M60 101${'q3-4.5 6 0'.repeat(10)}M146 101${'q3-4.5 6 0'.repeat(7)}`, 2, true)}
        {line('M180 63Q134 56 90 28M180 63Q204 78 224 100', 2.4)}
        <rect x="137.4" y="51.5" width="5.4" height="5" rx="1.6" />
      </g>
      {at(84, 122, 1.25, boat)}
      {at(122, 124.5, 1.25, boat)}
      {at(156, 122, 1.25, boat)}
      {line('M60 110h11M89 110h18M127 110h16M165 110h12M102 118.5h9M134 118h12M99.5 127.5h6', 2.4)}
      {palm(26, 141, 22)}
      {palm(52, 141, 17)}
      {palm(206, 136.5, 17.5)}
      {palm(182, 137, 13)}
      {stampLabel('ব্রাজিল', 116, 205, 30, 'Wide')}
    </>
  );
}

function PixelBrazil() {
  return (
    <>
      <path d="M12 4h8v2h2v8h2v8h2v8h2v20H4V28h2V16h2v-6h2V6h2ZM38 24h16v2h4v4h4v20H32V30h2v-4h4Z" />
      {repeat(10, (k) => (
        <rect x={20 + 2 * k} y={4 + 2 * k} width="4" height="2" />
      ))}
      <path d="M2 56h8v-2h8v2h8v2h8v-2h8v-2h8v2h8v2h6v4h-6v-2h-8v-2h-8v2h-8v2h-8v-2h-8v-2h-8v2H2Z" />
      {initial('ব', 16, 39, 16, true)}
    </>
  );
}

function PixelUnitedStates() {
  return (
    <>
      <path d="M16 2h4v10h2v4h2v4h2v6h2v22h2v6h4V38h4v-4h10v4h12v26H4V54h2v-6h2V26h2v-6h2v-4h2v-4h2Z" />
      <path fill={paper} d="M17 22h2v38h-2ZM11 29h2v31h-2ZM23 29h2v31h-2Z" />
      {initial('ম', 47, 51, 20, true)}
    </>
  );
}

export const regular = {
  US: [170, 234, UnitedStates],
  MX: [232, 194, Mexico],
  CA: [200, 236, Canada],
  CU: [190, 242, Cuba],
  BR: [232, 213, Brazil],
} satisfies Record<string, Regular>;

export const small = {
  US: (
    <>
      <path d="M62.5 1h3v11h1.5v5h2v4h2v5h2v20h2.5v4h2.5v4h4v6h-36v-6h4v-4h2.5v-4h2.5v-20h2v-5h2v-4h2v-5h1.5Z" />
      <path d="M64 20V57M59.5 29V57M68.5 29V57" fill="none" stroke={paper} strokeWidth="2" />
      <path d="M8 60V46h12v-6h10v10h12v10ZM86 60V44h1.5v-3.5H86v-8l6.5-4.5 6.5 4.5v8h-1.5V44H101v8h9v-5h10v13Z" />
      <path fill={paper} d="M12 50h3v4h-3ZM23 44h3v4h-3ZM23 52h3v4h-3ZM34 54h3v3h-3ZM90.5 40.5h4V44h-4ZM90 49h3v4h-3ZM104 55h3v3h-3ZM113 51h3v4h-3Z" />
      <path
        d="M81.7 6.6L89.6 2.4M83.7 12.5L95.5 10.4M83.8 18.8L93.7 20.2M46.3 6.6L38.4 2.4M44.3 12.5L32.5 10.4M44.2 18.8L34.3 20.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
    </>
  ),
  MX: (
    <>
      <Castillo k={190} ox={61} oy={51} inkFill="currentColor" cutFill={paper} fine={false} />
      <path d="M100 6h7v2h2v7h-2v2h-7v-2h-2V8h2Z" />
    </>
  ),
  CA: (
    <>
      <path d="M42.5 1h3v13h1.5v4h-1v8h4l3 3v2.4l-4 4h-2.5V44Q47 52 50 60H38Q41 52 41.5 44V35.4H39l-4-4V29l3-3h4v-8h-1v-4h1.5Z" />
      <path d="M39 30h10" fill="none" stroke={paper} strokeWidth="2" />
      <path d="M5 60v-4.5q2-9 13.5-9t13.5 9V60Z" />
      <path d="M18.5 48v8.5M11.5 50.5q-2 3-2.3 6M25.5 50.5q2 3 2.3 6" fill="none" stroke={paper} strokeWidth="2" />
      <path d="M56 60V35h10v25ZM69 60V22h12v38ZM84 60V30h4v-4h6v34ZM97 60V40h10v20ZM110 60V47h11v13Z" />
      <path
        fill={paper}
        d="M59.5 39h3v3h-3ZM59.5 46h3v3h-3ZM59.5 53h3v3h-3ZM72 26h2.5v30h-2.5ZM76.5 26h2.5v30h-2.5ZM87.5 34h3v3h-3ZM87.5 41h3v3h-3ZM87.5 48h3v3h-3ZM100.5 44h3v3h-3ZM100.5 51h3v3h-3ZM114 51h3v4h-3Z"
      />
    </>
  ),
  CU: (
    <>
      <path d="M60 60q1-7 7-10l58-1v11Z" />
      <path d="M70.5 50V38.5h22v5h31V50" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M77.5 38.5l1-20H76v-3.5h2.5v-5h-1q4.5-7 9 0h-1v5H88v3.5h-2.5l1 20Z" />
      <path fill={paper} d="M81 11.5h2v3.5h-2Z" />
      <path d="M3 50H54M12 50a16 16 0 0 1 32 0M73 12.5L54 8M91 12.5L110 8M6 57q3-3 6 0t6 0M30 57q3-3 6 0t6 0t6 0" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M23 50a5 5 0 0 1 10 0Z" />
      <path d="M28 41.5V34M22 44l-5.3-5.3M34 44l5.3-5.3" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  BR: (
    <>
      <path d="M28 47Q29 30 34 18Q39 4 49 4Q58 4 62 16Q66 28 70 38Q73 42 77 38Q80 28 86 26Q96 22 104 26Q108 28 108 36Q109 43 114 47Z" />
      <path d="M40 20Q36 30 36 41M49 12Q47 28 48 41M57 20Q60 30 62 41M88 32q-1 5 0 10M98 31q1 5 0 11" fill="none" stroke={paper} strokeWidth="2" />
      <path d="M100 25Q74 20 51 5" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="78" cy="19.5" r="3" />
      <circle cx="13" cy="26" r="7.5" />
      <path d="M5 55q5-5 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t9 0" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  US: [62, 66, PixelUnitedStates],
  MX: [70, 58, PixelMexico],
  CA: [58, 68, PixelCanada],
  CU: [60, 66, PixelCuba],
  BR: [66, 64, PixelBrazil],
} satisfies Record<string, Compact>;
