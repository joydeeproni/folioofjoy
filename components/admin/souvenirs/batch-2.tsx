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

// The basket hangs clear of the envelope, so nothing smaller than half scale.
function Balloon({ small = false }: { small?: boolean }) {
  return (
    <>
      {ink('M-26-2a26 26 0 0 1 52 0q0 15-17 32h-18q-17-17-17-32Z')}
      {small ? line('M0 21V-19', 4.6, true) : line('M-9 23q-13-24 0-45M0 24V-22M9 23q13-24 0-45', 3, true)}
      {ink('M-7 36h14v10h-14Z')}
    </>
  );
}

const chimney = (x: number, h: number, cap: number) =>
  at(
    x,
    138,
    1,
    <>
      {ink(`M-9 6L-6 ${-h}h12L9 6Z`)}
      {ink(`M-11 ${-h - 3}Q-9 ${-h - 3 - cap * 0.75} 0 ${-h - 3 - cap}Q9 ${-h - 3 - cap * 0.75} 11 ${-h - 3}Z`)}
      {cut(`M-1.5 ${-h + 7}h3v6h-3Z`)}
    </>,
  );

function Turkiye() {
  const id = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={id} d="M22 100a78 78 0 0 1 156 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 12, fontWeight: 800, letterSpacing: 2.4 }}>
        <textPath href={'#' + id} startOffset="50%">
          CAPPADOCIA
        </textPath>
      </text>
      {at(100, 62, 1.15, <Balloon />)}
      {at(152, 54, 0.5, <Balloon small />)}
      {at(48, 60, 0.5, <Balloon small />)}
      <clipPath id={id + 'c'}>
        <circle cx="100" cy="100" r="96" />
      </clipPath>
      {/* The ground runs into the ring, so the lower third is one piece. */}
      <g clipPath={`url(#${id}c)`}>
        {ink('M0 200V140q24-8 50-4t50 2 50-3 50 5v60Z')}
        {chimney(40, 20, 15)}
        {chimney(64, 30, 18)}
        {chimney(136, 32, 18)}
        {chimney(160, 18, 14)}
        <g fill="black">{stampLabel('TURKIYE', 100, 169, 22)}</g>
      </g>
    </>
  );
}

function PixelBalloon() {
  return (
    <>
      <path d="M16 2h20v2h4v2h4v4h2v4h2v16h-2v4h-2v4h-2v4h-4v4h-4v4H18v-4h-4v-4h-4v-4H8v-4H6v-4H4V14h2v-4h2V6h4V4h4ZM20 54h12v8H20Z" />
      <path d="M9 14h2v16H9ZM41 14h2v16h-2Z" fill={paper} />
      {initial('ত', 26, 22, 18, true)}
    </>
  );
}

const star8 = 'M-10-10h20v20h-20ZM0-14.1L14.1 0 0 14.1-14.1 0Z';

function Iran() {
  return (
    <>
      {ink('M66 10h68v52Q140 124 190 172h-36Q128 108 100 84Q72 108 46 172H10Q60 124 66 62Z')}
      {windows(76, 18, 5, 1, 10.5, 12, 5.5, 10)}
      {line('M38 163Q66 100 100 56Q134 100 162 163', 3, true)}
      {cut('M100 62l5 8-5 8-5-8Z')}
      {repeat(2, (i) =>
        at(
          i ? 170 : 30,
          42,
          1,
          <>
            {ink(star8)}
            {dot(0, 0, 3.6, true)}
          </>,
        ),
      )}
      {stampLabel('ইরান', 100, 166, 24, 'Wide')}
      {line('M5 179h190', 4)}
      {stampLabel('TEHRAN', 100, 204, 20, 'Wide')}
    </>
  );
}

function PixelAzadi() {
  return (
    <>
      <path d="M14 2h26v28h2v6h2v6h2v6h2v6h4v8H40v-8h-2v-6h-2v-6h-2v-4h-4v-4h-6v4h-4v4h-2v6h-2v6h-2v8H2v-8h4v-6h2v-6h2v-6h2v-6h2Z" />
      {initial('ই', 27, 16, 20, true)}
    </>
  );
}

