import { useId } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

// A pixel die as one path: each row lists the start and end of its runs.
const rows = (y: number, step: number, runs: number[][]) =>
  runs
    .map((run, i) =>
      run.reduce(
        (d, x, j) => (j % 2 ? d : d + `M${x} ${y + i * step}h${run[j + 1] - x}v${step}h${x - run[j + 1]}Z`),
        '',
      ),
    )
    .join('');

// The same on a mask: every cell whose centre passes the test is inked.
const pixels = (inside: (x: number, y: number) => boolean, w: number, h: number, cell = 2) => {
  let d = '';
  for (let y = 0; y < h; y += cell) {
    let start = -1;
    for (let x = 0; x <= w; x += cell) {
      const on = x < w && inside(x + cell / 2, y + cell / 2);
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        d += `M${start} ${y}h${x - start}v${cell}h${start - x}Z`;
        start = -1;
      }
    }
  }
  return d;
};

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${+(r * Math.sin(a)).toFixed(1)} ${+(-r * Math.cos(a)).toFixed(1)}`;
};
// A ring segment centred on twelve o'clock, and a closed edge of n outward scallops.
const wedge = (r1: number, r2: number, a: number) =>
  `M${polar(r1, -a)}L${polar(r2, -a)}A${r2} ${r2} 0 0 1 ${polar(r2, a)}L${polar(r1, a)}A${r1} ${r1} 0 0 0 ${polar(r1, -a)}Z`;
const scallops = (n: number, r: number, bulge: number) =>
  `M${polar(r, 0)}${Array.from({ length: n }, (_, i) => `A${bulge} ${bulge} 0 0 1 ${polar(r, ((i + 1) * 360) / n)}`).join('')}Z`;

// Paper around a part that sits in front of another.
const clear = (d: string, width = 8) => (
  <path d={d} fill="black" stroke="black" strokeWidth={width} strokeLinejoin="round" />
);

const pine = 'M-3 1v-12h-18l13-16h-9l13-18h-8L0-69l12 24H5l12 18H9l12 16H3V1Z';

function Finland() {
  return (
    <>
      <rect x="4.5" y="4.5" width="231" height="159" rx="9" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('SAUNA', 62, 33, 17, 'Wide')}
      {at(33, 112, 0.95, ink(pine))}
      {at(71, 112, 0.68, ink(pine))}
      {at(185, 112, 0.78, ink(pine))}
      {at(216, 112, 0.5, ink(pine))}
      {dot(203, 34, 11)}
      {dot(208, 30, 9.5, true)}
      {ink('M92 84L127 54l35 30h-7v28H99V84ZM139 50h9v20h-9Z')}
      {line('M143.5 43q-9-7 0-13t1-13', 4)}
      {dot(127, 72, 4, true)}
      {line('M101 93h52M101 102h52', 2.2, true)}
      {cut('M119 113V90h16v23Z')}
      {ink('M12 110h216v5H12Z')}
      {line('M16 123h46m9 0h28m9 0h64m9 0h42M34 131h20m9 0h66m9 0h28m9 0h30', 3.5)}
      {stampLabel('ফিনল্যান্ড', 120, 155, 21, 'Wide')}
    </>
  );
}

function PixelFinland() {
  return (
    <>
      <path d="M18 4h8v4h4v4h4v4h4v4h4v4h-4v30H6V24H2v-4h4v-4h4v-4h4V8h4ZM29 5h5v9h-5ZM2 57h61v4H2Z" />
      <path d={rows(6, 4, [[51, 55], [49, 57], [47, 59], [49, 57], [47, 59], [45, 61], [47, 59], [45, 61], [43, 63]]) + 'M51 42h4v16h-4Z'} />
      {initial('ফ', 22, 39, 18, true)}
    </>
  );
}

const hull = 'M38 80C44 114 72 130 99 130S154 114 160 80h-8C148 100 126 108 99 108S50 100 46 80Z';
const prow = 'M151 82V68q0-10 10-10h3l10 6-9 2 7 5-12 1v8Z';

function Norway() {
  const id = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <clipPath id={id}>
        <circle cx="100" cy="100" r="88" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {ink('M0 106V58L44 30l10 14 8-5 26 67ZM200 106V52l-48-24-12 16-7-4-23 66Z')}
        {line('M44 39l-9 21 8-4-7 22M152 37l8 19-7-3 9 23', 2.6, true)}
      </g>
      {clear(hull)}
      {clear(prow)}
      {clear('M75 44h48v56H75Z')}
      {line('M70 44h58', 13, true)}
      {line('M99 44V31', 12, true)}
      {line('M42 82V70q0-10-9-9', 15, true)}
      {ink(hull)}
      {ink(prow)}
      {line('M42 82V70q0-10-9-9', 7)}
      {ink('M75 44h48v56H75Z')}
      {line('M70 44h58', 5)}
      {line('M99 44V31M99 100v9', 4)}
      {line('M85.5 52v40M98.5 52v40M111.5 52v40', 6, true)}
      {[67, 83, 99, 115, 131].map((x, i) => (
        <g key={x}>
          {dot(x, [111, 116.5, 118.5, 116.5, 111][i], 5.2, true)}
          {dot(x, [111, 116.5, 118.5, 116.5, 111][i], 2)}
        </g>
      ))}
      {line('M18 117h20m126 0h18M26 127h26m98 0h24M32 139h28m8 0h62m8 0h30M44 148h40m8 0h20m8 0h36', 3.5)}
      {stampLabel('NORWAY', 100, 173, 20)}
    </>
  );
}

function PixelNorway() {
  return (
    <>
      <path d="M14 2h36v4h-4v26H34v8h-4v-8H18V6h-4ZM6 38h52v8h-4v4h-6v4H16v-4h-6v-4H6ZM2 22h8v18H6V26H2ZM54 18h9v6h-5v16h-4Z" />
      <path fill={paper} d="M10 40h4v4h-4ZM20 40h4v4h-4ZM30 40h4v4h-4ZM40 40h4v4h-4ZM50 40h4v4h-4Z" />
      <path d="M2 58h14v3H2ZM22 58h20v3H22ZM48 58h14v3H48Z" />
      {initial('ন', 32, 19, 18, true)}
    </>
  );
}

const merlion =
  'M78 46Q88 48 94 56L106 59Q112 62 111 68L104 74 92 77l12 7Q102 92 92 94L88 100q8 4 4 12q-6 2-10-3Q98 126 92 148Q86 164 68 168Q44 168 33 150Q25 136 27 120L13 107l14 3 8-13Q37 114 42 130Q48 142 56 140Q60 128 56 118L42 121 44 112 30 111 36 98 23 95 34 82 24 77 38 66 31 58 46 52q2-10 14-8q4-8 10-4q6 0 8 6Z';

function Singapore() {
  return (
    <>
      <rect x="3" y="3" width="154" height="229" rx="7" />
      <rect x="9" y="38" width="142" height="188" rx="3" fill="black" />
      <g fill="black">{stampLabel('MERLION', 80, 29, 22)}</g>
      <g transform="translate(0 7)">
        {ink(merlion)}
        {dot(91, 62, 2.8, true)}
        {line('M68 51Q50 52 38 66M72 63Q50 66 34 82M75 76Q52 80 36 98M79 90Q58 94 44 112', 2.6, true)}
        {line('M63 122q5 6 10 0m2 0q5 6 10 0M63 136q5 6 10 0m2 0q5 6 10 0M56 150q5 6 10 0m2 0q5 6 10 0', 2.6, true)}
        {ink('M108 78Q144 76 146 154h-12Q134 92 108 84Z')}
        {line('M137 112Q140 132 140 154', 2.6, true)}
        {dot(133, 52, 8)}
      </g>
      {line('M16 186q8-7 16 0' + 't16 0'.repeat(7), 4)}
      {line('M32 196q8 5 16 0' + 't16 0'.repeat(5), 4)}
      {stampLabel('SINGAPORE', 80, 220, 22, 'Condensed')}
    </>
  );
}

function PixelSingapore() {
  return (
    <>
      <path
        d={rows(2, 2, [
          [16, 26],
          [12, 30],
          [8, 32],
          [6, 34],
          [6, 40],
          [4, 40],
          [4, 38],
          [4, 30],
          [4, 38],
          [6, 36],
          [6, 32],
          [8, 30],
          [10, 30],
          [14, 30],
          [14, 32],
          [2, 6, 14, 34],
          [2, 10, 14, 34],
          [2, 10, 14, 34],
          [4, 8, 14, 34],
          [4, 8, 14, 32],
          [4, 8, 14, 32],
          [4, 10, 12, 30],
          [4, 30],
          [6, 28],
          [8, 24],
        ])}
      />
      <path fill={paper} d="M28 8h3v3h-3Z" />
      <path d="M44 14h6v4h4v6h2v10h-4V24h-2v-6h-6ZM2 56h14v3H2ZM20 56h18v3H20ZM42 56h14v3H42Z" />
      {initial('স', 48, 45, 14)}
    </>
  );
}

const shield = 'M8 8h164v92q0 74-82 108Q8 174 8 100Z';
const chamois =
  'M62 92Q62 86 70 86L98 86Q106 84 110 72L112 64 118 63 129 73 127 78 118 79Q116 90 114 98L113 104 118 123h-5L108 109 106 126h-5L99 106 80 105 82 116 84 128h-5L76 117 74 108 70 128h-5L64 112Q60 104 62 92Z';
const ear = 'M114 68l-11-7 5 9Z';

function Slovakia() {
  const id = useId();
  return (
    <>
      <path d={shield} fill="none" stroke="white" strokeWidth="5" strokeLinejoin="round" />
      {stampLabel('SLOVAKIA', 90, 34, 20)}
      <clipPath id={id}>
        <path d={shield} transform="translate(90 100) scale(.9) translate(-90 -100)" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {ink('M8 200V172L40 152l16-27H97l3-4h22l8 25 12-8 12 14 20-6v52Z')}
        {line('M66 131l-8 13M84 131l2 12M107 127l-4 16M119 127l4 12M82 174l-5 10M100 174l5 10', 2.6, true)}
        <g fill="black">{stampLabel('TATRY', 90, 165, 22)}</g>
      </g>
      {ink(chamois)}
      {ink(ear)}
      {line('M115 64V51q0-5-6-4', 3.2)}
      {dot(40, 76, 11)}
    </>
  );
}

function PixelSlovakia() {
  return (
    <>
      <path
        d={rows(2, 2, [
          [38, 44],
          [42, 45],
          [42, 45],
          [40, 50],
          [40, 52],
          [40, 52],
          [38, 46],
          [36, 46],
          [14, 46],
          [12, 46],
          [12, 46],
          [14, 46],
          [14, 18, 22, 26, 34, 38, 42, 46],
          [14, 18, 22, 26, 34, 38, 42, 46],
          [14, 18, 22, 26, 34, 38, 42, 46],
          [14, 18, 22, 26, 34, 38, 42, 46],
          [14, 18, 22, 26, 34, 38, 42, 46],
          [14, 18, 22, 26, 30, 50],
          [10, 52],
          [8, 54],
          [6, 56],
        ]) + 'M4 44h54v20H4Z'}
      />
      {initial('স', 31, 53, 16, true)}
    </>
  );
}

const heart = 'M0 2C-13-4-10-17-4-17C-1-17 0-14 0-12C0-14 1-17 4-17C10-17 13-4 0 2Z';
const trefoil = repeat(3, (i) => at(0, 0, 1, ink(heart), i * 120));

function Ireland() {
  return (
    <>
      <ellipse cx="88" cy="113" rx="83.5" ry="108.5" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('EIRE', 88, 40, 19, 'Wide')}
      {ink('M112 50l14 4-16 106-12-4Z')}
      {line('M102 156Q46 130 60 66C76 42 94 86 118 54', 9)}
      {dot(58, 63, 8)}
      {dot(58, 63, 3, true)}
      {line('M68 61L103 136M74 59L104.5 124M80 60.5L106 115M86 63L107 107M92 65L108.5 99M98 66L110 91M104 64L112 81', 2.4)}
      {[32, 146].map((x) => (
        <g key={x} transform={`translate(${x} 118) scale(${x > 88 ? -1 : 1} 1)`}>
          {trefoil}
          {dot(0, 0, 3.5)}
          {line('M0 0Q4 12-3 22', 3.2)}
        </g>
      ))}
      {stampLabel('আয়ারল্যান্ড', 88, 190, 17)}
    </>
  );
}

function PixelIreland() {
  return (
    <>
      <path
        d={
          'M44 2h6v12h-2v12h-2v12h-2v6h-6v-6h2V26h2V14h2ZM12 4h12v2h12V4h10v4H36v2H24V8H12ZM8 2h8v8H8ZM20 8h3v10h-3ZM26 9h3v16h-3ZM32 9h3v24h-3Z' +
          rows(8, 4, [[12, 17], [15, 20], [18, 23], [21, 26], [24, 29], [27, 32], [30, 35], [33, 38], [36, 42]])
        }
      />
      {initial('আ', 30, 54, 22)}
    </>
  );
}

const kiwi =
  'M16 68C14 40 44 24 70 28C90 30 100 36 112 40Q124 42 126 56L144 98l-4 2L119 65Q112 76 104 86C96 104 60 108 40 100C24 94 17 82 16 68Z';
const leaf = 'M0 2Q5-8 0-24Q-5-8 0 2Z';

// Leaflets in pairs along a quadratic stem, shrinking towards the tip.
function frond([x0, y0, cx, cy, x1, y1]: number[], pairs: number, from: number, to: number) {
  return repeat(pairs + 1, (i) => {
    const t = Math.min(1, 0.08 + (i * 0.92) / pairs);
    const u = 1 - t;
    const x = Math.round(10 * (u * u * x0 + 2 * u * t * cx + t * t * x1)) / 10;
    const y = Math.round(10 * (u * u * y0 + 2 * u * t * cy + t * t * y1)) / 10;
    const heading = Math.round((Math.atan2(u * (cx - x0) + t * (x1 - cx), -u * (cy - y0) - t * (y1 - cy)) * 180) / Math.PI);
    const s = Math.round(100 * (from + ((to - from) * i) / pairs)) / 100;
    if (i === pairs) return at(x, y, s, ink(leaf), heading);
    return (
      <>
        {at(x, y, s, ink(leaf), heading - 58)}
        {at(x, y, s, ink(leaf), heading + 58)}
      </>
    );
  });
}

function NewZealand() {
  return (
    <>
      {ink(kiwi)}
      {dot(116, 49, 2.6, true)}
      {line('M40 50l-8 12M56 44l-8 14M72 44l-6 14M88 50l-5 12M50 72l-7 12M66 70l-6 13M82 74l-5 11', 2.6, true)}
      {line('M58 100L54 122M84 100L88 120', 5)}
      {line('M54 122l12 4M54 122l-9 3M54 122l4 7M88 120l12 3M88 120l-8 4M88 120l5 7', 3.2)}
      {line('M172 128Q176 60 224 18', 3.2)}
      {frond([172, 126, 176, 60, 224, 18], 9, 1.15, 0.55)}
      {stampLabel('NEW ZEALAND', 120, 156, 22)}
    </>
  );
}

function PixelNewZealand() {
  return (
    <>
      <path
        d={rows(6, 2, [
          [16, 34],
          [12, 40],
          [8, 44],
          [6, 52],
          [6, 54],
          [4, 56],
          [4, 58],
          [4, 58],
          [4, 50, 56, 60],
          [6, 48, 56, 60],
          [6, 46, 58, 62],
          [6, 46, 58, 62],
          [8, 44, 60, 64],
          [8, 44, 60, 64],
          [10, 42, 62, 66],
          [12, 40, 62, 66],
          [16, 36],
          [18, 22, 32, 36],
          [18, 22, 32, 36],
          [18, 22, 32, 36],
          [18, 22, 32, 36],
        ]) + 'M16 48h10v3H16ZM30 48h10v3H30ZM4 54h62v3H4Z'}
      />
      <path fill={paper} d="M48 15h3v3h-3Z" />
      {initial('ন', 26, 24, 18, true)}
    </>
  );
}

// A six-petalled bloom at the origin. `carve` is the colour that cuts the petal edges.
const bloom = (carve: string, width: number, heart = true) => (
  <>
    <circle r="28" />
    {repeat(6, (i) => (
      <circle cy="-23" r="19" transform={`rotate(${i * 60})`} />
    ))}
    <g fill="none" stroke={carve} strokeWidth={width} strokeLinecap="round">
      {repeat(6, (i) => (
        <path transform={`rotate(${i * 60})`} d="M17.5-30.3A19 19 0 0 1 16.5-13.5" />
      ))}
      {heart && repeat(3, (i) => <path transform={`rotate(${i * 120})`} d="M-12.6-6A14 14 0 0 1 9.6-10.2" />)}
      {heart && <path d="M4.5 2.2A5 5 0 1 0-.9 4.9" />}
    </g>
  </>
);
const roseLeaf = 'M0 0Q-12-14 0-36Q12-14 0 0Z';

function Bulgaria() {
  return (
    <>
      <path d="M46 6h108l40 40v108l-40 40H46L6 154V46Z" fill="none" stroke="white" strokeWidth="5" />
      <path
        d="M48.9 13h102.2l35.9 35.9v102.2l-35.9 35.9H48.9L13 151.1V48.9Z"
        fill="none"
        stroke="white"
        strokeWidth="2.4"
      />
      {line('M100 108v34', 4)}
      {[-68, 68].map((angle) => (
        <g key={angle}>
          {at(
            100,
            131,
            1,
            <>
              {ink(roseLeaf)}
              {line('M0-8V-27', 2.4, true)}
            </>,
            angle,
          )}
        </g>
      ))}
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(100 0) scale(${side} 1)`}>
          {line('M0 140Q-42 142-56 114', 3.2)}
          {at(-57, 108, 1, ink('M0 9Q-10 0 0-15Q10 0 0 9Z'), -22)}
        </g>
      ))}
      {at(100, 72, 1, bloom('black', 2.6))}
      {stampLabel('বুলগেরিয়া', 100, 165, 20)}
      {stampLabel('ROSE VALLEY', 100, 182, 13, 'Condensed')}
    </>
  );
}

