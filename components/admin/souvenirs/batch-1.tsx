import { useId } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, sans, type Small, stampLabel } from './kit';

const star = 'M0-10L2.5-3.4 9.5-3.1 4 1.3 5.9 8.1 0 4.2-5.9 8.1-4 1.3-9.5-3.1-2.5-3.4Z';
const leaf = 'M0 0Q7-8 18-5Q10 4 0 0Z';

function China() {
  const id = useId();
  const arc = { fontFamily: sans, fontSize: 13, fontWeight: 800, letterSpacing: 3 };
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <circle cx="100" cy="100" r="71" fill="none" stroke="white" strokeWidth="3" />
      <path id={id} d="M21.5 100a78.5 78.5 0 0 1 157 0" fill="none" />
      <path id={id + 'b'} d="M12.5 100a87.5 87.5 0 0 0 175 0" fill="none" />
      <text textAnchor="middle" style={arc}>
        <textPath href={'#' + id} startOffset="50%">
          SICHUAN
        </textPath>
      </text>
      <text textAnchor="middle" style={arc}>
        <textPath href={'#' + id + 'b'} startOffset="50%">
          CHINA
        </textPath>
      </text>
      {dot(17.5, 100, 3.2)}
      {dot(182.5, 100, 3.2)}
      <ellipse cx="93" cy="106" rx="30" ry="22" />
      <ellipse cx="93" cy="111" rx="14" ry="11" fill="black" />
      {dot(72, 122, 9)}
      {dot(114, 122, 9)}
      {dot(72, 123, 3.5, true)}
      {dot(114, 123, 3.5, true)}
      {dot(76.5, 49.5, 8)}
      {dot(109.5, 49.5, 8)}
      {dot(93, 67, 24)}
      {dot(93, 67, 20.5, true)}
      <ellipse cx="83.5" cy="65" rx="5.5" ry="7.5" transform="rotate(25 83.5 65)" />
      <ellipse cx="102.5" cy="65" rx="5.5" ry="7.5" transform="rotate(-25 102.5 65)" />
      {dot(84.5, 64, 2, true)}
      {dot(101.5, 64, 2, true)}
      <ellipse cx="93" cy="76.5" rx="4.5" ry="3" />
      {ink('M112 92Q128 86 138 94Q140 102 134 104Q120 106 112 104Z')}
      <path
        d="M139 128L137.35 112M136.98 108.5L134.86 88M134.5 84.5L133 70M51 128L52.7 111M53.05 107.5L54.6 92M54.95 88.5L56 78"
        fill="none"
        stroke="white"
        strokeWidth="5"
      />
      {at(133, 70, 1, ink(leaf), -110)}
      {at(133, 70, 1, ink(leaf), -55)}
      {at(133, 70, 1, ink(leaf), -5)}
      {at(138.3, 121, 0.9, ink(leaf), -15)}
      {at(56, 78, 0.9, ink(leaf), -85)}
      {at(56, 78, 0.8, ink(leaf), -140)}
      {stampLabel('চীন', 100, 157, 21, 'Wide')}
    </>
  );
}

function PixelChina() {
  return (
    <>
      <path d="M8 2h8v2h2v8H6V4h2ZM44 2h8v2h2v8H42V4h2Z" />
      <path
        fillRule="evenodd"
        d="M14 8h32v2h2v2h2v28h-2v2h-2v2H14v-2h-2v-2h-2V12h2v-2h2ZM16 12v2h-2v24h2v2h28v-2h2V14h-2v-2Z"
      />
      <path d="M20 18h6v8h-2v2h-6v-8h2ZM34 18h6v2h2v8h-6v-2h-2ZM27 31h6v4h-6Z" />
      <path d="M12 42h36v2h4v14h-4v10H12V58H8V44h4Z" />
      {initial('চ', 30, 56, 16, true)}
    </>
  );
}

