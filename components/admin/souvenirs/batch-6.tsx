import { useId } from 'react';
import {
  at,
  type Compact,
  cut,
  dot,
  initial,
  ink,
  line,
  paper,
  type Regular,
  repeat,
  sans,
  type Small,
  stampLabel,
  windows,
  word,
} from './kit';

// A stepped disc for the pixel dies: rows `s` tall, every edge on the grid.
const disc = (cx: number, cy: number, r: number, s = 2) =>
  Array.from({ length: (2 * r) / s }, (_, i) => {
    const y = -r + i * s;
    const half = Math.round(Math.sqrt(r * r - (y + s / 2) ** 2) / s) * s;
    return `M${cx - half} ${cy + y}h${2 * half}v${s}h${-2 * half}Z`;
  }).join('');

// A pixel slope: blocks 6 × 4 that climb 2 for every 4 across.
const stair = (x: number, y: number, sx: number, sy: number, n: number) =>
  repeat(n, (k) => <rect x={x + sx * (4 * k + 2) - 3} y={y + sy * (2 * k + 1) - 2} width="6" height="4" />);

function Flower() {
  return (
    <>
      {repeat(6, (i) => at(0, 0, 1, <ellipse cy="-9" rx="3.8" ry="9" />, 60 * i))}
      {dot(0, 0, 2.6, true)}
    </>
  );
}

function Syria() {
  const clip = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <clipPath id={clip}>
        <circle cx="100" cy="100" r="88" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {ink('M112 56h80v9h-6v77h-70V65h-4Z')}
        {cut('M150 144V99q0-12 10-12t10 12v45Z')}
        {dot(84, 88, 57, true)}
        {line('M28 150.5q6-5 12 0' + 't12 0'.repeat(11), 4.4)}
      </g>
      {stampLabel('সিরিয়া', 100, 178, 21)}
      {at(
        84,
        88,
        1,
        <>
          <circle r="43" fill="none" stroke="white" strokeWidth="6" />
          <circle r="25" fill="none" stroke="white" strokeWidth="3.2" />
          {repeat(8, (i) => at(0, 0, 1, line('M0-8V-43', 3.4), i * 45 + 22.5))}
          {repeat(16, (i) => at(0, 0, 1, ink('M-3.5-44h7v-9h-7Z'), i * 22.5))}
          {dot(0, 0, 9)}
          {dot(0, 0, 3, true)}
        </>,
      )}
      {stampLabel('HAMA', 146, 48, 15, 'Condensed')}
    </>
  );
}

function PixelNoria() {
  return (
    <>
      <path d={disc(30, 29, 24)} />
      <path d={disc(30, 29, 18)} fill={paper} />
      <path d="M28 1h4v6h-4ZM1 27h6v4H1ZM53 27h6v4h-6ZM9 8h4v2h2v4h-4v-2H9ZM51 8h-4v2h-2v4h4v-2h2ZM9 50h4v-2h2v-4h-4v2H9ZM51 50h-4v-2h-2v-4h4v2h2Z" />
      {initial('স', 30, 29, 16)}
      <path d="M2 60h8v-2h8v2h8v-2h8v2h8v-2h8v2h8v4H2Z" />
    </>
  );
}

function Belgium() {
  const ball = (x: number, y: number) =>
    at(
      x,
      y,
      1,
      <>
        {dot(0, 0, 15)}
        {line('M-8.5-3A9 9 0 0 1 1.5-8.9', 2.6, true)}
      </>,
    );
  return (
    <>
      <rect x="6" y="6" width="188" height="188" fill="none" stroke="white" strokeWidth="5" />
      {ink('M6 148h188v6H6Z')}
      {stampLabel('বেলজিয়াম', 100, 184, 25)}
      {line('M100 30V130M100 30L46 55V105L100 130 154 105V55ZM46 55L154 105M154 55L46 105', 5)}
      {line('M46 105L33 150M154 105L167 150', 4)}
      {ink('M92 138h16v12H92Z')}
      {ball(100, 30)}
      {ball(100, 80)}
      {ball(100, 130)}
      {ball(46, 55)}
      {ball(154, 55)}
      {ball(46, 105)}
      {ball(154, 105)}
      {stampLabel('19', 36, 32, 18, 'Wide')}
      {stampLabel('58', 164, 32, 18, 'Wide')}
    </>
  );
}

