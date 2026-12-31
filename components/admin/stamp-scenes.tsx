import { useId } from 'react';
import { InitialGlyph } from './world-stamps/initial';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { stampFont } from './bangla-lettering';
import { compacts } from './souvenirs';
import { CompactFrame } from './souvenirs/frames';

const repeat = (count: number, draw: (n: number) => React.ReactNode) =>
  Array.from({ length: count }, (_, n) => draw(n));

// Bengali initials on a common pixel grid. Only the letter bodies print on the die.
const letters = {
  JP: [
    // জ
    '.....#####',
    '.....##.###',
    '....###..###',
    '###.##....####',
    '###.##..#..####',
    '###.######..##',
    '.##..#####..##',
    '.##.....##.###',
    '.###...###.###',
    '..###.###..###',
    '..#######...##',
    '....####....###',
    '.............##',
  ],
  BD: [
    // ব
    '........###',
    '......####',
    '....######',
    '...####.##',
    '..###...##',
    '.###....##',
    '.####...##',
    '.#####..##',
    '....###.##',
    '.....#####',
    '......####',
    '.......###',
    '........##',
  ],
  DK: [
    // ড
    '.....##',
    '.....##',
    '.....##',
    '.....##....#',
    '.##..##...###',
    '###..###.####',
    '.##..########',
    '.###..####.##',
    '.###.......##',
    '..###.....###',
    '...###..####',
    '....#######',
    '.....#####',
  ],
  NL: [
    // ন
    '.......###',
    '........##',
    '........##',
    '...###..##',
    '..########',
    '.#########',
    '###...####',
    '####...###',
    '.###...###',
    '.###....##',
    '........##',
    '........##',
    '........#',
  ],
  IN: [
    // ভ
    '.....###',
    '###..####..###',
    '###..####..###',
    '.##..#########',
    '.##...########',
    '.###....#...##',
    '..##.......###',
    '..###.....###',
    '...####..####',
    '....########',
    '......####',
  ],
  FR: [
    // ফ
    '.####',
    '..####',
    '....###.#####',
    '....###.#######',
    '..#####.###.###',
    '.####...###.###',
    '####....#######',
    '######..#######',
    '..#####.###.##',
    '....#######',
    '......#####',
    '.......####',
    '........##',
  ],
};