function UnitedKingdom() {
  return (
    <>
      <rect x="3.5" y="3.5" width="143" height="225" fill="none" stroke="white" strokeWidth="5" />
      {ink('M38 12l5 22h1l5 18h5v8h4v42h-4v79H22v-79h-4V60h4v-8h5l5-18h1Z')}
      {windows(27, 53.5, 3, 1, 9, 12, 4, 5)}
      {dot(38, 81, 15, true)}
      {dot(38, 81, 2.6)}
      {line('M38 81v-9M38 81l7 4', 2.6)}
      {line('M31.5 110v62M40.5 110v62', 2.6, true)}
      {ink('M74 62q-8 0-8-7t9-8q2-12 14-11q8-10 20-3q14-3 16 10q10 1 10 10t-9 9Z')}
      {line('M84 71l-5 11M102 71l-5 11M120 71l-5 11M93 92l-5 11M111 92l-5 11M129 92l-5 11', 3)}
      {cut('M49 117h92v56H49Z')}
      {ink('M56 120h80q4 0 4 4v46H52v-46q0-4 4-4Z')}
      {windows(59, 126, 6, 1, 13, 12, 9, 11)}
      {line('M58 142.5h76', 2.2, true)}
      {windows(59, 147, 3, 1, 13, 12, 9, 9)}
      {windows(114, 147, 2, 1, 12, 12, 9, 9)}
      {cut('M100 146h8v21h-8Z')}
      {repeat(2, (i) => (
        <>
          {dot(68 + i * 56, 169, 9.5, true)}
          {dot(68 + i * 56, 169, 6.5)}
          {dot(68 + i * 56, 169, 2.2, true)}
        </>
      ))}
      {line('M10 181h130', 3.5)}
      {word('LONDON', 75, 207, 27, 124)}
      {stampLabel('UNITED KINGDOM', 75, 222, 13.5, 'Condensed')}
    </>
  );
}

function PixelBigBen() {
  return (
    <>
      <path d="M12 2h2v4h2v4h2v4h4v20h-2v32H6V34H4V14h4v-4h2V6h2ZM28 38h24v2h2v20h-4v4h-6v-4h-8v4h-6v-4h-4V40h2Z" />
      <path d="M10 18h6v2h2v6h-2v2h-6v-2H8v-6h2ZM12 38h2v24h-2ZM29 42h5v4h-5ZM37 42h5v4h-5ZM45 42h5v4h-5ZM29 50h5v4h-5ZM37 50h5v4h-5ZM45 50h5v6h-5Z" fill={paper} />
      {initial('য', 40, 16, 20)}
    </>
  );
}

const eiffel =
  'M-1.5-108h3v8h1l2 30q3 28 9 42h3v5h-2q4 12 13 23h-11q-8-16-16.5-16t-16.5 16h-11q9-11 13-23h-2v-5h3q6-14 9-42l2-30h1Z';

function France() {
  return (
    <>
      <ellipse cx="80" cy="70" rx="75" ry="64" fill="none" stroke="white" strokeWidth="5" />
      {at(
        60,
        113,
        0.9,
        <>
          {ink(eiffel)}
          {ink('M-7.5-73h15v4.5h-15Z')}
          {cut('M0-63L5-33h-10Z')}
        </>,
      )}
      {stampLabel('PARIS', 107, 52, 16)}
      {line('M78 58.5h60M84 93.5h50', 2.6)}
      {stampLabel('ফ্রান্স', 113, 84, 22, 'Wide')}
      {stampLabel('1889', 109.5, 108, 13)}
      {repeat(5, (i) => {
        const x = [157, 162, 164, 162, 157][i];
        return line(`M${x} ${42 + i * 14}q5-6 10 0` + 't10 0'.repeat(Math.floor((224 - x) / 10)), 4);
      })}
    </>
  );
}