function PixelAtomium() {
  const node = 'M-3-6h6v2h2v2h2v4h-2v2h-2v2h-6v-2h-2v-2h-2v-4h2v-2h2Z';
  return (
    <>
      <path d="M29 8h4v48h-4ZM5 20h4v24H5ZM53 20h4v24h-4ZM21 22h20v20H21Z" />
      {stair(31, 8, -1, 1, 6)}
      {stair(31, 8, 1, 1, 6)}
      {stair(31, 56, -1, -1, 6)}
      {stair(31, 56, 1, -1, 6)}
      {[
        [31, 8],
        [31, 56],
        [7, 20],
        [55, 20],
        [7, 44],
        [55, 44],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d={node} transform={`translate(${x} ${y})`} />
      ))}
      {initial('ব', 31, 32, 14, true)}
    </>
  );
}

const horse =
  'M24 54Q18 64 26 70L44 66Q56 78 50 100V150H80L84 112Q104 104 126 112L132 150H164L166 100Q176 68 158 54Q130 42 104 48Q96 22 72 14L65 2 57 15Q40 26 24 54Z';

function Sweden() {
  return (
    <>
      {at(
        8,
        6,
        0.95,
        <>
          {ink(horse)}
          {dot(43, 39, 3.2, true)}
          {line('M69 23Q89 30 96 52M92 60Q72 74 58 104M112 56Q110 86 132 88Q154 86 154 58', 3, true)}
          {line('M54 138h22M136 138h24', 3, true)}
          {repeat(3, (i) => at(132, 86, 1, <ellipse cy="-14" rx="3.4" ry="9" fill="black" />, (i - 1) * 40))}
          {at(150, 20, 0.9, <Flower />)}
          {dot(176, 30, 3)}
          {dot(124, 26, 3)}
          {at(22, 116, 0.75, <Flower />)}
          {dot(27, 140, 3)}
        </>,
      )}
      {stampLabel('সুইডেন', 100, 178, 25, 'Wide')}
      {stampLabel('DALARNA', 100, 198, 15, 'Wide')}
    </>
  );
}

function PixelHorse() {
  return (
    <>
      <path d="M4 14h2v-2h2v-2h4V8h4V6h4V2h4v4h2v4h2v4h2v4h2v2h22v2h2v2h2v32H48V42H30v14H20V28h-2v-4h-4v-2h-2v-2H4Z" />
      <path d="M12 12h3v3h-3Z" fill={paper} />
      {initial('স', 42, 31, 16, true)}
    </>
  );
}

function Czechia() {
  return (
    <>
      {line('M12 229V88Q12 42 80 8Q148 42 148 88V229Z', 5)}
      {stampLabel('PRAHA', 80, 42, 13, 'Condensed')}
      {at(
        80,
        100,
        1,
        <>
          {dot(0, 0, 52)}
          {repeat(24, (i) => at(0, 0, 1, dot(0, -46, 2.2, true), i * 15))}
          <circle r="39" fill="none" stroke="black" strokeWidth="3.2" />
          <circle cx="6" cy="-6" r="19" fill="none" stroke="black" strokeWidth="3.2" />
          {line('M0 0L-20 20M0 0L8-8', 3.2, true)}
          {dot(-20, 20, 4.8, true)}
          {dot(0, 0, 4, true)}
        </>,
      )}
      {at(
        80,
        178,
        1,
        <>
          {dot(0, 0, 22)}
          <circle r="13" fill="none" stroke="black" strokeWidth="3.2" />
          {repeat(12, (i) => at(0, 0, 1, line('M0-14V-23', 3.2, true), i * 30))}
          {dot(0, 0, 3.6, true)}
        </>,
      )}
      {repeat(8, (i) => at(33, 178, 1, ink('M-3.4 0L0-13 3.4 0Z'), i * 45))}
      {dot(33, 178, 7)}
      {dot(126, 178, 10.5)}
      {dot(130.5, 175.5, 8.6, true)}
      {stampLabel('CZECHIA', 80, 221, 20)}
    </>
  );
}