function UnitedStates() {
  return (
    <>
      <path d="M17 5H143L155 17V218L143 230H17L5 218V17Z" fill="none" stroke="white" strokeWidth="5" />
      {ink('M17 5H143L155 17V37H5V17Z')}
      {ink('M5 199H155V218L143 230H17L5 218Z')}
      <g fill="black">
        {stampLabel('NEW YORK', 80, 28.5, 21)}
        {stampLabel('USA', 80, 224, 26, 'Wide')}
      </g>
      {ink('M54 200v-10h8v-19h-4v-6h52v6h-4v19h8v10Z')}
      {cut('M80 190v-10q4-5 8 0v10ZM68 175h5v9h-5ZM95 175h5v9h-5Z')}
      <g transform="translate(0 4)">
        {ink('M66 162L71 126 69 104 50 70 58 66 77 100 79 96H89L99 103 100 105 110 107 107 125 101 124 104 162Z')}
        {dot(84, 89, 8.5)}
        {repeat(5, (i) => at(84, 89, 1, ink('M-2.4-7L0-18 2.4-7Z'), (i - 2) * 25))}
        {ink('M51 70L50 60h8l1 8ZM44 54h20l-3 8H47Z')}
        {ink('M54 50.5Q44 46 50 38.5Q53 43 56 37Q64 45 54 50.5Z')}
        {line('M87 102 76 152M93 130l-3 24M98 109l-2 12', 2.4, true)}
      </g>
      {line('M14 178h32M22 188h26M114 178h32M120 188h20', 3)}
      {at(124, 58, 1.1, ink(star))}
      {at(136, 92, 0.8, ink(star))}
      {at(126, 128, 1, ink(star))}
      {at(32, 108, 0.9, ink(star))}
      {at(26, 144, 0.75, ink(star))}
    </>
  );
}

function PixelUnitedStates() {
  return (
    <>
      <path d="M8 4h2v2h2v4h2v8h-2v2H6v-2H4v-6h2V8h2ZM2 23h14v2h-2v2h-2v35H6V27H4v-2H2Z" />
      <path d="M24 28h36v6h-4v28H28V34h-4ZM40 29V4h4v25ZM32 29v-7h-2v-6h-2V8h4v6h2v6h2v9ZM52 29v-7h2v-6h2V8h-4v6h-2v6h-2v9ZM30 29h-4v-3h-2v-2h-2v-2h-2v-4h4v2h2v2h2v2h2ZM54 29h4v-3h2v-2h2v-2h2v-4h-4v2h-2v2h-2v2h-2Z" />
      {initial('ম', 42, 47, 20, true)}
    </>
  );
}

function Stupa({ rows = 2, hole = 'black' }: { rows?: number; hole?: string }) {
  const diamond = 'M0-4.5l3.2 4.5-3.2 4.5-3.2-4.5Z';
  return (
    <>
      <path d="M-24 0v-6h4Q-21-28-9-33h3v-7h3.5L0-54l2.5 14H6v7h3Q21-28 20-6h4v6Z" />
      <g fill={hole}>
        {rows > 1 && [-7, 7].map((x) => <path key={x} transform={`translate(${x} -24)`} d={diamond} />)}
        {rows > 0 && [-12, 0, 12].map((x) => <path key={x} transform={`translate(${x} -13)`} d={diamond} />)}
      </g>
    </>
  );
}

function Indonesia() {
  const halo = (width: number) => (
    <path
      d="M-24 0v-6h4Q-21-28-9-33h3v-7h3.5L0-54l2.5 14H6v7h3Q21-28 20-6h4v6Z"
      fill="black"
      stroke="black"
      strokeWidth={width}
      strokeLinejoin="round"
    />
  );
  return (
    <>
      <ellipse cx="115" cy="80" rx="110" ry="75" fill="none" stroke="white" strokeWidth="5" />
      {ink('M44 106L99 47Q104 41 110 45L115 48 120 45Q126 41 131 47L186 106Z')}
      {line('M107 54 92 76M123 54l13 20', 2.4, true)}
      {dot(118, 31, 6.5)}
      {dot(129, 26, 7.5)}
      {dot(142, 25, 6)}
      {dot(150, 27.5, 4)}
      {at(115, 112, 1, halo(7))}
      {at(58, 112, 0.7, halo(10))}
      {at(172, 112, 0.7, halo(10))}
      {ink('M36 112h158v8H36Z')}
      {at(115, 112, 1, <Stupa />)}
      {at(58, 112, 0.7, <Stupa rows={1} />)}
      {at(172, 112, 0.7, <Stupa rows={1} />)}
      {stampLabel('JAVA', 54, 58, 14)}
      {stampLabel('INDONESIA', 115, 142, 17, 'Condensed')}
    </>
  );
}