const elephant =
  'M36 122Q38 98 66 96Q92 94 108 100Q116 84 134 86Q152 88 155 106Q158 130 170 146Q174 151 178 147L181 154Q170 164 162 152Q150 134 146 120L140 124Q138 134 128 138V178H108V150Q90 156 72 150V178H52V146Q36 138 36 122Z';
const tusk = 'M137 118Q139 134 147 145Q145 130 146 120Z';

function Thailand() {
  const id = useId();
  return (
    <>
      {line('M10 212V92a85 85 0 0 1 170 0V212Z', 6)}
      <path id={id} d="M29 92a66 66 0 0 1 132 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 13, fontWeight: 800, letterSpacing: 2.4 }}>
        <textPath href={'#' + id} startOffset="50%">
          CHIANG MAI
        </textPath>
      </text>
      {at(
        95,
        64,
        1,
        <>
          {ink(
            'M0-26Q8-16 6-8Q14-18 20-20Q20-8 12-2Q20-4 28-6Q22 6 0 6Q-22 6-28-6Q-20-4-12-2Q-20-8-20-20Q-14-18-6-8Q-8-16 0-26Z',
          )}
          {line('M-5 1Q-9-4-6-8M5 1Q9-4 6-8', 2.2, true)}
        </>,
      )}
      <g transform="translate(-9 0)">
        {ink(elephant)}
        {ink(tusk)}
        {line('M37 116q-9 10-7 30', 3.6)}
        {line('M118 96q-11 12-5 28q8 10 15-3', 2.6, true)}
        {dot(143, 102, 2, true)}
        {line('M64 98V128h36V100', 3.4, true)}
        {cut('M82 102l8 10-8 10-8-10Z')}
        {dot(82, 112, 2.2)}
      </g>
      {line('M24 184h142', 4)}
      {stampLabel('THAILAND', 95, 204, 17, 'Wide')}
    </>
  );
}

function PixelElephant() {
  return (
    <>
      <path d="M4 16h4v-2h4v-2h26v-2h4V8h10v2h4v4h2v26h4v6H52V30h-4v4h-4v18H34V42H20v10H10V40H8V30H4ZM2 55h62v3H2Z" />
      <path d="M43 14h2v12h-2ZM50 14h3v3h-3Z" fill={paper} />
      {initial('থ', 25, 27, 18, true)}
    </>
  );
}

const magpie = 'M-7 1L0-4Q5-11 13-9Q24-9 31-2L53-13L56-8L35 5Q28 13 16 12Q5 11 1 4Z';

function Korea() {
  return (
    <>
      <rect x="5" y="5" width="190" height="190" rx="6" fill="none" stroke="white" strokeWidth="6" />
      {ink('M46 62h108Q164 88 188 92l-3 8Q100 112 15 100l-3-8Q36 88 46 62Z')}
      {ink('M36 46h9v6h110v-6h9v18H36Z')}
      {repeat(15, (i) => {
        const d = i - 7;
        return line(`M${100 + d * 7} 68L${100 + d * 10.5} ${98 - 6 * (d / 8) ** 2}`, 2.2, true);
      })}
      {ink('M44 110h112v38h14v5h8v5H22v-5h8v-5h14Z')}
      {cut('M52 118h28v30H52ZM86 118h28v30H86ZM120 118h28v30h-28Z')}
      {ink('M89 121h9.5v24H89ZM101.5 121h9.5v24h-9.5Z')}
      {at(
        112,
        33,
        1.1,
        <>
          {ink(magpie)}
          {cut('M7 5Q13 11.5 28 7Q21 0 11 1.5Z')}
          {dot(5, -3, 1.4, true)}
          {line('M16 11v7M22 11v7', 2.4)}
        </>,
      )}
      {stampLabel('SEOUL', 54, 37, 17)}
      {stampLabel('KOREA', 100, 183, 25, 'Wide')}
    </>
  );
}