function PixelOrloj() {
  return (
    <>
      <path d={'M24 2h4' + 'v2h2'.repeat(9) + 'v48H6V20' + 'h2v-2'.repeat(9) + 'Z'} />
      <path d={disc(26, 32, 12)} fill={paper} />
      <path d="M24 25h4v5h5v4h-9Z" />
      {initial('চ', 26, 57, 16, true)}
    </>
  );
}

function Portugal() {
  return (
    <>
      {line('M6 6H168a8 8 0 0 0 16 0H234V144H184a8 8 0 0 0-16 0H6Z', 5)}
      {ink('M184 6h50v138h-50Z')}
      <g fill="black">
        {word('28', 209, 50, 36, 36)}
        <g transform="rotate(-90 209 99)">{stampLabel('LISBOA', 209, 106.5, 22, 'Condensed')}</g>
      </g>
      {line('M14 19H166M14 116H170', 3)}
      {at(
        -6,
        -12,
        1.1,
        <>
          {line('M72 46L54 28.2', 2.8)}
          {ink('M34 44h116q8 0 8 8v2h-4v34h6v8h-26v7H50v-7H24v-8h6V54h-4v-2q0-8 8-8Z')}
          {windows(37, 58, 6, 1, 19.6, 12, 13, 16)}
          {line('M37 81h110', 2.4, true)}
          {dot(66, 103, 8)}
          {dot(118, 103, 8)}
          {dot(66, 103, 2.6, true)}
          {dot(118, 103, 2.6, true)}
        </>,
      )}
      {stampLabel('PORTUGAL', 96, 138, 19)}
    </>
  );
}

function PixelTram() {
  return (
    <>
      <path d="M2 2h62v3H2ZM6 12h54v4h2v34H4V16h2ZM2 59h62v3H2ZM12 50h8v4h-2v2h-4v-2h-2ZM46 50h8v4h-2v2h-4v-2h-2Z" />
      {repeat(4, (k) => (
        <rect x={16 + 2 * k} y={4 + 2 * k} width="4" height="4" />
      ))}
      {repeat(5, (k) => (
        <rect x={8 + 11 * k} y="19" width="7" height="8" fill={paper} />
      ))}
      {initial('প', 33, 39, 14, true)}
    </>
  );
}

function Greece() {
  const sprig = (
    <>
      {line('M104 190Q136 184 142 140', 3)}
      {(
        [
          [118.4, 184.6, 104],
          [118.4, 184.6, 14],
          [129.5, 174.5, 82],
          [129.5, 174.5, -8],
          [137.4, 159.6, 65],
          [137.4, 159.6, -25],
          [142, 141, 8],
        ] as const
      ).map(([x, y, a]) => (
        <g key={`${x}${a}`}>{at(x, y, 1, <ellipse cy="-7" rx="3.4" ry="7.5" />, a)}</g>
      ))}
    </>
  );
  return (
    <>
      {at(
        10,
        0,
        1,
        <>
          {line('M63 20C36 12 30 40 44 62M87 20C114 12 120 40 106 62', 6)}
          {ink(
            'M54 6h42v8h-7Q88 34 88 46Q128 60 128 100Q128 142 88 180v5h10v8H52v-8h10v-5Q22 142 22 100Q22 60 62 46Q62 34 61 14h-7Z',
          )}
          {cut('M10 88h130v26H10Z')}
          <path
            d={
              'M23 108.8H127' +
              Array.from({ length: 5 }, (_, k) => `M${24.4 + 20.8 * k} 108.8V93.2h15.6v10.4h-10.4v-5.2h5.2`).join('')
            }
            fill="none"
            stroke="white"
            strokeWidth="2.8"
          />
          {repeat(7, (i) => line(`M${51 + i * 8} 58v11`, 3, true))}
          {line('M33 80h84M33 123h84', 2.6, true)}
          {cut('M60 174L63.5 148 67 174ZM71.5 174L75 144 78.5 174ZM83 174L86.5 148 90 174Z')}
          {sprig}
          <g transform="translate(150 0) scale(-1 1)">{sprig}</g>
        </>,
      )}
      {stampLabel('GREECE', 85, 216, 24)}
      {stampLabel('HELLAS', 85, 232, 13, 'Wide')}
    </>
  );
}