export function Letter({ code, x, y, size }: { code: keyof typeof letters; x: number; y: number; size: number }) {
  const rows = letters[code];
  const w = Math.max(...rows.map(row=>row.length));
  const scale = size / Math.max(w, rows.length);
  const d = rows
    .map((row, i) =>
      Array.from(row.matchAll(/#+/g), (run) => `M${run.index} ${i}h${run[0].length}v1H${run.index}z`).join(
        '',
      ),
    )
    .join('');
  return (
    <path
      stroke="none"
      fill="currentColor"
      transform={`translate(${x + (size - w * scale) / 2} ${y + (size - rows.length * scale) / 2}) scale(${scale})`}
      d={d}
    />
  );
}

function Name({ code, x, y, size = 17 }: { code: string; x: number; y: number; size?: number }) {
  return (
    <text
      lang="bn"
      x={x}
      y={y}
      textAnchor="middle"
      fill="currentColor"
      stroke="none"
      style={{ fontFamily: stampFont(), fontWeight: 400, fontSize: size }}
    >
      {stampFor(code)?.bn}
    </text>
  );
}

function Sun({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="currentColor" stroke="none" />
      {repeat(32, (i) => (
        <path key={i} transform={`rotate(${i * 11.25})`} d={`M0 ${r + 2}v${i % 2 ? 3 : 6}`} />
      ))}
    </g>
  );
}

function Fuji() {
  const id = useId();
  return (
    <>
      <circle cx="90" cy="90" r="87" strokeWidth="3" />
      <circle cx="90" cy="90" r="83" strokeWidth=".9" />
      <circle cx="90" cy="90" r="64" strokeWidth="2" />
      <path id={id} d="M20 90a70 70 0 0 1 140 0" stroke="none" />
      <path id={id + 'b'} d="M10 90a80 80 0 0 0 160 0" stroke="none" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        style={{ fontFamily: "'Geist Pixel', monospace", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}
      >
        <text>
          <textPath href={'#' + id} startOffset="50%">
            ★ JAPAN • FUJI ★
          </textPath>
        </text>
        <text>
          <textPath href={'#' + id + 'b'} startOffset="50%">
            JP • 25 XII 2026
          </textPath>
        </text>
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${90 + side * 74} 90)`}>
          {repeat(5, (i) => (
            <ellipse
              key={i}
              transform={`rotate(${i * 72})`}
              cy="-4"
              rx="2.2"
              ry="3.2"
              fill="currentColor"
              stroke="none"
            />
          ))}
        </g>
      ))}
      <clipPath id={id + 'c'}>
        <circle cx="90" cy="90" r="63" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        <Sun x={119} y={58} r={13} />
        <path d="M24 64h25l9-4H38m-9-5h19m51-17h14M28 75h14m-18 7h15M126 78h36m-21-5h13" />
        <path d="M19 97Q61 75 78 49l16 1q17 22 65 43l-3 5H20Z" fill="var(--stock)" strokeWidth="2.5" />
        <path
          d="M29 93l35-22-9 12 20-18-6 14 14-21-3 16 8-8 9 10-4-15 17 18-3-7 32 19-28-10 6 6-24-11 13 13-21-14-17 13 3-7-16 10 5-7Z"
          fill="currentColor"
          stroke="none"
        />
        <path
          d="M13 95q11-8 16-5 5-7 10-1 6-5 12 2 7-5 11 1t12-1q10-6 16 1 9-6 16-2 9-9 18 0 7-9 14-3 10-9 20-1v11H13Z"
          fill="currentColor"
        />
        <path d="M22 117h136M26 121h128M41 126h22m54 0h24" strokeWidth="2" />
        {repeat(3, (i) => (
          <g key={i} transform={`translate(${25 + i * 41} 96)`}>
            <rect width="38" height="18" rx="3" fill="var(--stock)" strokeWidth="2" />
            <path d="M0 13h38M5 18v2m26-2v2" strokeWidth="2" />
            {repeat(5, (j) => (
              <rect key={j} x={3 + 7 * j} y="4" width="4" height="6" fill="currentColor" stroke="none" />
            ))}
          </g>
        ))}
        <Name code="JP" x={90} y={141} size={19} />
        <Letter code="JP" x={74} y={30} size={16} />
      </g>
    </>
  );
}

function River() {
  return (
    <>
      <rect x="3" y="3" width="234" height="145" rx="15" strokeWidth="4" />
      <rect x="9" y="9" width="222" height="133" rx="10" strokeWidth="1.2" />
      <path d="M10 109h220" strokeWidth="3" />
      <Sun x={175} y={48} r={17} />
      <path d="M133 27q6-3 10 3 3-6 10-6m-15 15q5-2 8 2 2-4 7-4M66 21q4-1 7 3 5-4 9-3M153 74h76M15 74h63" />
      <path
        d="M11 72q8-11 14-4 7-7 13-3l11-8 11 9q6-2 10 3 11-2 19 5H11Zm166 1 12-6 8 1 6-6 9 6q7-6 18-4v9Z"
        fill="currentColor"
      />
      {[
        [36, 36, 1],
        [60, 46, 0.65],
        [211, 42, 0.78],
      ].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-9 39Q-8 20 0 0Q-4 17-4 39Z" fill="currentColor" />
          {[-110, -66, -28, 32, 72, 115].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 0Q-2-17 19-19L10-15l-1 4-2-1-2 6Z"
              fill="currentColor"
            />
          ))}
        </g>
      ))}
      {repeat(6, (i) => (
        <path
          key={i}
          transform={`translate(${(i % 2) * 6} ${79 + i * 5})`}
          d="M14 0h17m4 0h6m4 0h10m112 0h12m4 0h17m5 0h15"
          strokeWidth={i % 2 ? 2 : 1}
        />
      ))}
      <path
        d="M107 13l6 73M108 19L57 83M108 19l56 65M108 18l16-3-4 4 5 2-16 2Z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <path d="M103 24Q80 38 68 72l38-5Q98 48 103 24Z" fill="currentColor" />
      <path d="M101 31Q92 43 80 66m18-27L87 64m11-17-5 15" stroke="var(--stock)" />
      <path d="M114 25q26 16 41 47l-40-7Z" strokeWidth="2" />
      {repeat(7, (i) => (
        <path key={i} d={`M${118 + i * 4} ${34 + i * 4.5}l${i * 0.6} ${29 - i * 3.8}`} />
      ))}
      <path d="M46 76Q106 95 175 76L152 94H66Z" fill="currentColor" strokeWidth="2" />
      <path d="M61 84q48 12 99-1" stroke="var(--stock)" />
      <path d="M68 98h68m4 0h13m-69 5h24m6 0h19" strokeWidth="2" />
      <Name code="BD" x={64} y={134} size={21} />
      <path d="M120 114v23M191 114v23" />
      <Letter code="BD" x={199} y={114} size={23} />
      <text
        x="155"
        y="124"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: "'Geist Pixel', monospace", fontSize: 10 }}
      >
        PADMA
        <tspan x="155" dy="11">
          BD • 26
        </tspan>
      </text>
    </>
  );
}

function Harbour() {
  const id = useId();
  return (
    <>
      <path d="M85 4 165 49V148L85 194 5 148V49Z" strokeWidth="4" />
      <path d="M85 11 159 53V144L85 187 11 144V53Z" />
      <clipPath id={id}>
        <path d="M85 11 159 53V144L85 187 11 144V53Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M11 118h148M12 122h146" strokeWidth="2" />
        <Name code="DK" x={85} y={55} size={18} />
        <path d="M65 34h40M75 29h20M50 61h70" strokeWidth="2" />
        {repeat(7, (i) => (
          <g
            key={i}
            transform={`translate(${i * 23 + 5} 118) scale(1 ${[1.1, 0.9, 0.82, 1, 0.76, 1, 1.18][i]})`}
          >
            <path
              d="M2-46v-11h4v11M0 0v-44l11-11 11 11V0Z"
              fill={i % 2 ? 'currentColor' : 'var(--stock)'}
              strokeWidth="2"
            />
            <path d="M-1-44l12-12 12 12" strokeWidth="3" />
            <g fill={i % 2 ? 'var(--stock)' : 'currentColor'} stroke="none">
              <circle cx="11" cy="-46" r="2.5" />
              {repeat(9, (j) => (
                <rect key={j} x={3 + 6 * (j % 3)} y={-39 + Math.floor(j / 3) * 11} width="3.6" height="7" />
              ))}
              <path d="M4 0v-9h6v9m3-8h6v5h-6Z" />
            </g>
          </g>
        ))}
        {repeat(5, (i) => (
          <path
            key={i}
            d={`M${9 + (i % 2) * 7} ${128 + i * 4}h15m4 0h21m5 0h7m52 0h13m4 0h8m3 0h16`}
            strokeWidth={i % 2 ? 2 : 1}
          />
        ))}
        <path d="M43 125h82l-12 11H57Zm34-3V81l-25 41Zm5-1V86l25 35Z" fill="var(--stock)" strokeWidth="2.5" />
        <path d="M50 130h68M80 79v47" strokeWidth="3" />
        <Letter code="DK" x={70} y={142} size={30} />
      </g>
    </>
  );
}

function Agra() {
  return (
    <>
      <path d="M5 180V74Q5 32 41 20L70 5l29 15q36 12 36 54v106Z" strokeWidth="4" />
      <path d="M11 174V75Q11 36 44 26L70 12l26 14q33 10 33 49v99Z" />
      <Letter code="IN" x={58} y={20} size={24} />
      <path d="M21 132h98m-98 5h98M12 143h117" strokeWidth="3" />
      <path d="M51 92C39 72 66 66 70 56 74 66 101 72 89 92ZM70 56V49m-4-3q4 6 8 0" strokeWidth="2.3" />
      <path d="M58 90q-4-10 9-24M64 90q-2-9 5-24m6 24q1-11-3-24m10 24q3-10-8-24" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(70 0) scale(${s} 1)`}>
          <path d="M44 130l3-59h6l3 59Zm1-63q-2-4 5-12 7 8 5 12ZM50 56v-7" fill="currentColor" />
          <path d="M44 70h12M43 89h14m-15 19h16" strokeWidth="3" />
          <path d="M14 130V96h24v34M22 96V85h13v11m-14-12q-1-5 7-12 8 7 8 12Z" strokeWidth="2" />
          <path d="M21 110v-6l3-3 3 3v6ZM30 110v-6l3-3 3 3v6ZM23 128v-10l5-4 5 4v10Z" fill="currentColor" />
        </g>
      ))}
      <path d="M54 131V92h32v39M50 92h40" strokeWidth="3" />
      <path d="M60 130v-16q0-7 10-13 10 6 10 13v16Z" fill="currentColor" />
      <path d="M66 130v-11l4-5 4 5v11" stroke="var(--stock)" strokeWidth="2" />
      <Name code="IN" x={70} y={167} size={21} />
      <path d="M20 157h17m66 0h17m-96 5h13m66 0h13" strokeWidth="2" />
    </>
  );
}