function PixelBulgaria() {
  return (
    <>
      <path d="M8 2h22v2h2v2h2v2h2v22h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V8h2V6h2V4h2ZM17 36h4v24h-4ZM19 46h6v-2h6v2h2v4h-2v2h-6v-2h-6ZM5 52h2v-2h6v2h6v4h-6v2H7v-2H5Z" />
      <path fill={paper} d="M9 9h20v13h-3V12H12v14h11v3H9ZM16 16h6v6h-3v-3h-3Z" />
      {initial('ব', 52, 38, 22)}
    </>
  );
}

const wing = 'M-5 0Q-25-20-50-24L-58-18-49-15-56-8-46-7-51 1-41 0-44 8-34 4Q-18 6-6 14Z';
// A fish eagle seen from below, the head set off by a collar in `carve`.
const eagle = (carve: string, width: number) => (
  <>
    <path d={wing} />
    <path d={wing} transform="scale(-1 1)" />
    <ellipse cy="4" rx="8" ry="14" />
    <path d="M-6 12-11 30H11L6 12ZM-4-18l-10 3 8 5Z" />
    <circle cy="-13" r="6.5" />
    <path d="M-9-5Q0 0 9-5" fill="none" stroke={carve} strokeWidth={width} />
  </>
);

function Zambia() {
  return (
    <>
      <path d="M7.5 228.5V85a77.5 77.5 0 0 1 155 0V228.5Z" fill="none" stroke="white" strokeWidth="5" />
      {at(85, 58, 0.95, eagle('black', 3.4))}
      {line('M24 96h30m10 0h44m10 0h28', 3)}
      {ink('M17 104h136v80H17Z')}
      {line('M29 100v52M41 100v70M56 100v44M69 100v66M84 100v54M99 100v74M113 100v46M127 100v64M141 100v56', 4, true)}
      {repeat(7, (i) => dot(27 + i * 19.3, 186, 11, true))}
      {stampLabel('ZAMBIA', 85, 206, 24)}
      {stampLabel('VICTORIA FALLS', 85, 222, 13, 'Condensed')}
    </>
  );
}