function PixelIndonesia() {
  return (
    <>
      <path d="M26 2h4v10h2v6h2v8h6v4h4v4h2v6h2v20h6v6H2v-6h6V40h2v-6h2v-4h4v-4h6v-8h2v-6h2Z" />
      <path fill={paper} d="M12 46h2v-2h2v2h2v2h-2v2h-2v-2h-2ZM38 46h2v-2h2v2h2v2h-2v2h-2v-2h-2Z" />
      {initial('ই', 28, 45, 20, true)}
    </>
  );
}

function Russia() {
  const onion = 'M-8 0C-22-11-11-23 0-32C11-23 22-11 8 0Z';
  const sparkle = 'M0-6L1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6Z';
  return (
    <>
      <path d="M8 223V85a77 77 0 0 1 154 0V223Z" fill="none" stroke="white" strokeWidth="5" />
      {ink('M16 142h138v22H16ZM21 150V118h14v32ZM46 150V95h18v55ZM76 150V98h18v52ZM106 150V99h18v51ZM135 150V114h14v36Z')}
      {ink('M18 116h20v6H18ZM43 91h24v6H43ZM103 95h24v6h-24ZM132 112h20v6h-20ZM72 100L85 50 98 100Z')}
      {at(55, 93, 1, <>{ink(onion)}{line('M-9-7Q-3-14-1-25M-1-5Q6-13 4-21M7-5Q11-9 10-14', 2.4, true)}</>)}
      {at(115, 97, 1, <>{ink(onion)}{line('M-10-9l5-5 5 5 5-5 5 5M-6-19l3-3 3 3 3-3 3 3', 2.4, true)}</>)}
      {at(28, 118, 0.8, <>{ink(onion)}{line('M0-5v-20M-7-6Q-10-12-5-21M7-6Q10-12 5-21', 3, true)}</>)}
      {at(
        142,
        114,
        0.8,
        <>
          {ink(onion)}
          {dot(-5.5, -10, 2.4, true)}
          {dot(5.5, -10, 2.4, true)}
          {dot(0, -18, 2.4, true)}
        </>,
      )}
      {at(85, 54, 0.56, ink(onion))}
      {line('M85 38V28M55 62V54M115 66V58M28 93.5V87M142 89.5V83', 2.6)}
      {dot(85, 26, 2.6)}
      {dot(55, 52, 2.6)}
      {dot(115, 56, 2.6)}
      {dot(28, 85, 2.6)}
      {dot(142, 81, 2.6)}
      {line('M85 70v24', 2.4, true)}
      {cut('M52.5 117v-10q2.5-3 5 0v10ZM112.5 120v-10q2.5-3 5 0v10ZM82.5 124v-11q2.5-3 5 0v11Z')}
      {repeat(8, (i) => at(24 + i * 16.4, 160, 1, cut('M0 0v-8q3.5-4 7 0v8Z')))}
      {at(40, 46, 1, ink(sparkle))}
      {at(128, 42, 1, ink(sparkle))}
      {dot(62, 30, 2)}
      {dot(110, 28, 2)}
      {dot(24, 70, 2)}
      {dot(147, 64, 2)}
      {dot(100, 62, 2)}
      {stampLabel('রাশিয়া', 85, 197, 26, 'Wide')}
      {stampLabel('MOSCOW', 85, 216, 14)}
      {line('M20 211h22M128 211h22', 3)}
    </>
  );
}

function PixelRussia() {
  return (
    <>
      <path d="M23 2h4v6h2v4h4v4h4v4h4v10h-2v4h-4v4h6v4h-2v26H11V42H9v-4h6v-4h-4v-4H9V20h4v-4h4v-4h4V8h2Z" />
      <path
        fill={paper}
        d="M13 30v-2h4v-4h4v-4h4v-4h4v2h-2v4h-4v4h-4v4ZM22 34v-2h4v-4h4v-4h4v-4h4v2h-2v4h-4v4h-4v4Z"
      />
      {initial('র', 25, 55, 20, true)}
    </>
  );
}