function Mill() {
  return (
    <>
      <path d="M3 63a60 60 0 1 1 120 0 60 60 0 1 1-120 0" strokeWidth="4" />
      <path d="M15 90a55 55 0 1 1 96 0M19 93h88" strokeWidth="2" />
      <path d="M39 87 49 43H77L87 87ZM46 42l17-16 17 16Z" fill="currentColor" />
      <path d="M39 66h48m-46 5h44" stroke="var(--stock)" strokeWidth="2" />
      <Letter code="NL" x={53} y={97} size={20} />
      <path d="M59 86V74h8v12M59 62v-7h8v7" fill="var(--stock)" />
      {repeat(4, (i) => (
        <g key={i} transform={`translate(63 45) rotate(${32 + i * 90})`}>
          <path d="M0 0v-38h10v26H0Z" fill="var(--stock)" strokeWidth="3" />
          <path d="M0-33h10M0-28h10M0-23h10M0-18h10" />
        </g>
      ))}
      <circle cx="63" cy="45" r="4" fill="var(--stock)" strokeWidth="2" />
      {[23, 34, 92, 103].map((x) => (
        <path
          key={x}
          transform={`translate(${x} 85)`}
          d="M0 0v-10q-5 0-4-9l4 4 4-4q1 9-4 9m0 8-5-5m5 5 5-5"
          fill="currentColor"
        />
      ))}
      <path d="M16 87h94" strokeWidth="3" />
    </>
  );
}