function PixelGate() {
  return (
    <>
      <path d="M12 2h4v2h32V2h4v10h4v4h4v-2h4v6H0v-6h4v2h4v-4h4ZM6 23h6v27h6V23h28v27h6V23h6v27h4v4H2v-4h4Z" />
      <path d="M18 11h2v6h-2ZM26 11h2v6h-2ZM36 11h2v6h-2ZM44 11h2v6h-2Z" fill={paper} />
      {initial('দ', 32, 36, 18, true)}
    </>
  );
}

const frill = (outer: number, inner: number, teeth: number) =>
  'M' +
  Array.from({ length: teeth * 2 }, (_, i) => {
    const a = (i * Math.PI) / teeth;
    const r = i % 2 ? inner : outer;
    return `${+(r * Math.sin(a)).toFixed(1)} ${+(-r * Math.cos(a)).toFixed(1)}`;
  }).join('L') +
  'Z';

// Sixteen folds of 9.5° open the fan 152° about its pivot.
function Spain() {
  const id = useId();
  const fold = (i: number) => -76 + i * 9.5;
  return (
    <>
      {ink('M6.3 94.9A112 112 0 0 1 223.7 94.9L173.2 107.5A60 60 0 0 0 56.8 107.5Z')}
      {repeat(15, (i) => at(115, 122, 1, line('M0-97V-115', 2.8, true), fold(i + 1)))}
      {repeat(16, (i) => at(115, 122, 1, dot(0, -101, 3.2, true), fold(i) + 4.75))}
      <path id={id} d="M52 99.1A67 67 0 0 1 178 99.1" fill="none" />
      <text
        textAnchor="middle"
        fill="black"
        style={{ fontFamily: sans, fontSize: 21, fontWeight: 900, letterSpacing: 5 }}
      >
        <textPath href={'#' + id} startOffset="50%">
          SEVILLA
        </textPath>
      </text>
      {ink('M115 122L60.7 108.5A56 56 0 0 1 169.3 108.5Z')}
      {repeat(15, (i) => at(115, 122, 1, line('M0-34V-58', 3, true), fold(i + 1)))}
      {dot(115, 126, 20.6, true)}
      {at(
        115,
        126,
        1,
        <>
          {ink(frill(17, 13.5, 14))}
          {repeat(5, (i) => at(0, 0, 1, line('M0-4.5V-10', 2.4, true), i * 72))}
          {ink('M-22 6Q-42-3-60 11Q-40 20-22 6ZM22 6Q42-3 60 11Q40 20 22 6Z')}
        </>,
      )}
      {stampLabel('SPAIN', 115, 172, 24, 'Wide')}
    </>
  );
}

function PixelFan() {
  return (
    <>
      <path d="M28 4h20v2h6v2h6v4h4v4h4v6h4v8h2v10H44v4h-2v4h-8v-4h-2v-4H2V30h2v-8h4v-6h4v-4h4V8h6V6h6Z" />
      <path
        d="M37 4h2v11h-2ZM16 8h4v2h2v2h2v2h2v2h-4v-2h-2v-2h-2v-2h-2ZM60 8h-4v2h-2v2h-2v2h-2v2h4v-2h2v-2h2v-2h2ZM2 33h20v2H2ZM54 33h20v2H54Z"
        fill={paper}
      />
      {initial('স', 38, 28, 18, true)}
    </>
  );
}

const bean = (x: number, y: number, angle: number) =>
  at(
    x,
    y,
    1,
    <>
      <ellipse rx="7" ry="10.5" />
      {line('M0-7Q4-3 0 0T0 7', 2.4, true)}
    </>,
    angle,
  );

function Ethiopia() {
  return (
    <>
      {line('M9 9h162v92q0 72-81 106q-81-34-81-106Z', 6)}
      {ink('M6 6h168v31H6Z')}
      <g fill="black">{stampLabel('ETHIOPIA', 90, 29, 22)}</g>
      {dot(88, 118, 30)}
      {ink('M78 96L82 60h12l4 36ZM77 51h22l-3 10H80ZM70 144h36l5 9H65Z')}
      {line('M108 104l24-24', 6.5)}
      {line('M80 68Q52 70 60 104', 6)}
      {line('M70 108q2 18 14 26', 3, true)}
      {line('M139 70q-6-6 0-12t0-12', 3)}
      {repeat(3, (i) => at(62 + i * 28, 158, 1, ink('M-9 0h18q-1 11-5 13h-8q-4-2-5-13Z')))}
      {bean(30, 62, -25)}
      {bean(152, 124, 20)}
      {bean(28, 126, 15)}
      {stampLabel('BUNA', 90, 191, 14, 'Condensed')}
    </>
  );
}