function Nigeria() {
  return (
    <>
      <path d="M56 8H154L204 95 154 182H56L6 95Z" fill="none" stroke="white" strokeWidth="5" strokeLinejoin="round" />
      {stampLabel('LAGOS', 105, 30, 15, 'Wide')}
      <g transform="translate(86 90) rotate(10) scale(.92)">
        {ink('M-28-44C-2-18-2 18-28 44H28C2 18 2-18 28-44Z')}
        <ellipse cy="-44" rx="30" ry="8.5" />
        <ellipse cy="44" rx="30" ry="8.5" />
        {line('M-21-42.5Q0-36 21-42.5M-21 42.5Q0 36 21 42.5', 2.6, true)}
        {line('M-13.5-34Q-6-24-5-14M0-33V-14M13.5-34Q6-24 5-14M-13.5 34Q-6 24-5 14M0 33V14M13.5 34Q6 24 5 14', 2.6, true)}
      </g>
      {line('M144 130L154 84Q158 66 144 62', 5)}
      {dot(142, 63, 5)}
      {line('M56 40l-7-6M52 51l-9-1M64 33l-3-8', 3)}
      {stampLabel('নাইজেরিয়া', 105, 166, 19)}
    </>
  );
}

function PixelNigeria() {
  return (
    <>
      <path d="M4 4h32v6h-2v6h-4v6h-4v6h-2v6h2v6h4v6h4v6h2v6H4v-6h2v-6h4v-6h4v-6h2v-6h-2v-6h-4v-6H6v-6H4Z" />
      <path
        fill={paper}
        d="M19 12h2v14h-2ZM19 36h2v14h-2ZM12 12h2v4h2v6h-2v-4h-2ZM28 12h-2v4h-2v6h2v-4h2ZM12 50h2v-4h2v-6h-2v4h-2ZM28 50h-2v-4h-2v-6h2v4h2Z"
      />
      <path d="M46 28V10h2V6h2V4h8v4h-6v2h-2v18Z" />
      {initial('ন', 50, 44, 18)}
    </>
  );
}

function Pakistan() {
  const sparkle = 'M0-6L1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6Z';
  return (
    <>
      <rect x="4.5" y="4.5" width="231" height="151" rx="22" fill="none" stroke="white" strokeWidth="5" />
      {ink('M30 90V42h88V24Q152 12 198 32l-4 11Q180 38 176 44L190 66h14Q216 66 216 78v12Z')}
      {repeat(7, (i) => dot(38 + i * 12, 42, 4))}
      {dot(74, 100, 17.5, true)}
      {dot(182, 100, 17.5, true)}
      {dot(74, 100, 14)}
      {dot(182, 100, 14)}
      {dot(74, 100, 7, true)}
      {dot(182, 100, 7, true)}
      {dot(74, 100, 3.5)}
      {dot(182, 100, 3.5)}
      {cut('M158 48h16l10 16h-26Z')}
      {repeat(12, (i) => at(36 + i * 9.5, 54, 1, cut('M0 0l3.5-6 3.5 6Z')))}
      {repeat(2, (j) =>
        at(
          52 + j * 76,
          70,
          1,
          repeat(8, (i) => <ellipse cy="-7.5" rx="2.4" ry="5.5" fill="black" transform={`rotate(${i * 45})`} />),
        ),
      )}
      {cut('M90 57L100 70 90 83 80 70Z')}
      {ink('M90 64L94.6 70 90 76 85.4 70Z')}
      {line('M71 58v20M109 58v24', 2.4, true)}
      {repeat(4, (i) => dot(130 + i * 14, [32, 29, 29, 31][i], 2.2, true))}
      {dot(185, 35, 2.2, true)}
      {dot(209, 75, 2.6, true)}
      {line('M196 73v11', 2.4, true)}
      {[36, 45, 54, 98, 107, 116, 125, 134, 143, 152, 205].map((x) => (
        <g key={x}>
          {line(`M${x} 88v10`, 2.4)}
          {dot(x, 100, 2.6)}
        </g>
      ))}
      {line('M22 119.5h40m8 0h100m8 0h40', 3)}
      {at(52, 22, 1, ink(sparkle))}
      {at(88, 20, 0.8, ink(sparkle))}
      {dot(70, 26, 2)}
      {dot(32, 28, 2)}
      {at(214, 50, 0.9, ink(sparkle))}
      {stampLabel('PAKISTAN', 120, 146, 21, 'Wide')}
      {ink('M22 134l4.5 5-4.5 5-4.5-5ZM218 134l4.5 5-4.5 5-4.5-5Z')}
    </>
  );
}