function PixelAmphora() {
  return (
    <>
      <path
        d={
          'M17 2H37V6H45V20h2v2h2v2h2V46' +
          'h-2v2'.repeat(9) +
          'h6v4H15v-4h6' +
          'v-2h-2'.repeat(9) +
          'V24h2v-2h2v-2h2V6H17Z'
        }
      />
      <path d="M13 10h8v6h-6v2h-2ZM41 10h-8v6h6v2h2Z" fill={paper} />
      {initial('গ', 27, 35, 16, true)}
    </>
  );
}

const frond = 'M0-2Q16-22 34 6Q16-6 0 5Z';
function Palm() {
  return (
    <>
      {ink('M-5 0Q-10-32-1-62L4-62Q-3-32 5 0Z')}
      {at(
        1,
        -62,
        1,
        <>
          {[-60, -15, 30].map((a) => (
            <g key={a}>
              {at(0, 0, 1, ink(frond), a)}
              <g transform="scale(-1 1)">{at(0, 0, 1, ink(frond), a)}</g>
            </g>
          ))}
          {dot(0, 0, 5)}
        </>,
      )}
    </>
  );
}

function Dominican() {
  return (
    <>
      <ellipse cx="120" cy="85" rx="114" ry="79" fill="none" stroke="white" strokeWidth="5" />
      {ink('M40 119Q120 105 200 119Z')}
      {at(78, 117, 1, <Palm />)}
      <g transform="translate(240 0) scale(-1 1)">{at(78, 117, 1, <Palm />)}</g>
      {line('M76 86L90 92M164 86L150 92', 3)}
      {ink('M88 90Q120 124 152 90Q120 100 88 90Z')}
      {dot(120, 72, 12.5)}
      {line('M34 124.5h172M26 117h8M206 117h8', 3)}
      {stampLabel('DOMINICAN REP.', 120, 141, 16, 'Condensed')}
    </>
  );
}

function PixelHammock() {
  return (
    <>
      <path d="M14 2h4v54h-4ZM8 2h16v4H8ZM4 4h4v6H4ZM24 4h4v6h-4ZM2 12h28v4H2ZM2 14h4v6H2ZM26 14h4v6h-4Z" />
      <path d="M18 30h6v4h-6ZM20 32h6v4h-6ZM22 34h30v4H22ZM28 36h18v4H28ZM48 32h6v4h-6ZM50 30h6v4h-6ZM54 28h4v28h-4ZM2 54h62v4H2Z" />
      <path d="M36 2h24v22H36Z" />
      {initial('ড', 48, 13, 16, true)}
    </>
  );
}

function Hungary() {
  const pepper = (x: number, y: number, length: number, lean: number) =>
    at(
      x,
      y,
      1,
      <>
        {cut(
          `M-1.6-2h3.2v10h-3.2ZM-8.5 14Q-8.5 7 0 7Q8.5 7 8.5 14Q9 ${length * 0.55} ${lean} ${length}Q-9 ${length * 0.5}-8.5 14Z`,
        )}
        {line(`M-2.5 20Q-3.5 ${length * 0.35}-2 ${length * 0.5}`, 2.6)}
      </>,
    );
  return (
    <>
      <ellipse cx="85" cy="113" rx="81" ry="109" fill="none" stroke="white" strokeWidth="3" />
      <ellipse cx="85" cy="113" rx="75" ry="103" />
      <g fill="black">
        {stampLabel('PAPRIKA', 85, 54, 22, 'Condensed')}
        {stampLabel('HUNGARY', 85, 188, 22, 'Condensed')}
      </g>
      {line('M30 66Q85 78 140 66', 3.2, true)}
      {dot(30, 66, 4, true)}
      {dot(140, 66, 4, true)}
      {pepper(39, 68, 72, -3)}
      {pepper(62, 71, 86, 3)}
      {pepper(85, 72, 96, -2)}
      {pepper(108, 71, 86, -3)}
      {pepper(131, 68, 72, 3)}
    </>
  );
}

function PixelPaprika() {
  const pepper = 'M7 4h4v6h3v2h2v18h-2v22h-4v-4H8v-4H6v-6H4v-8H2V12h2v-2h3Z';
  return (
    <>
      <path d="M2 2h60v4H2Z" />
      <path d={pepper} />
      <path d={pepper} transform="translate(64 0) scale(-1 1)" />
      {initial('হ', 32, 31, 24)}
    </>
  );
}