function Paris() {
  return (
    <>
      <rect x="4" y="4" width="106" height="140" strokeWidth="7" strokeDasharray="5 3" />
      <rect x="11" y="11" width="92" height="126" strokeWidth="2" />
      <Name code="FR" x={57} y={33} size={18} />
      <path d="M15 40h84M15 116h84M57 44v9" strokeWidth="2" />
      <path d="M54 51Q49 93 23 111H40Q57 87 74 111H91Q65 93 60 51Z" strokeWidth="3" />
      <path d="M41 92h32M48 75h18M52 56h10" strokeWidth="4" />
      <path d="M44 94l13-16 13 16m-21-19 8-15 8 15M35 102l8 3m36-3-8 3M17 56h18m-12 5h19m27 6h28m-15 5h14" />
      <text
        x="57"
        y="131"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: "'Geist Pixel', monospace", fontSize: 12, letterSpacing: 2 }}
      >
        FR • 26
      </text>
    </>
  );
}

function Chop({ code }: { code: keyof typeof letters }) {
  return (
    <>
      <rect x="2" y="2" width="56" height="56" rx="8" strokeWidth="3" />
      <rect x="6" y="6" width="48" height="48" rx="4" fill="currentColor" />
      <g style={{ color: 'var(--stock)' }}>
        <Letter code={code} x={12} y={12} size={36} />
      </g>
    </>
  );
}

export const scenes = {
  JP: { width: 180, height: 180, draw: Fuji, title: 'Train below Mount Fuji' },
  BD: { width: 240, height: 151, draw: River, title: 'Sailboat on the Padma' },
  DK: { width: 170, height: 198, draw: Harbour, title: 'Nyhavn harbour' },
  IN: { width: 140, height: 185, draw: Agra, title: 'Taj Mahal' },
  NL: { width: 126, height: 126, draw: Mill, title: 'Windmill and tulips' },
  FR: { width: 114, height: 148, draw: Paris, title: 'Eiffel Tower' },
};