function PixelPakistan() {
  const wheel = 'M2 0h8v2h2v8h-2v2H2v-2H0V2h2Z';
  return (
    <>
      <path d="M2 14h34V6h4V4h14v2h4v2h4v4h-6v2h2v12h10v6h2v8H2ZM4 10h4v5H4ZM12 10h4v5h-4ZM20 10h4v5h-4ZM28 10h4v5h-4ZM25 39h3v7h-3ZM31 39h3v7h-3ZM37 39h3v7h-3Z" />
      <path fill={paper} d="M47 17h8v8h-8Z" />
      <path d={wheel} transform="translate(8 44)" />
      <path d={wheel} transform="translate(50 44)" />
      {initial('প', 23, 27, 20, true)}
    </>
  );
}

function Mexico() {
  return (
    <>
      <path d="M24 6H176V24H194V176H176V194H24V176H6V24H24Z" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('YUCATAN', 100, 28, 14)}
      {dot(160, 58, 11)}
      {repeat(8, (i) => at(160, 58, 1, line('M0-15.5v-5', 3), i * 45))}
      {ink(
        'M50 153v-13h9.5v-12h9.5v-12h9.5v-12h9.5v-12h9.5v-12h4.5v-14h-2.5v-4h25v4h-2.5v14h4.5v12h9.5v12h9.5v12h9.5v12h9.5v12h9.5v13ZM20 152h160v6H20Z',
      )}
      {cut('M108.5 80v-9h7v9Z')}
      {line('M106 87v59M118 87v59', 2.6, true)}
      {line('M40 154V79m0 37q-20 0-20-15v-5M40 116q19 0 19-16v-8', 10)}
      {line('M40 148V84M20 108v-8M59 106V96', 2.4, true)}
      {stampLabel('MEXICO', 100, 182, 22, 'Wide')}
    </>
  );
}

function PixelMexico() {
  return (
    <>
      <path d="M8 14h6v14h2v-8h4v12h-6v26H8V36H2V24h4v8h2Z" />
      <path d="M36 6h16v4h-2v12h6v12h6v12h6v12H20V46h6V34h6V22h6V10h-2Z" />
      <path fill={paper} d="M42 15h4v7h-4Z" />
      {initial('ম', 44, 40, 18, true)}
    </>
  );
}

function Philippines() {
  return (
    <>
      {line('M28 23h120M28 23v8M58 23v8M88 23v8M118 23v8M148 23v8', 3)}
      {ink('M16 92V46h-4V34q0-4 4-4h150l22 10v6h-12l8 20h26q10 0 10 10v16ZM8 85h10v7H8ZM218 84h8v8h-8Z')}
      {dot(62, 98, 17.5, true)}
      {dot(190, 98, 17.5, true)}
      {dot(62, 98, 14)}
      {dot(190, 98, 14)}
      {dot(62, 98, 6.5, true)}
      {dot(190, 98, 6.5, true)}
      {dot(62, 98, 3)}
      {dot(190, 98, 3)}
      {repeat(5, (i) => (
        <rect x={24 + i * 28} y="50" width="22" height="17" rx="2" fill="black" />
      ))}
      {cut('M164 50h8l6.5 16H164Z')}
      {line('M23 76h133', 2.4, true)}
      {[30, 96, 112, 128, 144].map((x) => (
        <path key={x} d={`M${x} 80l5 4-5 4-5-4Z`} fill="black" />
      ))}
      {dot(212, 76, 3, true)}
      {line('M196 68V46M204 68V54M212 68V60', 2.6)}
      {dot(196, 45, 2.8)}
      {dot(204, 53, 2.8)}
      {dot(212, 59, 2.8)}
      {line('M10 118h220', 3.5)}
      {stampLabel('ফিলিপাইন', 120, 150, 24, 'Wide')}
      {stampLabel('MANILA', 120, 169, 14, 'Wide')}
      {line('M30 164h36M174 164h36', 3)}
    </>
  );
}

function PixelPhilippines() {
  const wheel = 'M2 0h8v2h2v8h-2v2H2v-2H0V2h2Z';
  return (
    <>
      <path d="M2 4h56v6h-2v10h22v4h2v8H4V10H2Z" />
      <path fill={paper} d="M8 12h8v8H8ZM20 12h8v8h-8ZM32 12h8v8h-8ZM44 12h8v8h-8ZM8 24h44v2H8ZM72 24h3v3h-3Z" />
      <path d={wheel} transform="translate(12 35)" />
      <path d={wheel} transform="translate(60 35)" />
      {initial('ফ', 70, 10, 16)}
    </>
  );
}