function PixelZambia() {
  return (
    <>
      <path
        d={
          rows(2, 2, [
            [4, 8, 58, 62],
            [4, 12, 54, 62],
            [6, 18, 30, 36, 48, 60],
            [6, 24, 30, 36, 42, 60],
            [8, 58],
            [10, 56],
            [14, 52],
            [16, 24, 28, 38, 42, 50],
            [28, 38],
            [28, 38],
            [26, 40],
            [24, 42],
          ]) + 'M2 30h62v30H2Z'
        }
      />
      <path fill={paper} d="M33 30h3v20h-3ZM41 30h3v26h-3ZM49 30h3v16h-3ZM57 30h3v22h-3Z" />
      {initial('জ', 17, 45, 18, true)}
    </>
  );
}

// One layer of a cedar: a flat bough with a domed top, its tips at (x ± w, y).
const bough = (x: number, y: number, w: number, h: number) =>
  `M${x - w} ${y}Q${x - w} ${y - 0.6 * h} ${x - 0.55 * w} ${y - 0.75 * h}Q${x - 0.3 * w} ${y - 1.15 * h} ${x} ${y - h}Q${x + 0.3 * w} ${y - 1.15 * h} ${x + 0.55 * w} ${y - 0.75 * h}Q${x + w} ${y - 0.6 * h} ${x + w} ${y}Q${x} ${y - 0.4 * h} ${x - w} ${y}Z`;