function Tunisia() {
  const arc = useId();
  const stud = (x: number, y: number) => dot(Math.round(x * 10) / 10, Math.round(y * 10) / 10, 2.5, true);
  const leaf = (
    <>
      {repeat(8, (i) => {
        const a = ((12 + 15 * i) * Math.PI) / 180;
        return stud(85 + 48 * Math.sin(a), 98 - 48 * Math.cos(a));
      })}
      {repeat(5, (i) => stud(123, 136 + 13 * i))}
      {repeat(6, (i) => {
        const a = (i * Math.PI) / 3;
        return stud(106 + 10 * Math.sin(a), 96 - 10 * Math.cos(a));
      })}
      {stud(106, 96)}
      {stud(104, 149)}
      {stud(113, 158)}
      {stud(104, 167)}
      {stud(95, 158)}
      {stud(104, 158)}
      {stud(96, 188)}
      {stud(109.5, 188)}
      <circle cx="96" cy="126" r="5" fill="none" stroke="black" strokeWidth="3.2" />
    </>
  );
  return (
    <>
      <path id={arc} d="M15 98a70 70 0 0 1 140 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 13, fontWeight: 900, letterSpacing: 2 }}>
        <textPath href={'#' + arc} startOffset="50%">
          SIDI BOU SAID
        </textPath>
      </text>
      {line('M35 202V134.7A62 62 0 1 1 135 134.7V202', 5)}
      {line('M14 205h142', 6)}
      {ink('M41.5 198V132.5A55.5 55.5 0 1 1 128.5 132.5V198Z')}
      {line('M85 40V200', 3.2, true)}
      {leaf}
      <g transform="translate(170 0) scale(-1 1)">{leaf}</g>
      {stampLabel('TUNISIA', 85, 229, 21)}
    </>
  );
}

function PixelDoor() {
  return (
    <>
      <path d={disc(25, 24, 22) + 'M7 34h36v32H7Z'} />
      <path
        d="M24 8h2v30h-2ZM9 19h3v3H9ZM13 11h3v3h-3ZM19 7h3v3h-3ZM38 19h3v3h-3ZM34 11h3v3h-3ZM28 7h3v3h-3ZM10 30h3v3h-3ZM37 30h3v3h-3ZM16 22h3v3h-3ZM31 22h3v3h-3Z"
        fill={paper}
      />
      {initial('ত', 25, 53, 16, true)}
    </>
  );
}

const flamingoBody = 'M-20-62Q-14-80 8-78Q30-76 40-58Q22-50 6-50Q-14-50-20-62Z';
const flamingoNeck = 'M-10-68C-30-70-36-84-24-92C-14-99-18-110-28-108';
const flamingoBeak = 'M-34-111L-46-103-46-93-40-99-32-100Z';

function Bolivia() {
  return (
    <>
      <rect x="5" y="5" width="150" height="222" fill="none" stroke="white" strokeWidth="4" />
      {ink('M13 13h134v115H13Z')}
      {cut('M13 130V128L28 106 38 118 46 110 60 128V130ZM104 130V128l16-20 10 10 8-6 9 16V130Z')}
      {dot(122, 36, 11, true)}
      {at(
        84,
        128,
        0.94,
        <>
          {line('M4-52V2M10-52L20-34 5-28', 3.6, true)}
          {cut(flamingoBody)}
          {line(flamingoNeck, 7, true)}
          {dot(-30, -106, 5.5, true)}
          {cut(flamingoBeak)}
          {line('M2-63Q16-58 29-60', 2.8)}
        </>,
      )}
      <g transform="translate(84 132) scale(.94 -.423)">
        {line('M4-52V0', 3.6)}
        {line('M10-52L20-34 5-28', 6)}
        {ink(flamingoBody)}
        {line(flamingoNeck, 7)}
        {dot(-30, -106, 5.5)}
        {ink(flamingoBeak)}
      </g>
      {line('M20 146h24M116 146h24M26 158h14M130 160h12', 3)}
      {stampLabel('বলিভিয়া', 80, 203, 20)}
      {stampLabel('UYUNI', 80, 221, 14, 'Wide')}
    </>
  );
}