function Vietnam() {
  const junk =
    'M44 136Q78 150 118 132L110 150H54ZM78 86Q90 86 96 96Q104 100 105 111Q110 118 108 128L81 131V144H78ZM113 100Q121 101 124 110Q129 116 128 124L116 126V137H113ZM52 104Q60 105 63 113Q68 119 67 127L55 129V141H52Z';
  return (
    <>
      <ellipse cx="80" cy="112.5" rx="75" ry="107.5" fill="none" stroke="white" strokeWidth="5" />
      {ink('M16 112Q14 84 24 64Q28 44 38 46Q47 40 50 60Q58 86 56 112Z')}
      {ink('M94 112Q92 88 100 72Q103 54 112 56Q120 52 122 68Q130 90 128 112Z')}
      {ink('M133 112q0-14 5.5-18 5.5 4 5.5 18Z')}
      {line('M29 70q-4 14-3 32M41 58q5 20 3 44M108 70q-3 12-2 20M117 66q4 12 3 22', 2.4, true)}
      {dot(76, 56, 10)}
      <path d={junk} fill="black" stroke="black" strokeWidth="7" strokeLinejoin="round" />
      {ink(junk)}
      {line('M82 98l12 2M82 109l20 3M82 120l23 3M116 109l6 1M116 118l9 1M55 113l6 1M55 121l9 1', 2.4, true)}
      {line('M12 118h30M136 118h12M34 157h22m8 0h40m8 0h14', 3)}
      {stampLabel('ভিয়েতনাম', 80, 181, 19)}
      {stampLabel('HA LONG', 80, 201, 13, 'Condensed')}
    </>
  );
}

function PixelVietnam() {
  return (
    <>
      <path d="M10 6h10v4h4v6h4v10h2v30H2V30h2V18h2v-8h4ZM2 60h56v3H2ZM48 6h6v2h2v6h-2v2h-6v-2h-2V8h2Z" />
      <path d="M34 50h24v2h-2v2h-2v2H38v-2h-2v-2h-2ZM42 22h2v2h4v4h4v6h2v12H44v5h-2Z" />
      <path fill={paper} d="M46 30h3v2h-3ZM46 36h5v2h-5ZM46 41h5v2h-5Z" />
      {initial('ভ', 16, 40, 18, true)}
    </>
  );
}

const horse = 'M0 0V-9Q-1-15-7-16L-9-19-10-15-14-11-12-8-8-10-7 0Z';

function Germany() {
  const team = (
    <>
      {at(114, 34, 0.85, ink(horse))}
      {at(104, 34, 0.85, ink(horse))}
    </>
  );
  return (
    <>
      {ink('M6 5h224v7H6ZM6 150h224v7H6Z')}
      <g transform="translate(0 4)">
        {ink(
          'M45 114h146v6H45ZM47 50h142v13H47ZM64 40h108v11H64ZM86 33h64v8H86ZM51 62h9v53h-9ZM75 62h9v53h-9ZM99 62h9v53h-9ZM128 62h9v53h-9ZM152 62h9v53h-9ZM176 62h9v53h-9Z',
        )}
        {line('M54 56h128', 2.4, true)}
        {team}
        <g transform="translate(236 0) scale(-1 1)">{team}</g>
        {ink('M113 35l3-17h4l3 17ZM127 12l3 3.5-3 3.5-3-3.5Z')}
        {dot(118, 16.5, 2.8)}
        {line('M123 30L127 16', 2.8)}
      </g>
      {stampLabel('BERLIN', 34, 37, 15, 'Condensed')}
      {stampLabel('1791', 202, 37, 15, 'Condensed')}
      {stampLabel('GERMANY', 118, 145, 21, 'Wide')}
    </>
  );
}

function PixelGermany() {
  return (
    <>
      <path d="M3 16h11v-4h8V8h2V6h6v6h2V2h4v10h2V6h6v2h2v4h8v4h11v22h-7v16h9v4H1v-4h9V38H3ZM14 38v16h4V38ZM25 38v16h4V38ZM36 38v16h4V38ZM47 38v16h4V38Z" fillRule="evenodd" />
      {initial('জ', 34, 27, 16, true)}
    </>
  );
}

export const regular = {
  CN: [200, 200, China],
  US: [160, 235, UnitedStates],
  ID: [230, 160, Indonesia],
  RU: [170, 230, Russia],
  NG: [210, 190, Nigeria],
  PK: [240, 160, Pakistan],
  MX: [200, 200, Mexico],
  PH: [240, 176, Philippines],
  VN: [160, 225, Vietnam],
  DE: [236, 162, Germany],
} satisfies Record<string, Regular>;