function Lebanon() {
  return (
    <>
      {ink('M103 12h4l5 140q1 6 11 8H87q10-2 11-8Z')}
      {ink(bough(105, 24, 16, 14) + bough(105, 48, 36, 18) + bough(105, 74, 58, 20) + bough(105, 102, 80, 22) + bough(105, 132, 98, 24))}
      {line(
        'M82 41h10M116 41h10M64 67h14M84 63h10M116 63h12M134 67h12M46 95h16M72 91h14M118 91h14M142 95h16M28 124h18M58 120h16M84 123h10M118 123h12M144 120h16M166 124h14',
        2.4,
        true,
      )}
      {line('M48 160h114', 4.5)}
      {stampLabel('লেবানন', 105, 189, 24, 'Wide')}
      {stampLabel('LEBANON', 105, 207, 14, 'Wide')}
      {line('M22 202h26m114 0h26', 3)}
    </>
  );
}

function PixelLebanon() {
  return (
    <>
      <path d="M24 2h14v4H24ZM20 10h22v2h4v4H16v-4h4ZM12 20h38v2h4v4H8v-4h4ZM6 30h50v2h4v4H2v-4h4ZM29 4h4v38h-4ZM2 40h58v24H2Z" />
      {initial('ল', 31, 52, 18, true)}
    </>
  );
}