function PixelFlamingo() {
  return (
    <>
      <path d="M16 22h28v4h4v8h-4v8H16ZM10 24h8v4h-8ZM10 8h4v20h-4ZM10 8h10v4H10ZM16 2h4v10h-4ZM8 2h12v4H8ZM4 4h6v4H4ZM4 8h3v4H4ZM28 42h4v22h-4ZM36 42h4v10h-4ZM30 48h8v4h-8ZM8 62h40v4H8Z" />
      {initial('ব', 30, 32, 14, true)}
    </>
  );
}

export const regular = {
  SY: [200, 200, Syria],
  BE: [200, 200, Belgium],
  SE: [200, 204, Sweden],
  CZ: [160, 235, Czechia],
  PT: [240, 150, Portugal],
  GR: [170, 235, Greece],
  DO: [240, 170, Dominican],
  HU: [170, 226, Hungary],
  TN: [170, 232, Tunisia],
  BO: [160, 232, Bolivia],
} satisfies Record<string, Regular>;

const smallPepper = 'M-1.6-6h3.2v11h3.4Q8 24 2 44Q-8 24-5 5h3.4Z';

export const small = {
  SY: (
    <>
      <path d="M72 12h53v7h-4v40H76V19h-4Z" />
      <path d="M90 59V38q0-9 9-9t9 9v21Z" fill={paper} />
      <circle cx="38" cy="31" r="22" fill="none" stroke="currentColor" strokeWidth="5" />
      <path d="M38 9v44M16 31h44M22.4 15.4l31.2 31.2M22.4 46.6l31.2-31.2" fill="none" stroke="currentColor" strokeWidth="3.2" />
      {repeat(8, (i) => (
        <path d="M-3-23h6v-6h-6Z" transform={`translate(38 31) rotate(${i * 45 + 22.5})`} />
      ))}
      <circle cx="38" cy="31" r="6.5" />
    </>
  ),
  BE: {
    art: (
      <>
        <path
          d="M64 9V51M64 9L34 20V42L64 51 94 42V20ZM34 20L94 42M94 20L34 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {[
          [64, 9],
          [64, 30],
          [64, 51],
          [34, 20],
          [34, 42],
          [94, 20],
          [94, 42],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="7.5" />
        ))}
      </>
    ),
    bar: true,
  },
  SE: (
    <>
      <g transform="translate(27 1.5) scale(.385)">
        <path d={horse} />
        <circle cx="43" cy="39" r="5.5" fill={paper} />
        <path d="M92 60Q72 74 58 104M112 56Q110 86 132 88Q154 86 154 58" fill="none" stroke={paper} strokeWidth="8" strokeLinecap="round" />
      </g>
      {[16, 112].map((x) => (
        <g key={x} transform={`translate(${x} 32)`}>
          {repeat(6, (i) => (
            <ellipse cy="-6.5" rx="3" ry="6.5" transform={`rotate(${i * 60})`} />
          ))}
        </g>
      ))}
    </>
  ),
  CZ: {
    art: (
      <>
        <circle cx="64" cy="31" r="25" fill="none" stroke="currentColor" strokeWidth="6" />
        <circle cx="67" cy="28" r="10" fill="none" stroke="currentColor" strokeWidth="3.2" />
        <path d="M64 31L54.5 40.5" fill="none" stroke="currentColor" strokeWidth="3.4" />
        <circle cx="54.5" cy="40.5" r="4" />
        <circle cx="64" cy="31" r="3.6" />
        {repeat(8, (i) => (
          <path d="M-2.8 0L0-12 2.8 0Z" transform={`translate(18 31) rotate(${i * 45})`} />
        ))}
        <circle cx="18" cy="31" r="6.5" />
        <circle cx="109" cy="31" r="10.5" />
        <circle cx="113.5" cy="28.5" r="8.6" fill={paper} />
      </>
    ),
    bar: true,
  },
  PT: (
    <>
      <path d="M6 4H122M48 16L35 4" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M22 14h84q5 0 5 5v27H17V19q0-5 5-5ZM32 43a6 6 0 0 0 12 0ZM84 43a6 6 0 0 0 12 0ZM6 56.5h116v3H6Z" />
      <circle cx="38" cy="47" r="6" />
      <circle cx="90" cy="47" r="6" />
      {repeat(5, (i) => (
        <rect x={24 + i * 16.5} y="20" width="11" height="12" rx="1" fill={paper} />
      ))}
    </>
  ),
  GR: (
    <>
      <g transform="translate(41.1 .2) scale(.305)">
        <path d="M63 20C36 12 30 40 44 62M87 20C114 12 120 40 106 62" fill="none" stroke="currentColor" strokeWidth="11" />
        <path d="M54 6h42v8h-7Q88 34 88 46Q128 60 128 100Q128 142 88 180v5h10v8H52v-8h10v-5Q22 142 22 100Q22 60 62 46Q62 34 61 14h-7Z" />
        <path d="M10 82h130v11H10ZM10 106h130v11H10Z" fill={paper} />
      </g>
      {[false, true].map((flip) => (
        <path
          key={String(flip)}
          d="M4 41H40M12 41V23H30V35H18V29h6"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.4"
          transform={flip ? 'translate(128 0) scale(-1 1)' : undefined}
        />
      ))}
    </>
  ),
  DO: (
    <>
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? 'translate(128 0) scale(-1 1)' : undefined}>
          <path d="M26 58Q22 38 30 20L34 20Q28 38 33 58Z" />
          {[-60, -15, 30].map((a) => (
            <g key={a} transform="translate(32 20)">
              <path d="M0-2Q10-15 23 4Q10-3 0 4Z" transform={`rotate(${a})`} />
              <path d="M0-2Q10-15 23 4Q10-3 0 4Z" transform={`scale(-1 1) rotate(${a})`} />
            </g>
          ))}
          <circle cx="32" cy="20" r="4" />
          <path d="M30 34L42 39" fill="none" stroke="currentColor" strokeWidth="3" />
        </g>
      ))}
      <path d="M40 37Q64 60 88 37Q64 45 40 37ZM8 56.5h112v3H8Z" />
      <circle cx="64" cy="25" r="6.5" />
    </>
  ),
  HU: (
    <>
      <path d="M6 5Q64 15 122 5" fill="none" stroke="currentColor" strokeWidth="3" />
      {(
        [
          [15, 9.4, 0.95],
          [35, 11.8, 0.85],
          [54, 12.9, 1],
          [74, 12.9, 0.85],
          [93, 11.8, 1],
          [113, 9.4, 0.9],
        ] as const
      ).map(([x, y, s]) => (
        <path key={x} d={smallPepper} transform={`translate(${x} ${y}) scale(1 ${s})`} />
      ))}
    </>
  ),
  TN: (
    <>
      <path d="M45 58V39A23 23 0 1 1 83 39V58ZM36 56h56v4H36Z" />
      <path d="M64 2V57" fill="none" stroke={paper} strokeWidth="3" />
      {[
        [70, 10],
        [77, 16],
        [80, 25],
        [75, 39],
        [75, 49],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} fill={paper}>
          <circle cx={x} cy={y} r="2.2" />
          <circle cx={128 - x} cy={y} r="2.2" />
        </g>
      ))}
      {[20, 108].map((x) => (
        <g key={x} transform={`translate(${x} 30)`}>
          <circle r="3.2" />
          <circle cx="-9" r="3.2" />
          <circle cx="9" r="3.2" />
          <circle cy="-9" r="3.2" />
          <circle cy="9" r="3.2" />
        </g>
      ))}
    </>
  ),
  BO: {
    art: (
      <>
        <g transform="translate(62 57) scale(.5)">
          <path d={'M4-52V0M10-52L20-34 5-28' + flamingoNeck} fill="none" stroke="currentColor" strokeWidth="6.6" />
          <path d={flamingoBody + flamingoBeak} />
          <circle cx="-30" cy="-106" r="6" />
        </g>
        <path d="M6 56.5h116v3H6ZM88 58L102 36 110 47 116 41 126 58Z" />
        <circle cx="22" cy="24" r="9" />
      </>
    ),
    bar: true,
  },
} satisfies Record<string, Small>;

export const compact = {
  SY: [60, 66, PixelNoria],
  BE: [62, 64, PixelAtomium],
  SE: [62, 58, PixelHorse],
  CZ: [52, 70, PixelOrloj],
  PT: [66, 64, PixelTram],
  GR: [54, 70, PixelAmphora],
  DO: [66, 60, PixelHammock],
  HU: [64, 56, PixelPaprika],
  TN: [50, 68, PixelDoor],
  BO: [52, 68, PixelFlamingo],
} satisfies Record<string, Compact>;