export function Impression({ code, seal = false }: { code: keyof typeof scenes; seal?: boolean }) {
  const { width, height, draw: Scene, title } = scenes[code];
  const label = stampFor(code)?.name + ' • ' + (seal ? 'Bengali seal' : title);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={seal ? '0 0 60 60' : `0 0 ${width} ${height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      style={{ width: '100%', display: 'block', maskImage: 'url(/guestbook/paper.svg)', maskSize: '115px' }}
    >
      <title>{label}</title>
      {seal ? <Chop code={code} /> : <Scene />}
    </svg>
  );
}

// A second set, cut on a square grid like the letters. Each die is drawn
// at its own proportions so the print can range from a ticket to a seal.
function PixelTrain() {
  return (
    <>
      <path d="M12 1h34v3h5v4h4v5h2v32h-2v5h-4v4h-5v3H12v-3H7v-4H3v-5H1V13h2V8h4V4h5Z" />
      <g style={{ color: 'var(--stock)' }} fill="currentColor">
        <Letter code="JP" x={16} y={3} size={18} />
        <path d="M4 28h5v-2h6v-2h7v3h-5v2h-6v2H4Zm30-2v-3h5v-3h4v-3h6v4h3v3h2v6h-3v-3h-5v-3h-4v2Z" />
        <path d="M5 34h43v2h3v2h2v7H5Z" />
        <path d="M9 47h40v2H9Zm6 4h28v2H15Z" />
      </g>
      {repeat(5, (i) => (
        <rect key={i} x={8 + i * 8.5} y="36.5" width="3.5" height="3" />
      ))}
      <path d="M5 42h48v1H5Z" />
    </>
  );
}

function PixelBoat() {
  return (
    <>
      <path fillRule="evenodd" d="M0 0h86v48H0ZM3 3v42h80V3Z" />
      <path d="M6 6h27v36H6Z" />
      <g style={{ color: 'var(--stock)' }}>
        <Letter code="BD" size={23} x={7.5} y={12} />
      </g>
      <path d="M36 31h44v2h-3v2h-4v2H44v-2h-5v-2h-3ZM54 6h2v25h-2ZM56 6h8v3h-8Z" />
      {repeat(7, (i) => (
        <g key={i}>
          <rect x={48 - 2 * i} y={14 + 2 * i} width={3 + 2 * i} height="2" />
          <rect x={59} y={14 + 2 * i} width={2 + 2 * i} height="2" />
        </g>
      ))}
      <path d="M69 8h2V6h6v2h2v6h-2v2h-6v-2h-2ZM36 6h3v2h4V6h3v2h-2v2h-6V8h-2ZM36 40h8v2h-8Zm11 0h19v2H47Zm22 0h11v2H69Z" />
    </>
  );
}

function PixelHouses() {
  return (
    <>
      <path
        fillRule="evenodd"
        d="M1 22h3v-4h5v-4h5v-4h5V6h5V2h8v4h5v4h5v4h5v4h5v4h3v46H1ZM4 25v40h48V25h-3v-4h-5v-4H39v-4h-5V9h-5V6h-2v3h-5v4h-5v4h-5v4H7v4Z"
      />
      <Letter code="DK" x={20} y={15} size={16} />
      {[34, 40, 35].map((y, i) => (
        <g key={i} transform={`translate(${7 + i * 15} ${y})`}>
          <path d={`M0 0h2v-3h3v-3h2v3h3v3h2v${55 - y}H0Z`} />
          {repeat(6, (j) => (
            <rect
              key={j}
              x={2 + 5 * (j % 2)}
              y={1 + 5 * Math.floor(j / 2)}
              width="3"
              height="3"
              fill="var(--stock)"
            />
          ))}
        </g>
      ))}
      <path d="M7 59h12v2H7Zm15 0h12v2H22Zm15 0h12v2H37Z" />
    </>
  );
}

function PixelTulip() {
  return (
    <>
      <path d="M1 2h5v5h4v4h3V6h4V2h4v4h4v5h3V7h4V2h5v23h-4v4h-4v3h-8v13h-4V32H9v-3H5v-4H1ZM1 34h6v3h5v4h5v6H8v-3H4v-4H1Zm36 0h-6v3h-5v4h-5v6h9v-3h4v-4h3Z" />
      <g style={{ color: 'var(--stock)' }}>
        <Letter code="NL" x={11} y={13} size={16} />
      </g>
    </>
  );
}

function PixelDome() {
  return (
    <>
      <path d="M1 58h56v4H1ZM4 54V24h5v30ZM49 54V24h5v30ZM2 21v-4h2v-4h4v4h2v4ZM48 21v-4h2v-4h4v4h2v4ZM12 31h34v24H12Z" />
      <path d="M15 28V18h3v-5h5V9h4V2h4v7h4v4h5v5h3v10Z" />
      <path d="M20 25v-6h2v-3h3v4h-2v5Z" fill="var(--stock)" />
      <g style={{ color: 'var(--stock)' }}>
        <Letter code="IN" x={19} y={33} size={20} />
      </g>
    </>
  );
}

function PixelTower() {
  return (
    <>
      <path d="M2 3h54v4H2ZM2 59h54v4H2Z" />
      <Letter code="FR" x={3} y={13} size={21} />
      <path d="M34 10h4v9h2v12h3v6h3v6h4v5h5v8H44v-5h-4v-3h-8v3h-4v5H17v-8h5v-5h4v-6h3v-6h3V19h2Z" />
      <path d="M29 36h14v2H29Zm-4 6h22v2H25Z" fill="var(--stock)" />
      <path d="M3 39h15v3H3Zm0 6h10v3H3Zm0 6h7v3H3Z" />
    </>
  );
}

function PixelCup() {
  return <>
    <path d="M3 21h49v4h9v4h3v11h-4v4H49v4h-5v4H11v-4H7v-6H3ZM1 55h57v3h-5v3H6v-3H1Z" />
    <path d="M52 30h7v8h-7Z" fill="var(--stock)" />
    {[13,26,39].map(x=><path key={x} transform={`translate(${x} 1)`} d="M3 0h4v6H4v5h3v6H3v-4H0V4h3Z"/>)}
    <g transform="translate(27 36)" color="var(--stock)"><InitialGlyph name="ই" size={24}/></g>
  </>
}

function PixelPyramid() {
  return <>
    <path d="M0 50h70v4H0ZM8 57h54v3H8ZM32 3h6v5h-6Z"/>
    {repeat(10,i=><rect key={i} x={32-i*3} y={7+i*4} width={6+i*6} height={4.1}/>)}
    <path d="M9 10h4V6h9v4h4v9h-4v4h-9v-4H9Z" transform="translate(44 -3)"/>
    <g transform="translate(35 33)" color="var(--stock)"><InitialGlyph name="ম" size={20}/></g>
  </>
}

function PixelAlps() {
  return <>
    <path d="M1 1h62v55H1Z M5 5v47h54V5Z" fillRule="evenodd"/>
    <path d="M8 8h18v18H8ZM8 49V39h4v-5h5v-4h5v4h4v6h4v-4h5v-5h5v-5h5v5h4v5h4v4h3v9Z"/>
    <path d="M15 11h4v4h4v4h-4v4h-4v-4h-4v-4h4Z" fill="var(--stock)"/>
    <g transform="translate(43.5 15)"><InitialGlyph name="স" size={14}/></g>
  </>
}

function PixelKingfisher() {
  return <>
    <path d="M2 57h8v-6h6v-6h5V34h4V23h5v-5h-3v-5h-4V9h11V5h13v4h5v6h15v3H56v4h-6v14h-6v6h-9v4h29v4H23v5h-9v6H2Z"/>
    <path fill="var(--stock)" d="M41 11h5v5h-5ZM26 40v-6h4v-5h4v-4h5v6h-4v5h-4v4Z"/>
    <g transform="translate(12 19)"><InitialGlyph name="অ" size={21}/></g>
  </>
}

function PixelToucan() {
  return <>
    <path d="M1 26V15h4v-5h6V6h8V2h31v4h7v6h4v24h-5v8h4v7h4v9H54v-5h-6v-7h-8v-4h-5V25Z"/>
    <path fill="var(--stock)" d="M8 20v-4h4v-4h7V8h12v12ZM41 11h10v10H41ZM40 26h6v4h7v5h-8v-4h-5Z"/>
    <path d="M44 14h4v4h-4ZM1 54h32v4H1Z"/>
    <g transform="translate(17 39)"><InitialGlyph name="ব" size={20}/></g>
  </>
}

// The first eleven as first drawn; a redraw in `compacts` replaces its country.
const firstPixels = {
  BR: [65,62,PixelToucan],
  CH: [64,57,PixelAlps],
  AU: [68,63,PixelKingfisher],
  IT: [65,62,PixelCup],
  EG: [71,61,PixelPyramid],
  JP: [58, 58, PixelTrain],
  BD: [86, 48, PixelBoat],
  DK: [56, 70, PixelHouses],
  IN: [58, 64, PixelDome],
  NL: [38, 49, PixelTulip],
  FR: [58, 66, PixelTower],
} as const;
export const pixels = { ...firstPixels, ...compacts } as const;

export function PixelPrint({ code }: { code: keyof typeof pixels }) {
  const [width, height, Drawing] = pixels[code];
  return (
    <CompactFrame code={code} width={width} height={height}>
      <Drawing />
    </CompactFrame>
  );
}