export const small = {
  CN: (
    <>
      <circle cx="44" cy="13" r="10" />
      <circle cx="84" cy="13" r="10" />
      <circle cx="64" cy="33" r="26" />
      <circle cx="64" cy="33" r="21.5" fill={paper} />
      <ellipse cx="54" cy="31" rx="6" ry="8" transform="rotate(25 54 31)" />
      <ellipse cx="74" cy="31" rx="6" ry="8" transform="rotate(-25 74 31)" />
      <circle cx="55" cy="30" r="2.2" fill={paper} />
      <circle cx="73" cy="30" r="2.2" fill={paper} />
      <ellipse cx="64" cy="43" rx="5" ry="3.5" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(128 0) scale(-1 1)' : undefined}>
          <path d="M17 60V46M17 42.5V28M17 24.5V7" fill="none" stroke="currentColor" strokeWidth="5.5" />
          <path d="M18 23Q21 13 31 10Q29 20 18 23ZM16 41Q6 37 4 26Q13 30 16 41Z" />
        </g>
      ))}
    </>
  ),
  US: {
    art: (
      <>
        <path d="M40 60Q42 46 62 43V34H78V43Q98 46 100 60Z" />
        <circle cx="70" cy="30" r="10" />
        {[-75, -50, -25, 0, 25, 50, 75].map((a) => (
          <path key={a} d="M-3-8L0-23 3-8Z" transform={`translate(70 30) rotate(${a})`} />
        ))}
        <path d="M61 27Q70 21 79 27" fill="none" stroke={paper} strokeWidth="3" />
        <path d="M46 54L22 23" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        <path d="M11 16h22l-4 9H15ZM22 13Q13 9 18 1Q21 6 24 1Q31 8 22 13Z" />
        <path d={star} transform="translate(111 22)" />
        <path d={star} transform="translate(103 45) scale(.6)" />
      </>
    ),
    bar: true,
  },
  ID: (
    <>
      <path d="M3 54h122v6H3ZM84 55L101 20h8L125 55Z" />
      <circle cx="106" cy="10" r="5" />
      <circle cx="114" cy="7.5" r="4.5" />
      <g transform="translate(20 55) scale(.62)">
        <Stupa rows={1} hole={paper} />
      </g>
      <g transform="translate(60 55) scale(.95)">
        <Stupa hole={paper} />
      </g>
    </>
  ),
  RU: (
    <>
      <path d="M12 53h104v7H12ZM26 54V38h18v16ZM84 54V38h18v16ZM56 54V25h16v29Z" />
      <path transform="translate(35 40)" d="M-8 0C-22-11-11-23 0-32C11-23 22-11 8 0Z" />
      <path transform="translate(93 40)" d="M-8 0C-22-11-11-23 0-32C11-23 22-11 8 0Z" />
      <path transform="translate(64 27)" d="M-6 0C-17-9-8-19 0-25C8-19 17-9 6 0Z" />
      <path d="M35 10V4M93 10V4" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <path
        d="M27 33Q33 26 35 15M36 35Q43 27 40 19M84 31l4.5-5 4.5 5 4.5-5 4.5 5M88.5 20l4.5-4 4.5 4M64 22V11"
        fill="none"
        stroke={paper}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path fill={paper} d="M33 43h4v7h-4ZM91 43h4v7h-4ZM62 34h4v12h-4Z" />
    </>
  ),
  NG: {
    art: (
      <>
        <g transform="translate(56 31) rotate(-18)">
          <path
            d="M-14-22C-3-9-3 9-14 22M-5-22C-1.5-9-1.5 9-5 22M5-22C1.5-9 1.5 9 5 22M14-22C3-9 3 9 14 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
          />
          <ellipse cy="-22" rx="17" ry="5.5" />
          <ellipse cy="22" rx="17" ry="5.5" />
          <path d="M-7.5-4.5h15v9h-15Z" />
        </g>
        <path
          d="M92 58L100 26Q103 12 92 9M24 10l-7-4M22 20l-9-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="91" cy="10" r="4.5" />
      </>
    ),
    bar: true,
  },
  PK: (
    <>
      <path d="M8 46V16h54V6Q84 0 108 12l-3 7Q98 16 94 20l8 14h8Q120 34 120 42v4Z" />
      {[14, 24, 34, 44, 54].map((x) => (
        <circle key={x} cx={x} cy="16" r="3.5" />
      ))}
      <circle cx="34" cy="49" r="13" fill={paper} />
      <circle cx="98" cy="49" r="13" fill={paper} />
      <circle cx="34" cy="49" r="10" />
      <circle cx="98" cy="49" r="10" />
      <path fill={paper} d="M80 22h9l6 11H80ZM20 18.5l5 6.5-5 6.5-5-6.5ZM37 18.5l5 6.5-5 6.5-5-6.5ZM54 18.5l5 6.5-5 6.5-5-6.5Z" />
      <circle cx="34" cy="49" r="4" fill={paper} />
      <circle cx="98" cy="49" r="4" fill={paper} />
      {[54, 62, 70, 78].map((x) => (
        <g key={x}>
          <path d={`M${x} 45v8`} fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx={x} cy="55" r="2.5" />
        </g>
      ))}
    </>
  ),
  MX: (
    <>
      <path d="M6 55h116v5H6ZM30 56v-9h8v-8h8v-8h8v-8h8v-8h5V6h-2V3h18v3h-2v9h5v8h8v8h8v8h8v8h8v9Z" />
      <path d="M70 20V51M78 20V51" fill="none" stroke={paper} strokeWidth="3" />
      <path fill={paper} d="M72 9h4v6h-4Z" />
      <path
        d="M17 55V20M17 44q-9 0-9-8v-6M17 38q9 0 9-8v-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </>
  ),
  PH: (
    <>
      <path d="M6 48V22H4v-8q0-3 3-3h78l14 6v5h-7l5 11h14q7 0 7 7v8Z" />
      <path d="M14 6h56M14 6v6M42 6v6M70 6v6M106 34V18M114 34V26" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="106" cy="17" r="2.8" />
      <circle cx="114" cy="25" r="2.8" />
      <circle cx="30" cy="49" r="13" fill={paper} />
      <circle cx="100" cy="49" r="13" fill={paper} />
      <circle cx="30" cy="49" r="10" />
      <circle cx="100" cy="49" r="10" />
      <circle cx="30" cy="49" r="4" fill={paper} />
      <circle cx="100" cy="49" r="4" fill={paper} />
      <path fill={paper} d="M11 25h12v10H11ZM27 25h12v10H27ZM43 25h12v10H43ZM59 25h12v10H59ZM76 25h11l4.5 10H76ZM46 39.5h38v3H46Z" />
    </>
  ),
  VN: (
    <>
      <path d="M8 52Q6 30 14 16Q18 4 26 6Q33 2 35 14Q42 32 40 52ZM92 52Q90 36 96 24Q99 12 106 14Q112 10 114 22Q121 36 119 52Z" />
      <path d="M46 46Q64 54 86 44L81 55H52ZM64 10Q76 12 80 24Q85 32 84 40L67 43V50H64ZM50 26Q57 27 59 33Q62 37 61 40L53 42V48H50Z" />
      <path d="M68 22h7M68 31h11" fill="none" stroke={paper} strokeWidth="3" />
      <path d="M4 57h36M92 57h32" fill="none" stroke="currentColor" strokeWidth="3.5" />
    </>
  ),
  DE: (
    <>
      <path d="M8 54h112v6H8ZM10 20h108v10H10ZM26 13h76v8H26ZM13 29h8v26h-8ZM31 29h8v26h-8ZM49 29h8v26h-8ZM71 29h8v26h-8ZM89 29h8v26h-8ZM107 29h8v26h-8Z" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(128 0) scale(-1 1)' : undefined}>
          <path d={horse} transform="translate(60 15) scale(.7)" />
          <path d={horse} transform="translate(51 15) scale(.7)" />
        </g>
      ))}
      <path d="M58 14l3.5-12h5L70 14Z" />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  CN: [60, 70, PixelChina],
  US: [66, 64, PixelUnitedStates],
  ID: [56, 68, PixelIndonesia],
  RU: [50, 70, PixelRussia],
  NG: [62, 62, PixelNigeria],
  PK: [72, 58, PixelPakistan],
  MX: [70, 60, PixelMexico],
  PH: [84, 50, PixelPhilippines],
  VN: [60, 65, PixelVietnam],
  DE: [68, 60, PixelGermany],
} satisfies Record<string, Compact>;