function Paraguay() {
  const id = useId();
  return (
    <g transform="translate(100 100)">
      {ink(scallops(24, 89, 12.5))}
      {dot(0, 0, 83, true)}
      {repeat(24, (i) => at(0, 0, 1, dot(0, -90.5, 2.2, true), 7.5 + i * 15))}
      <circle r="63.5" fill="none" stroke="white" strokeWidth="3" />
      {repeat(16, (i) => (
        <>
          {at(0, 0, 1, line('M0-11V-62', 2.4), i * 22.5)}
          {at(
            0,
            0,
            1,
            i % 2 ? (
              ink(wedge(42, 56, 11.25))
            ) : (
              <>
                {ink(wedge(20, 34, 11.25))}
                {dot(0, -49, 3.4)}
              </>
            ),
            i * 22.5 + 11.25,
          )}
        </>
      ))}
      {dot(0, 0, 12)}
      {dot(0, 0, 5, true)}
      {dot(-74, 0, 3.6)}
      {dot(74, 0, 3.6)}
      <path id={id + 'a'} d="M-68.5 0A68.5 68.5 0 0 1 68.5 0" fill="none" />
      <path id={id + 'b'} d="M-79.5 0A79.5 79.5 0 0 0 79.5 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: "'Padma Stamp Wide'", fontSize: 16 }}>
        <textPath href={'#' + id + 'a'} startOffset="50%">
          PARAGUAY
        </textPath>
      </text>
      <text textAnchor="middle" style={{ fontFamily: "'Padma Stamp Wide'", fontSize: 16 }}>
        <textPath href={'#' + id + 'b'} startOffset="50%">
          NANDUTI
        </textPath>
      </text>
    </g>
  );
}