function PixelJebena() {
  return (
    <>
      <path d="M18 30h16v2h4v2h2v4h2v12h-2v4h-2v2h-2v2h2v4H14v-4h2v-2h-2v-2h-2v-4h-2V38h2v-4h2v-2h4ZM22 10h8v20h-8ZM20 4h12v6H20ZM12 14h10v4h-6v16h-4ZM34 28h4v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v4h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-4ZM46 50h10v6h-2v4h-6v-4h-2Z" />
      {initial('ই', 26, 44, 20, true)}
    </>
  );
}

function Poland() {
  return (
    <>
      <rect x="18" y="8" width="114" height="115" rx="4" />
      {dot(108, 32, 11, true)}
      {cut('M52 88Q56 70 80 72Q108 74 118 98Q104 112 82 110Q58 108 52 88ZM58 36L24 50 58 46Z')}
      {line('M60 86Q48 64 62 46', 9, true)}
      {dot(63, 42, 8.5, true)}
      {line('M80 108V124M92 108V124', 3.2, true)}
      {ink('M84 82Q104 82 113 98Q100 106 86 102Q78 92 84 82Z')}
      {dot(64, 41, 1.6)}
      {ink('M24 131q51-7 102 0l-12 21H82v22H68v-22H36Z')}
      {line('M26 133l-9-5M30 141l-12 1M124 133l9-5M120 141l12 1', 2.8)}
      {line('M40 138l20 4M70 136l22 6M98 141l16-4M52 146h30', 2.2, true)}
      {stampLabel('পোল্যান্ড', 75, 200, 22, 'Wide')}
      {stampLabel('POLAND', 75, 222, 17, 'Wide')}
    </>
  );
}

function PixelStork() {
  return (
    <>
      <path d="M2 10h14V6h10v22h16v2h4v2h2v2h2v6h-2v2h-2v2h-4v12h-4V46h-4v10h-4V46h-4v-2h-4v-2h-2V16h-4v-2H2ZM8 56h46v4h-4v4H36v6h-8v-6H12v-4H8Z" />
      <path d="M19 9h3v3h-3ZM30 36h14v2H30Z" fill={paper} />
      {initial('প', 44, 14, 18)}
    </>
  );
}

function Argentina() {
  return (
    <>
      {repeat(24, (i) => at(105, 105, 1, ink(i % 2 ? 'M-5.5-79h11L0-94Z' : 'M-6-79h12L0-102Z'), i * 15))}
      <circle cx="105" cy="105" r="78" fill="none" stroke="white" strokeWidth="5" />
      {ink('M72 84Q66 110 78 126Q88 138 100 138Q112 138 122 126Q134 110 128 84Z')}
      {ink('M70 70h6q4-8 12-6q6-6 14-2q8-4 12 2q6 0 6 6h10v10H70Z')}
      {line('M104 72L130 43', 4.5)}
      {line('M125 48.500L130 43', 7)}
      {line('M77 104l7 6 7-6 7 6 7-6 7 6 7-6 4 4', 2.4, true)}
      {ink('M60 120Q44 108 48 90Q62 100 60 120ZM140 120Q156 108 152 90Q138 100 140 120Z')}
      {stampLabel('ARGENTINA', 105, 158, 17, 'Condensed')}
      {stampLabel('MATE', 105, 174, 12, 'Condensed')}
    </>
  );
}