const lobes = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => polar(21, deg).split(' ').map(Number));

function PixelParaguay() {
  return (
    <>
      <path
        d={pixels(
          (x, y) =>
            Math.hypot(x - 31, y - 31) < 21 || lobes.some(([a, b]) => Math.hypot(x - 31 - a, y - 31 - b) < 8.6),
          62,
          62,
        )}
      />
      <path
        fill={paper}
        d={pixels(
          (x, y) => {
            const dx = Math.abs(x - 31);
            const dy = Math.abs(y - 31);
            const r = Math.hypot(dx, dy);
            if (lobes.some(([a, b]) => Math.max(Math.abs(x - 31 - a), Math.abs(y - 31 - b)) < 2)) return true;
            return r > 14 && r < 20 && dx > 2 && dy > 2 && Math.abs(dx - dy) > 3;
          },
          62,
          62,
        )}
      />
      {initial('প', 31, 31, 14, true)}
    </>
  );
}

export const regular = {
  FI: [240, 168, Finland],
  NO: [200, 200, Norway],
  SG: [160, 235, Singapore],
  SK: [180, 216, Slovakia],
  IE: [176, 226, Ireland],
  NZ: [240, 162, NewZealand],
  BG: [200, 200, Bulgaria],
  ZM: [170, 235, Zambia],
  LB: [210, 213, Lebanon],
  PY: [200, 200, Paraguay],
} satisfies Record<string, Regular>;

export const small = {
  FI: (
    <>
      <path d="M38 34 64 10 90 34H85V56H43V34ZM74 12h7v14h-7ZM4 55h120v4H4Z" />
      <path fill={paper} d="M58 55V40h12v15Z" />
      {[18, 110].map((x) => (
        <path key={x} transform={`translate(${x} 56) scale(.7)`} d={pine} />
      ))}
    </>
  ),
  NO: (
    <>
      <path d="M22 30C28 50 46 57 64 57S100 50 106 30h-7C96 41 82 45 64 45S32 41 29 30Z" />
      <path d="M99 32V22q0-8 8-8l10 5-8 2 6 4-9 1v6ZM40 3h48v5h-4v30H66v8h-4v-8H44V8h-4Z" />
      <path d="M25.5 32V24q0-8-8-7" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path fill={paper} d="M51 12h5v22h-5ZM61.5 12h5v22h-5ZM72 12h5v22h-5Z" />
      {[46, 58, 70, 82].map((x, i) => (
        <circle key={x} cx={x} cy={i % 3 ? 51 : 49.5} r="3" fill={paper} />
      ))}
      <path d="M3 55h14v4H3ZM111 55h14v4h-14Z" />
    </>
  ),
  SG: {
    art: (
      <>
        <g transform="translate(26 -16) scale(.45)">
          <path d={merlion} />
          <circle cx="91" cy="62" r="4" fill={paper} />
        </g>
        <path d="M80 19Q99 17 101 47h-7Q94 25 80 23Z" />
        <path
          d="M4 55q5-5 10 0t10 0M88 55q5-5 10 0t10 0t10 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </>
    ),
    bar: true,
  },
  SK: (
    <>
      <g transform="translate(13 -26) scale(.6)">
        <path d={chamois} />
        <path d={ear} />
      </g>
      <path d="M82 13V6q0-3-4-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 60 34 46l8 4 5-4H93l8 8 8-4 11 10Z" />
      <path d="M57 52l-5 8M77 52l3 8M97 56l4 4" fill="none" stroke={paper} strokeWidth="3" />
      <circle cx="22" cy="20" r="9" />
    </>
  ),
  IE: {
    art: (
      <>
        <path d="M74 3l8 2-9 53-7-2Z" />
        <path
          d="M69 56Q36 42 44 12C52 0 62 22 76 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M51 8.5 69.5 42M58 10.5l12.5 23.5M65 12l7 13" fill="none" stroke="currentColor" strokeWidth="3" />
        {[20, 108].map((x) => (
          <g key={x} transform={`translate(${x} 26) scale(${x > 64 ? -0.85 : 0.85} .85)`}>
            {trefoil}
            <circle r="3.5" />
            <path d="M0 0Q4 12-3 22" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
          </g>
        ))}
      </>
    ),
    bar: true,
  },
  NZ: (
    <>
      <g transform="translate(-3 -9) scale(.5)">
        <path d={kiwi} />
        <circle cx="116" cy="49" r="4.5" fill={paper} />
      </g>
      <path
        d="M28 41l-2 14m0 0 8 3m-8-3-6 2M42 41l2 13m0 0 8 2m-8-2-6 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M90 59Q92 26 118 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {frond([90, 58, 92, 26, 118, 6], 5, 0.75, 0.6)}
    </>
  ),
  BG: (
    <>
      <path d="M62 48h4v11h-4Z" />
      {[-78, 78].map((angle) => (
        <path key={angle} d={roseLeaf} transform={`translate(64 57) rotate(${angle}) scale(.9)`} />
      ))}
      <g transform="translate(64 27) scale(.6)">
        {bloom(paper, 5.5, false)}
        <circle r="6.5" fill={paper} />
      </g>
    </>
  ),
  ZM: (
    <>
      <g transform="translate(64 17) scale(.6)">{eagle(paper, 5.5)}</g>
      <path d="M14 40h100v19H14Z" />
      <path fill={paper} d="M26 39h4v13h-4ZM42 39h4v17h-4ZM60 39h4v11h-4ZM78 39h4v16h-4ZM96 39h4v12h-4Z" />
    </>
  ),
  LB: (
    <>
      <path d="M62 5h4l3 51h19v4H40v-4h19Z" />
      <path d={bough(64, 11, 9, 9) + bough(64, 25, 24, 10) + bough(64, 39, 42, 10) + bough(64, 53, 60, 10)} />
    </>
  ),
  PY: {
    art: (
      <>
        <g transform="translate(64 30)">
          <path d={scallops(12, 25, 7.5)} />
          <circle r="20" fill={paper} />
          {repeat(4, (i) => (
            <path d={wedge(9, 16, 22.5)} transform={`rotate(${22.5 + i * 90})`} />
          ))}
          {repeat(4, (i) => (
            <path d="M0-21V21" stroke="currentColor" strokeWidth="3" transform={`rotate(${i * 45})`} />
          ))}
          <circle r="5.5" />
        </g>
        {[17, 111].map((x) => (
          <g key={x} transform={`translate(${x} 30)`}>
            <path d={scallops(8, 10, 4.5)} />
            <circle r="6.5" fill={paper} />
            <circle r="3" />
          </g>
        ))}
      </>
    ),
    bar: true,
  },
} satisfies Record<string, Small>;

export const compact = {
  FI: [65, 63, PixelFinland],
  NO: [64, 62, PixelNorway],
  SG: [58, 61, PixelSingapore],
  SK: [62, 66, PixelSlovakia],
  IE: [60, 63, PixelIreland],
  NZ: [70, 59, PixelNewZealand],
  BG: [66, 62, PixelBulgaria],
  ZM: [66, 62, PixelZambia],
  LB: [62, 66, PixelLebanon],
  PY: [62, 62, PixelParaguay],
} satisfies Record<string, Compact>;