function PixelMate() {
  return (
    <>
      <path d="M10 26h32v4h2v4h2v12h-2v6h-2v4h-4v2h-4v2H18v-2h-4v-2h-4v-4H8v-6H6V34h2v-4h2ZM8 16h6v-4h20v-2h2V8h2V6h2V4h2V2h6v4h-6v2h-2v2h-2v2h-2v2h-2v2h8v6H8Z" />
      {initial('আ', 26, 41, 22, true)}
    </>
  );
}

export const regular = {
  TR: [200, 200, Turkiye],
  IR: [200, 212, Iran],
  GB: [150, 232, UnitedKingdom],
  FR: [240, 140, France],
  TH: [190, 220, Thailand],
  KR: [200, 200, Korea],
  ES: [230, 178, Spain],
  ET: [180, 214, Ethiopia],
  PL: [150, 230, Poland],
  AR: [210, 210, Argentina],
} satisfies Record<string, Regular>;

export const small = {
  TR: (
    <>
      <path d="M44 22a20 20 0 0 1 40 0q0 13-13 26H57Q44 35 44 22ZM58 51h12v8H58ZM8 60l4-22h8l4 22ZM6 35Q8 22 16 17Q24 22 26 35ZM31 60l3-14h7l3 14ZM29 43Q30.5 33 37.5 29Q44.5 33 46 43ZM120 60l-4-22h-8l-4 22ZM122 35Q120 22 112 17Q104 22 102 35ZM97 60l-3-14h-7l-3 14ZM99 43Q97.5 33 90.5 29Q83.5 33 82 43Z" />
      <path d="M58 42q-8-17 0-33M70 42q8-17 0-33" fill="none" stroke={paper} strokeWidth="3" />
    </>
  ),
  IR: (
    <>
      <path d="M48 2h32v16Q84 40 110 59H90Q78 32 64 26Q50 32 38 59H18Q44 40 48 18Z" />
      <path d="M53 7h4v7h-4ZM62 7h4v7h-4ZM71 7h4v7h-4Z" fill={paper} />
      <path d="M-7-7h14v14h-14ZM0-10l10 10-10 10-10-10Z" transform="translate(17 16)" />
      <path d="M-7-7h14v14h-14ZM0-10l10 10-10 10-10-10Z" transform="translate(111 16)" />
    </>
  ),
  GB: (
    <>
      <path d="M24 1l4 11h5v5h4v26h-4v17H15V43h-4V17h4v-5h5ZM50 18h68q4 0 4 4v32H46V22q0-4 4-4Z" />
      <circle cx="24" cy="30" r="10" fill={paper} />
      <path d="M22.5 24h3v5h4v3h-7Z" />
      <path
        d="M22.5 47h3v13h-3ZM52 23h9v8h-9ZM65 23h9v8h-9ZM78 23h9v8h-9ZM91 23h9v8h-9ZM104 23h9v8h-9ZM52 36h9v7h-9ZM65 36h9v7h-9ZM78 36h7v15h-7ZM91 36h9v7h-9ZM104 36h9v7h-9Z"
        fill={paper}
      />
      {[60, 107].map((x) => (
        <g key={x}>
          <circle cx={x} cy="54" r="8" fill={paper} />
          <circle cx={x} cy="54" r="5" />
        </g>
      ))}
    </>
  ),
  FR: {
    art: (
      <>
        <g transform="translate(36 59)">
          <path d="M-2-58h4l2 22q2 12 6 18h3v4h-2q3 7 9 14h-9q-4-8-11-8t-11 8h-9q6-7 9-14h-2v-4h3q4-6 6-18ZM-7-38h14v4h-14Z" />
          <path d="M0-32L3.5-19h-7Z" fill={paper} />
        </g>
        {[18, 31, 44].map((y) => (
          <path
            key={y}
            d={`M68 ${y}q4-5 8 0t8 0t8 0t8 0t8 0t8 0`}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ))}
      </>
    ),
    bar: true,
  },
  TH: (
    <g transform="translate(0.5 -50.4) scale(.62)">
      <path d={elephant} />
      <path d={tusk} />
      <path d="M37 116q-9 10-7 30" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M118 97q-11 12-5 27q8 10 15-3M64 99V128h36V101"
        fill="none"
        stroke={paper}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <circle cx="143" cy="102" r="3" fill={paper} />
      <path d="M82 104l7 8-7 8-7-8Z" fill={paper} />
    </g>
  ),
  KR: (
    <>
      <path d="M34 20h60Q100 34 122 37l-2 6Q64 50 8 43l-2-6Q28 34 34 20ZM30 13h8v4h52v-4h8v10H30ZM28 50h72v10h-7v-6H79v6h-7v-6H56v6h-7v-6H35v6h-7Z" />
      <path d={magpie} transform="translate(49 12.5) scale(.6)" />
      <path d="M46 26 36 40M55 26 50 41M64 26V42M73 26 78 41M82 26 92 40" fill="none" stroke={paper} strokeWidth="2.5" />
    </>
  ),
  ES: (
    <>
      <path d="M14.8 43.3A50 50 0 0 1 113.2 43.3L91.6 47.1A28 28 0 0 0 36.4 47.1ZM64 52L40.4 47.8A24 24 0 0 1 87.6 47.8Z" />
      <g transform="translate(64 52)" fill="none" stroke={paper} strokeWidth="2.6">
        {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0-32V-51M0-13V-25" />
        ))}
      </g>
      <circle cx="64" cy="52" r="10.5" fill={paper} />
      <path d={frill(7.5, 5.5, 10)} transform="translate(64 52)" />
    </>
  ),
  ET: {
    art: (
      <>
        <circle cx="44" cy="38" r="17" />
        <path d="M38 26l2-20h8l2 20ZM36 1h16l-2 6H38ZM33 52h22l3 7H30ZM74 47h16q-1 10-4 12h-8q-3-2-4-12ZM98 47h16q-1 10-4 12h-8q-3-2-4-12Z" />
        <path
          d="M56 30 70 16M39 10Q22 12 28 32M82 40q-4-4 0-8t0-8M106 40q-4-4 0-8t0-8"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path d="M34 32q1 10 8 15" fill="none" stroke={paper} strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
    bar: true,
  },
  PL: (
    <>
      <circle cx="64" cy="28" r="27" />
      <path
        d="M56 30Q58 22 68 23Q80 24 84 34Q78 40 68 39Q58 38 56 30ZM58 8.500L43 15 58 13.500ZM66.8 38h2.600v12h-2.600ZM72 38h2.600v12H72Z"
        fill={paper}
      />
      <path d="M60 30Q54 20 60 13" fill="none" stroke={paper} strokeWidth="4.5" />
      <circle cx="60.5" cy="11.5" r="4.5" fill={paper} />
      <path d="M69 27.500Q77 27.5 80 32.500Q75 35 70 34Q66.5 31 69 27.500Z" />
      <path d="M34 47q30-5 60 0l-8 12H42Z" fill={paper} stroke={paper} strokeWidth="6" strokeLinejoin="round" />
      <path d="M34 47q30-5 60 0l-8 12H42Z" />
      <path d="M38 49.5l-11-3.5M41 54l-14 1M90 49.5l11-3.5M87 54l14 1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  AR: {
    art: (
      <>
        <path d="M44 26Q40 42 48 52Q55 59 64 59Q73 59 80 52Q88 42 84 26ZM42 15h6q4-7 10-4q6-5 12 0q6-2 8 4h8v7H42Z" />
        <path
          d="M68 16 87 4M34 20l-12-6M32 34H18M34 48l-12 6M96 22l12-4M98 35h14M96 48l12 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
    bar: true,
  },
} satisfies Record<string, Small>;

export const compact = {
  TR: [52, 66, PixelBalloon],
  IR: [54, 64, PixelAzadi],
  GB: [56, 68, PixelBigBen],
  TH: [66, 60, PixelElephant],
  KR: [64, 56, PixelGate],
  ES: [76, 50, PixelFan],
  ET: [58, 66, PixelJebena],
  PL: [58, 70, PixelStork],
  AR: [54, 62, PixelMate],
} satisfies Record<string, Compact>;
