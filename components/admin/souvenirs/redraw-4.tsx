import { useId, type ReactNode } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

// A paper-filled outline that hides what is behind it, and a strip of paper
// cut around a part that sits in front of another.
const wall = (d: string, w = 2.8) => (
  <path d={d} fill="black" stroke="white" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
);
const halo = (d: string, w = 7) => (
  <path d={d} fill="black" stroke="black" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
);
const front = (d: string, gap = 3.5) => (
  <>
    {halo(d, gap * 2)}
    {ink(d)}
  </>
);
const rig = (d: string, w = 2.8, gap = 3.5) => (
  <>
    {line(d, w + gap * 2, true)}
    {line(d, w)}
  </>
);
const mirror = (width: number, node: ReactNode) => (
  <>
    {node}
    <g transform={`translate(${width} 0) scale(-1 1)`}>{node}</g>
  </>
);
const arch = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}v${w / 2 - h}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`;
const arcText = (id: string, d: string, label: string, size: number, spacing = 1) => (
  <>
    <path id={id} d={d} fill="none" />
    <text textAnchor="middle" style={{ fontFamily: stampFaces.Wide, fontSize: size, letterSpacing: spacing }}>
      <textPath href={'#' + id} startOffset="50%">
        {label}
      </textPath>
    </text>
  </>
);

const kilim =
  'M-1.5-7h3v2h2v2h2v1.5h1.5v3h-1.5v1.5h-2v2h-2v2h-3v-2h-2v-2h-2v-1.5h-1.5v-3h1.5v-1.5h2v-2h2Z';

function Serbia() {
  const id = useId();
  const linden = 'M30 97a9 9 0 0 1 8.6 9.6a7.5 7.5 0 0 1-1.4 14.6a8 8 0 0 1-14.4 0a7.5 7.5 0 0 1-1.4-14.6a9 9 0 0 1 8.6-9.6Z';
  return (
    <>
      <path d="M8 182V97a92 92 0 0 1 184 0V182Z" fill="none" stroke="white" strokeWidth="5" />
      {arcText(id, 'M24 97a76 76 0 0 1 152 0', 'BEOGRAD', 13, 1.5)}
      {repeat(8, (i) => {
        const a = [-86, -70, -54, -38, 38, 54, 70, 86][i];
        return at(100, 62, 1, line(`M0-32V${Math.abs(a) < 40 ? -38 : -42}`, 2.6), a);
      })}
      {line('M24 66h16M29 73h9M161 60h15M165 67h9', 2.6)}

      {line('M77 77h46M80 61v16M120 61v16', 2.8)}
      {ink('M77 61A23 21 0 0 1 123 61Z')}
      {line('M100 43v16M90 45q-4 6-5 14M110 45q4 6 5 14', 2, true)}
      {line('M100 40V28M95.5 32h9', 2.6)}
      {repeat(5, (i) => ink(arch(85.5 + i * 6.5, 72.4, 3, 7.6)))}

      {mirror(
        200,
        <>
          {wall('M34 140V113H60V140')}
          {ink('M35 113Q37 99 60 96V113Z')}
          {line('M41 110q3-7 13-9', 2, true)}
          {repeat(3, (i) => ink(arch(39.5 + i * 6, 130, 3, 10)))}
          {wall('M59 140V88h14v52')}
          {ink('M57.5 88a8.5 9 0 0 1 17 0Z')}
          {line('M66 79V68.5M62.5 72h7', 2.4)}
          {line('M59 105h14M59 122h14', 2.4)}
          {ink(arch(63.75, 100.5, 4.5, 8.5))}
          {ink(arch(64.5, 117.5, 3, 8))}
          {ink(arch(64.5, 135, 3, 8))}
        </>,
      )}
      {ink('M73 103A27 21 0 0 1 127 103Z')}
      {line('M100 85v16M88 88q-4 5-5 13M112 88q4 5 5 13', 2, true)}
      {ink(arch(86, 120.5, 4.5, 11))}
      {ink(arch(97.25, 120.5, 5.5, 14))}
      {ink(arch(109.5, 120.5, 4.5, 11))}
      {line('M80 140V125h40v15', 2.6)}
      {repeat(3, (i) => ink(arch(85 + i * 11.5, 140, 7, 10)))}
      {line('M8 140H192', 2.8)}
      {line('M76 146h48M70 152h60', 2.4)}
      {line('M17 146h20m8 0h18M24 152h30M137 146h14m8 0h24M146 152h32', 2.4)}

      {halo(linden)}
      {ink(linden)}
      {line('M30 126v14', 3.4)}
      {line('M25 107q3-3 6 0M31 115q3-3 6 0M22 116q3-3 5 0', 2, true)}
      <g transform="translate(200 4) scale(-.85 .85) translate(0 20)">
        {halo(linden)}
        {ink(linden)}
        {line('M30 126v14', 3.8)}
        {line('M25 107q3-3 6 0M31 115q3-3 6 0', 2.2, true)}
      </g>

      {line('M8 158H192', 2.6)}
      {repeat(9, (i) =>
        i > 2 && i < 6 ? null : (
          <>
            {at(100 + (i - 4) * 18, 169.5, 1, ink(kilim))}
            {at(100 + (i - 4) * 18, 169.5, 1, cut('M-1-4h2v3h3v2h-3v3h-2v-3h-3v-2h3Z'))}
          </>
        ),
      )}
      {stampLabel('1935', 100, 175, 15)}
      {stampLabel('SERBIA', 100, 211, 26, 'Wide')}
    </>
  );
}

function Finland() {
  const lamp = 'M24 153V130M18.5 136.5h11';
  return (
    <>
      <path d="M8 181V46L100 7l92 39V181Z" fill="none" stroke="white" strokeWidth="4.5" />
      {stampLabel('1852', 33.5, 58, 12)}
      {line('M16 68h26M22 75h14M152 56h30M160 63h16', 2.6)}

      {line('M86 84V56M93 84V58M100 58v6M107 84V58M114 84V56', 2.6)}
      {ink('M84 57Q84 38 100 30Q116 38 116 57Z')}
      {line('M100 35v19M92 41q-2 6-2 13M108 41q2 6 2 13', 2, true)}
      {ink('M97.4 31v-6h5.2v6Z')}
      {line('M100 25V15M96.6 19h6.8', 2.4)}

      {mirror(
        200,
        <>
          {wall('M71.5 84V71h7v13')}
          {ink('M69.5 71a5.5 6 0 0 1 11 0Z')}
          {line('M75 65v-3', 2.4)}
          {wall('M53.2 84V68h11.6v16')}
          {ink('M51.5 68a7.5 8 0 0 1 15 0Z')}
          {line('M59 60v-5M59 73.5v5', 2.4)}
          {line('M48.5 88v-6.5', 2.4)}
        </>,
      )}
      {ink('M44 92L52 84H148L156 92Z')}
      {wall('M46 118V92H154V118')}
      {mirror(
        200,
        <>
          {ink(arch(54, 113, 3.6, 13))}
          {ink(arch(64.5, 113, 3.6, 13))}
          {line('M75 91v-6', 2.4)}
        </>,
      )}
      {halo('M74 92L100 77L126 92Z', 3)}
      {wall('M74 92L100 77L126 92Z')}
      {line('M100 76v-5', 2.4)}
      {line('M75 95h50', 4)}
      {repeat(6, (i) => line(`M${79 + i * 8.4} 97V117`, 2.6))}

      {ink('M42 118H158L166 153H34Z')}
      {repeat(7, (i) => {
        const y = 122.5 + i * 4.5;
        const x = 46.5 - (y - 118) * 0.2286;
        return line(`M${x} ${y}H${200 - x}`, 2, true);
      })}
      {line('M8 153H192M8 118H42M158 118H192', 2.8)}
      {line('M8 130H38M8 142H35M162 130h30M165 142h27', 2.4)}
      {line('M27 118v12M17 130v12M29 142v11M172 118v12M182 130v12M174 142v11', 2.4)}

      {wall('M15 118V102H33V118')}
      {ink('M14 102L24 95.5L34 102Z')}
      {line('M24 95v-4', 2.4)}
      {ink(arch(21.5, 118, 5, 10))}
      {wall('M167 118V102H185V118')}
      {ink('M166 102a10 7 0 0 1 20 0Z')}
      {line('M176 95v-4', 2.4)}
      {ink(arch(173.5, 118, 5, 10))}

      {line('M24 148V130M18.5 136.5h11', 9.4, true)}
      {dot(24, 126.5, 6.7, true)}
      {dot(18.5, 133, 6.1, true)}
      {dot(29.5, 133, 6.1, true)}
      {line(lamp, 2.6)}
      {dot(24, 126.5, 3.2)}
      {dot(18.5, 133, 2.6)}
      {dot(29.5, 133, 2.6)}

      {repeat(26, (i) => ink(`M${12 + i * 6.8} 153h3.6v6.5h-3.6Z`))}
      {stampLabel('HELSINKI', 100, 175, 15, 'Wide')}
      {mirror(200, ink('M24 163.5l5.5 6-5.5 6-5.5-6Z'))}
      {stampLabel('ফিনল্যান্ড', 100, 208, 24, 'Wide')}
      {mirror(200, line('M21 188.5l6.5 9-6.5 9-6.5-9ZM21 188.5v18M14.5 197.5h13', 2.4))}
    </>
  );
}

function Croatia() {
  const tower = (x: number) => (
    <>
      {ink(`M${x} 100V90h12v10Z`)}
      {line(`M${x + 6} 93.5v3`, 2, true)}
    </>
  );
  return (
    <>
      <rect x="8" y="8" width="224" height="158" rx="12" fill="none" stroke="white" strokeWidth="4.5" />
      {line('M20 10' + 'a5 5 0 0 0 10 0'.repeat(20), 2.4)}
      {line('M25 15' + 'a5 5 0 0 0 10 0'.repeat(19), 2.4)}
      {stampLabel('1940 M', 44, 33.5, 12)}

      {line('M8 50q20-4 36-2l30-10q24-8 44-7l40 2q30 3 74 16', 2.8)}
      {ink('M202 42.2A8 8 0 0 1 218 45.8Z')}
      {repeat(5, (i) => at(210, 43, 1, line('M0-12.5V-17.5', 2.6), -40 + i * 25))}
      {line('M62 48.5l-3 5M74 44.5l-3 5M86 41l-3 5M98 38.5l-3 5M146 39l-3 5M158 39.5l-3 5M170 40l-3 5', 2.4)}

      {ink('M158 55.5v-4l4-4 4 4h8l3-3h8l3 3h7l4-5 4 5h7l3-3 3 3h4V55.5Z')}
      {ink('M143 70.5v-5l5-5 5 5h9l3-3h9l3 3 6-7 6 7h7l3-3 4 3h8l5-6 5 6h3V70.5Z')}
      {ink('M142 86v-6l6-6 6 6 3-3h11l3 3 5-6 6 6 2-2h12l3 3 6-7 6 7 3-3h8l2 2V86Z')}
      {line('M160 81.5h5M188 82h6M216 82h3', 2, true)}
      {dot(148, 81.5, 1.3, true)}
      {dot(176, 81.5, 1.3, true)}
      {dot(205, 81.5, 1.3, true)}
      {dot(148, 66, 1.2, true)}
      {dot(183, 65.5, 1.2, true)}
      {dot(216, 66, 1.2, true)}
      {halo('M174.5 55V47h8.5v8ZM173.5 47a5.25 5.25 0 0 1 10.5 0Z')}
      {ink('M174.5 66V47h8.5v19ZM173.5 47a5.25 5.25 0 0 1 10.5 0Z')}
      {line('M178.75 51.5v5', 2.4, true)}
      {halo('M193 58a7 7.5 0 0 1 14 0Z')}
      {line('M200 50v-2.5', 9.4, true)}
      {ink('M193 58a7 7.5 0 0 1 14 0v9h-14Z')}
      {line('M200 50v-2.5', 2.4)}
      {line('M195 59.5h10', 2, true)}

      {wall('M120 56V45h13v11')}
      {ink('M118 46v-8h3.5v3h3.4v-3h3.2v3h3.4v-3h3.5v8Z')}
      {wall('M116 102V66h21v36')}
      {ink('M112.5 66v-10h3.5v3.5h3.7v-3.5h3.7v3.5h3.7v-3.5h3.7v3.5h3.7v-3.5h3.5v10Z')}
      {line('M126.5 74v4', 2.4)}
      {line('M116 86h21', 2.4)}

      {line('M114 100H232', 2.8)}
      {line('M117 107H232', 2.4)}
      {line('M141 100v7M156 100v7M171 100v7M187 100v7M203 100v7M218 100v7', 2.4)}
      {line('M133 107v9M148 107v9M163 107v9M179 107v9M195 107v9M210 107v9M225 107v9', 2.4)}
      {ink('M141.8 99v-3.6h3.4V99ZM202.8 99v-3.6h3.4V99Z')}
      {tower(150)}
      {tower(184)}
      {tower(212)}
      {ink('M112 128v-12l8-2 10 3 14-3 12 2 16-3 14 3 12-2 16 2 10-3 8 2V128Z')}
      {line('M128 120l-2 6M150 119l2 7M174 118l-2 8M194 120l2 6M218 118l-2 8', 2, true)}
      {front('M170.5 115C166.5 109 167.5 102 170.5 94C173.5 102 174.5 109 170.5 115Z')}
      {front('M177.5 115C174.5 110.5 175 105 177.5 99C180 105 180.5 110.5 177.5 115Z')}

      {wall('M89 128L92 98h22l3 30')}
      {line('M90 96h26', 4.6)}
      {line('M90.5 117h25.5', 2.4)}
      {line('M103 105v4', 2.4)}

      {ink('M8 128V92l9-5 6 2 5-3h22l6 9 2 13 5 18Z')}
      {line('M18 96l-3 15M32 95l2 13-3 12M47 96l4 18', 2, true)}
      <path d="M19 89V68h10v-9h18v11h7v19" fill="black" stroke="white" strokeWidth="2.8" />
      {line('M29 69.5H47', 2.4)}
      {ink('M23 75h3.2v4h-3.2ZM36.5 76h3.2v4h-3.2Z')}

      {ink('M65.5 122.5h19l-3.5 5.5h-12ZM74 100v19.5h-8.5ZM77 105.5v14h6.5Z')}
      {line(
        'M15 133.5h19m8 0h30m9 0h12m8 0h44m9 0h18m8 0h36M22 139.5h34m30 0h22m8 0h50m10 0h20',
        2.6,
      )}
      {ink('M8 144H232V154a12 12 0 0 1-12 12H20a12 12 0 0 1-12-12Z')}
      <g fill="black">{stampLabel('DUBROVNIK', 120, 162.5, 21.5, 'Wide')}</g>

      {stampLabel('CROATIA', 120, 196, 22, 'Wide')}
      {mirror(
        240,
        at(
          22,
          188,
          1,
          <>
            <circle r="9.5" fill="none" stroke="white" strokeWidth="2.4" />
            {repeat(3, (i) => at(0, 0, 1, line('M0-9.5V9.5', 2.4), i * 60))}
            {dot(0, 0, 3.4)}
          </>,
        ),
      )}
    </>
  );
}

const quay = 116;
// x, width, eave, ridge, window columns, window width, rows, first row, row pitch, window height
const nyhavn = [
  [14.5, 29.5, 70, 55, 3, 3.8, 2, 75, 11.5, 7],
  [44, 24, 58, 45, 3, 3, 3, 63, 11.5, 7],
  [68, 34, 76, 61, 4, 3.6, 2, 80, 10, 6],
  [102, 24, 54, 41, 3, 3, 4, 59, 10.2, 6.5],
  [126, 36, 68, 53, 4, 4, 2, 73, 11.5, 7],
  [162, 43.5, 62, 49, 5, 4, 3, 67, 11, 7],
] as const;

function Denmark() {
  const hulls =
    'M22 126h12l4 2h58l8-2 10-4q-6 20-20 23H40Q28 144 22 126ZM128 128h62l6-5q0 16-10 22h-50q-8-6-10-17Z';
  const spars = 'M52 128V22M84 128V28M47.5 50h9M79.5 54h9M52 62L36 50M84 74L75 67.6M52 24L84 30L126 117M52 24L25 125M110 123L125 116.6M180 128V94M180 95L193 124M142 90L133 125M199 116V98';
  const booms = 'M51 113H30M83 113H62M142 128V86';
  const lantern = 'M196.5 97h5l-1-6h-3Z';
  return (
    <>
      <rect x="6.5" y="6.5" width="207" height="176" fill="none" stroke="white" strokeWidth="2.6" />
      <rect x="14.5" y="14.5" width="191" height="160" fill="none" stroke="white" strokeWidth="2.6" />
      {repeat(32, (i) => line(`M${7.5 + i * 6.4} 7l6 7M${7.5 + i * 6.4} 175l6 7`, 2.4))}
      {repeat(26, (j) => line(`M7 ${21 + j * 6.4}l7-6M206 ${21 + j * 6.4}l7-6`, 2.4))}

      {stampLabel('1681', 178, 33, 12)}
      {line('M20 32h18M24 39h9M126 26h20M132 33h10', 2.6)}

      {repeat(nyhavn.length, (k) => {
        const [x, w, eave, ridge, cols, ww, rows, top, pitch, wh] = nyhavn[k];
        const gap = (w - 2.6 - cols * ww) / (cols + 1);
        const from = k ? Math.min(eave, nyhavn[k - 1][2]) : eave;
        return (
          <>
            {ink(`M${x} ${eave}l5 ${ridge - eave}h${w - 10}l5 ${eave - ridge}Z`)}
            {line(`M${x} ${from}V${quay}`, 2.6)}
            {repeat(rows, (j) =>
              repeat(cols, (i) => (
                <rect x={x + 1.3 + gap + i * (ww + gap)} y={top + j * pitch} width={ww} height={wh} />
              )),
            )}
          </>
        );
      })}
      {ink('M51 45v-6h4v6ZM93 61v-6h4v6ZM107 41v-6h4v6ZM152 53v-6h4v6ZM196 49v-6h4v6Z')}
      {wall('M22.5 70V62L29.25 53L36 62V70')}
      {wall('M77 76V67L85 57L93 67V76')}
      {wall('M137 68V60L144 51L151 60V68')}
      {ink('M27.65 63h3.2v5h-3.2ZM83.4 68h3.2v5.5h-3.2ZM142.4 61h3.2v5h-3.2Z')}
      {cut('M50.5 50h4v5h-4ZM57.5 50h4v5h-4ZM111.75 45.5h4.5v5h-4.5ZM171 53.5h4.5v5H171ZM181.5 53.5h4.5v5h-4.5ZM192 53.5h4.5v5H192Z')}
      {line('M14.5 100.5h191', 2.4)}
      {line('M14.5 116h191', 2.8)}
      {ink(
        'M19 105.5h5v6h-5ZM27.5 105.5h4.5V116h-4.5ZM35 105.5h5v6h-5ZM48 100.5h16l1.5 4.5h-19ZM54 108h4v8h-4ZM72.5 105.5h6v6h-6ZM83 105.5h4.5V116H83ZM92.5 105.5h5v6h-5ZM106 100.5h16l1.5 4.5h-19ZM112 108h4v8h-4ZM131 105.5h6.5v6H131ZM142 105.5h4.5V116H142ZM151 105.5h6.5v6H151ZM167 100.5h22l1.5 4.5h-25ZM176 108h4v8h-4Z',
      )}

      {halo(hulls)}
      {line(spars, 9.8, true)}
      {line(booms, 11.2, true)}
      {dot(142, 81, 8.5, true)}
      {halo(lantern)}
      {ink(hulls)}
      {line('M32 133.5h66M134 134.5h52', 2.2, true)}
      {line(spars, 2.8)}
      {line(booms, 4.2)}
      {wall('M150 128v-12h22v12')}
      {dot(157, 122.3, 1.3)}
      {dot(165, 122.3, 1.3)}
      {dot(142, 81, 5)}
      {dot(142, 81, 1.6, true)}
      {line('M142 76v-5', 2.4)}
      {ink(lantern)}

      {line('M112 139h11M20 149.5h18m8 0h44m9 0h14m9 0h40m8 0h29', 2.6)}
      {ink('M14.5 154h191v20.5h-191Z')}
      <g fill="black">{stampLabel('NYHAVN', 110, 170.8, 19, 'Wide')}</g>
      {mirror(
        220,
        <>
          {line('M30 159v11M25 166q0 4.5 5 5q5-.5 5-5M27 162.5h6', 2.2, true)}
        </>,
      )}
      {stampLabel('ডেনমার্ক', 110, 213, 24, 'Wide')}
    </>
  );
}

const gables = [
  'h2.5v-4h3v-4h3v4h3v4h2.5',
  'l5.5-8v-3h3v3l5.5 8',
  'q3 0 3.5-4v-6l3.5-3 3.5 3v6q.5 4 3.5 4',
  'q1-6 4-7 1-4 3-5 2 1 3 5 3 1 4 7',
  'v-3h14v3',
];
const eaves = [94, 90, 96, 88, 92, 89, 95, 91];

function Netherlands() {
  const id = useId();
  const deck = (x: number) => 139 - (20 * (x - 21) * (189 - x)) / (168 * 168);
  const rail =
    'M21 131.5Q105 121.5 189 131.5' +
    Array.from({ length: 18 }, (_, i) => 28.5 + i * 9)
      .filter((x) => Math.abs(x - 105) > 6)
      .map((x) => `M${x} ${deck(x) - 7.5}V${deck(x)}`)
      .join('');
  const draw =
    'M63 71L101.5 58.5M147 71L108.5 58.5M101.5 59V133M108.5 59V133M92 64L72 131M118 64L138 131M92 76L81 66M118 76L129 66M44 130V112M152 130V112';
  const posts = 'M92 134V60M118 134V60';
  const weights = 'M58 69.5h10v8h-10ZM142 69.5h10v8h-10Z';
  const elm = 'M176.4 87a7 7 0 0 1 6.5 8a6 6 0 0 1-1.7 11.2a6.5 6.5 0 0 1-10.4 0a6 6 0 0 1-1.3-11.2a7 7 0 0 1 6.9-8Z';
  const lights = [
    [92, 57],
    [118, 57],
    [44, 109.5],
    [152, 109.5],
  ];
  return (
    <>
      <rect x="8" y="8" width="194" height="194" fill="none" stroke="white" strokeWidth="4.5" />
      {repeat(4, (i) => (
        <g transform={`rotate(${i * 90} 105 105)`}>
          {ink('M14 14Q26 15 30 30Q15 26 14 14ZM16 14Q28 12 38 18Q26 19 16 14ZM14 16Q12 28 18 38Q19 26 14 16Z')}
          {dot(37, 37, 2.8)}
        </g>
      ))}
      <circle cx="105" cy="105" r="86" fill="none" stroke="white" strokeWidth="4" />
      {arcText(id, 'M35 105a70 70 0 0 1 140 0', 'AMSTERDAM', 12.5, 1.2)}
      <clipPath id={id + 'c'}>
        <circle cx="105" cy="105" r="85" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        {line('M158 70h16M163 77h9', 2.6)}
        {repeat(8, (k) => {
          const x = 30 + k * 17;
          const top = eaves[k];
          return (
            <>
              {ink(`M${x} 124V${top}${gables[k % 5]}V124Z`)}
              {repeat(3, (j) =>
                repeat(2, (i) => (
                  <rect x={x + 2.9 + i * 5.6} y={top + 3 + j * 8.5} width="2.6" height={5 - j * 0.5} fill="black" />
                )),
              )}
              {k % 5 === 4 ? null : dot(x + 7, top - 3.5, 1.1, true)}
            </>
          );
        })}
        {ink(elm)}
        {line('M176.4 106v22', 3.2)}
        {line('M173.5 95q3-3 6 0M177 102q3-3 5 0', 2, true)}

        {line(rail, 9.4, true)}
        {line(draw, 10, true)}
        {line(posts, 10.6, true)}
        {halo(weights)}
        {repeat(4, (i) => dot(lights[i][0], lights[i][1], 6.3, true))}
        {line('M21 139Q105 129 189 139', 11, true)}
        {line(rail, 2.4)}
        {line(draw, 2.8)}
        {line(posts, 3.6)}
        {ink(weights)}
        {repeat(4, (i) => dot(lights[i][0], lights[i][1], 2.8))}
        {line('M21 139Q105 129 189 139', 4)}
        {repeat(8, (i) => {
          const x = 105 + [-66, -48, -30, -13, 13, 30, 48, 66][i];
          return line(`M${x} ${deck(x)}V151M${x - 3.5} 145.5h7`, 3);
        })}

        {ink('M40 162h44l-4 7H45Z')}
        {line('M49 162v-4.5h22l7 4.5', 2.4)}
        {line('M100 160h22m8 0h26M66 174h14m8 0h30m9 0h17M80 180.5h20m9 0h20', 2.6)}
      </g>
      {stampLabel('নেদারল্যান্ডস', 105, 226, 21, 'Wide')}
    </>
  );
}

function Italy() {
  const id = useId();
  const octagon = 'M24 8H206L222 24V146L206 162H24L8 146V24Z';
  const widths = [4, 5.4, 6.4, 7.2, 7.6, 7.6, 7.6, 7.6];
  const starts = [27.82, 36.24, 46.06, 56.88, 68.5, 80.52, 92.54, 104.56];
  const low = [140, 151.27, 162.54, 173.81, 184.48, 194.15];
  const lowWidths = [7, 7, 7, 6.4, 5.4, 4.2];
  const pine = 'M179.5 70q-2-7 6-9q2-6 11-6q4-4 10-2q8 0 9 8q2 4 0 9q-8-3-18-3t-18 3Z';
  const trunk = 'M210 136Q212 108 208 78M208 82q-6-8-13-10M209 80q2-7 4.5-10';
  return (
    <>
      <path d={octagon} fill="none" stroke="white" strokeWidth="4.5" />
      {ink('M6 6h12L6 18ZM224 6v12L212 6ZM6 164v-12l12 12ZM224 164h-12l12-12Z')}
      <clipPath id={id}>
        <path d={octagon} />
      </clipPath>
      {stampLabel('ROMA', 60, 38, 20, 'Wide')}
      {stampLabel('A.D. 80', 60, 52, 11)}
      {dot(146, 36, 9)}
      {repeat(12, (i) => at(146, 36, 1, line(i % 2 ? 'M0-13.5V-17' : 'M0-13.5V-19.5', 2.6), i * 30))}
      {ink('M147 81q-2-5 4-7q2-5 9-5q4-3 9 0q7 1 7 7q2 3 0 6q-6-2.5-14.5-2.5T147 81Z')}
      {line('M162 79v19M162 87l-6-7', 2.8)}
      {line('M132 86q5-3 9-3.5M184 85q7-3 14-3', 2.6)}

      {wall('M122 136V100h30v-5h9v3h8v-5h7v7h14q12 1 14 11V136')}
      {line('M126 118H204', 2.4)}
      {repeat(6, (i) => (
        <>
          {ink(arch(low[i], 136, lowWidths[i], 13 - (i > 3 ? (i - 3) * 1.5 : 0)))}
          {ink(arch(low[i], 118, lowWidths[i], [12, 12, 12, 11.5, 10.5, 8][i]))}
        </>
      ))}

      {wall('M22 136V64L118 56V136')}
      {line('M22 82L118 76M22 100L118 96M22 118L118 116', 2.4)}
      {repeat(8, (i) => {
        const x = starts[i];
        const w = widths[i];
        const t = (x + w / 2 - 22) / 96;
        const mid = 73 - 7 * t;
        return (
          <>
            {ink(arch(x, 136, w, 13))}
            {ink(arch(x, 118 - 2 * t, w, 12.5))}
            {ink(arch(x, 100 - 4 * t, w, 12))}
            {i % 2 ? ink(`M${x + w / 2 - 1.7} ${mid - 2}h3.4v4h-3.4Z`) : dot(x + w / 2, mid, 1.4)}
          </>
        );
      })}
      {ink('M118 54.6L140 136H118Z')}
      {repeat(5, (i) => {
        const y = 92 + i * 8;
        return line(`M121.5 ${y}H${118 + ((y - 54.6) / 81.4) * 22 - 3.6}`, 2, true);
      })}

      {line(trunk, 10.4, true)}
      {halo(pine)}
      {ink(pine)}
      {line(trunk, 3.4)}
      {line('M189 64q8-4 20-1', 2, true)}

      <g clipPath={`url(#${id})`}>
        {line('M8 136H222M8 147.5H222', 2.8)}
        {line('M30 136l-7 11.5M54 136l-5 11.5M80 136l-3 11.5M104 136l-1 11.5M128 136l1 11.5M152 136l3 11.5M178 136l5 11.5M202 136l7 11.5', 2.4)}
        {line('M42 147.5l-12 16M68 147.5l-7 16M92 147.5l-3 16M116 147.5v16M140 147.5l3 16M166 147.5l7 16M190 147.5l12 16', 2.4)}
      </g>

      {stampLabel('ইতালি', 115, 198, 26, 'Wide')}
      {mirror(
        230,
        <>
          <rect x="12" y="178.5" width="54" height="19" rx="3" />
          {line('M19 188q5-9 10 0t10 0 10 0 10 0', 3.2, true)}
          {line('M19 188q5 9 10 0t10 0 10 0 10 0', 3.2, true)}
        </>,
      )}
    </>
  );
}

// Small dies are plain ink: strokes in ink, cuts in the paper colour.
const stroke = (d: string, w = 3) => (
  <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
const carve = (d: string, w = 2.2) => (
  <path d={d} fill="none" stroke={paper} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
const hole = (d: string) => <path d={d} fill={paper} />;
const cells = (xs: number[], ys: number[], w: number, h: number) =>
  ys.map((y) => xs.map((x) => `M${x} ${y}h${w}v${h}h${-w}Z`).join('')).join('');

function PixelSerbia() {
  return (
    <>
      <path d="M31 2h2v2h3v2h-3v4h-2V6h-3V4h3Z" />
      <path d="M26 10h12v2h4v2h2v2h2v2h2v6h-2v8h4v28H14V32h4v-8h-2v-6h2v-2h2v-2h2v-2h4Z" />
      <path d="M4 24h4v2h2v34H2V26h2ZM56 24h4v2h2v34h-8V26h2ZM5 18h2v6H5ZM57 18h2v6h-2ZM2 56h60v4H2Z" />
      {hole('M22 26h2v4h-2ZM28 26h2v4h-2ZM34 26h2v4h-2ZM40 26h2v4h-2ZM5 32h2v6H5ZM57 32h2v6h-2Z')}
      {initial('স', 32, 44, 18, true)}
    </>
  );
}

function PixelFinland() {
  return (
    <>
      <path d="M30 2h2v2h2v2h2v2h2v2h2v6h-2v16h4v2h4v2h14v28H2V36h14v-2h4v-2h4V16h-2v-6h2V8h2V6h2V4h2Z" />
      <path d="M6 18h2v4h2v2h2v12H2V24h2v-2h2ZM54 18h2v4h2v2h2v12H50V24h2v-2h2Z" />
      {hole('M27 18h2v8h-2ZM33 18h2v8h-2ZM8 58h46v2H8ZM8 42h2v10H8ZM52 42h2v10h-2Z')}
      {initial('ফ', 31, 47, 16, true)}
    </>
  );
}

function PixelCroatia() {
  return (
    <>
      <path d="M16 2h4v4h4V2h4v4h4V2h4v8H16ZM18 10h16v14H18Z" />
      <path d="M6 20h4v4h4v-4h4v4h16v-4h4v4h4v-4h4v10H6ZM10 30h32v34h2v4H8v-4h2Z" />
      {hole('M25 14h2v6h-2Z')}
      {initial('ক', 26, 47, 20, true)}
    </>
  );
}

function PixelDenmark() {
  return (
    <>
      <path d="M8 22h2v2h2v2h2v2h2v20H2V28h2v-2h2v-2h2Z" />
      <path d="M26 2h2v4h2v4h2v4h2v24h-6v4h7v2h-2v4H21v-4h-2v-2h7v-4h-6V24h2v-6h2v-6h2Z" />
      <path d="M48 6h4v2h2v2h2v2h2v2h2v2h2v32H38V16h2v-2h2v-2h2v-2h2V8h2Z" />
      <path d="M70 28h4v2h2v2h2v16H66V32h2v-2h2ZM2 48h76v4H2Z" />
      {hole('M5 32h3v4H5ZM10 32h3v4h-3ZM5 40h3v4H5ZM10 40h3v4h-3ZM70 37h4v5h-4Z')}
      {initial('ড', 50, 32, 18, true)}
    </>
  );
}

function PixelNetherlands() {
  return (
    <>
      <path d="M2 28h72v4H2ZM4 32h4v22H4ZM22 32h4v22h-4ZM50 32h4v22h-4ZM68 32h4v22h-4Z" />
      <path d="M26 6h4v22h-4ZM46 6h4v22h-4ZM34 6h2v22h-2ZM40 6h2v22h-2Z" />
      <path d="M28 2h8v4h-6v4H20v4h-6v8H4V10h12V6h12ZM48 2h-8v4h6v4h10v4h6v8h10V10H60V6H48Z" />
      {initial('ন', 38, 44, 16)}
    </>
  );
}

function PixelItaly() {
  return (
    <>
      <path d="M8 6h32v2h4v4h2v4h2v4h2v4h2v4h18v2h4v2h2v18H2V10h2V8h4Z" />
      {hole(
        cells([8, 17, 26, 35], [12], 2, 2) +
          cells([7, 16, 25, 34], [20], 4, 8) +
          cells([7, 16, 25, 34, 44, 53, 61, 69], [36], 4, 10),
      )}
      {initial('ই', 64, 14, 18)}
    </>
  );
}

export const regular = {
  RS: [200, 218, Serbia],
  FI: [200, 216, Finland],
  HR: [240, 204, Croatia],
  DK: [220, 222, Denmark],
  NL: [210, 234, Netherlands],
  IT: [230, 206, Italy],
} satisfies Record<string, Regular>;
export const small = {
  RS: (
    <>
      {mirror(
        128,
        <>
          <path d="M3 60V56H20V44Q22 37 34 35.5V30A6 6 0 0 1 46 30V37.5A18 10 0 0 1 52 30V19H48A16 11 0 0 1 64 8V60Z" />
          <circle cx="9.5" cy="45" r="6" />
          <rect x="8" y="50" width="3" height="7" />
        </>,
      )}
      {stroke('M64 9V3.2M60.5 5.4h7M40 25V18M36.8 20.5h6.4M88 25V18M84.8 20.5h6.4')}
      {hole(
        cells([54.6, 59.9, 65.7, 71], [21], 2.4, 5.5) +
          arch(53.5, 56, 5, 9) +
          arch(61.5, 56, 5, 9) +
          arch(69.5, 56, 5, 9) +
          cells([38.7, 86.7], [33], 2.6, 8) +
          cells([24, 29, 96.4, 101.4], [46], 2.6, 7),
      )}
      {carve('M50.5 39.5h27')}
    </>
  ),
  FI: (
    <>
      <path d="M53 14Q53 6 64 2.5Q75 6 75 14ZM55 13h18v15H55ZM30 44V31H98V44ZM47 32L64 23.5L81 32Z" />
      {mirror(128, <path d="M34 31V22a4 4.5 0 0 1 8 0V31Z" />)}
      <path d="M24 47H104L114 60H14Z" />
      {hole(
        cells([59.3, 66.1], [15.5], 2.6, 6) +
          cells([52.8, 57.8, 62.8, 67.8, 72.8], [35.5], 2.4, 8.6) +
          cells([36, 42, 83.4, 89.4], [35], 2.6, 6),
      )}
      {carve('M24.5 51.5h79M21 56h86', 2)}
    </>
  ),
  HR: (
    <>
      <path d="M15 9V2h3.3v3h3V2h3.4v3h3V2h3.3v7ZM17 8h12v10H17ZM9 24V13h4v4h20v-4h4v11ZM12 24h22v17H12Z" />
      <path d="M3 53V41H40v-3.5h4.5V41h4v-3.5H53V41h4v-3.5h4.5V41H66V33h12v8h4.5v-3.5H87V41h4v-3.5h4.5V41H102V33h12v8h4.5v-3.5H123V41h2V53Z" />
      <path d="M42 29.5v-4l5-5 5 5h8l3-3h9l4 4 6-7 6 7h8l3-3 4 3h9l5-5 5 5V29.5ZM90 26V10a3.3 3.3 0 0 1 6.6 0V26ZM101 27V24a6 6.5 0 0 1 12 0v3Z" />
      {hole('M21.7 30h2.6v6h-2.6ZM70.7 36h2.6v4h-2.6ZM106.7 36h2.6v4h-2.6Z')}
      {carve('M15.5 25.6h15M8 47h22m6 0h26m6 0h26m6 0h20')}
      {stroke('M6 58h22m7 0h34m7 0h20m7 0h19')}
    </>
  ),
  DK: (
    <>
      <path d="M3 44.5V41H6V22L10 13H23L27 22V41H29.4V12L33 3H42.4L46 12V41H48.4V26L52 17H55L60.2 11L65.4 17H68.4L72 26V41H74.4V9L78 2H88.4L92 9V41H94.4V18L98 9H118.4L122 18V41H125V44.5Z" />
      {hole(
        cells([9.5, 15, 20.5], [25.5, 33], 3, 5) +
          cells([33.5], [16, 24, 32], 3.2, 5) +
          cells([52.5, 58.7, 64.9], [30], 3, 5) +
          cells([58.7], [19], 3, 4.5) +
          cells([84.5], [13, 21, 29], 3.2, 5) +
          cells([98.2, 104.2, 110.2, 116.2], [22, 30], 3, 5),
      )}
      {carve('M44 50V2M76 50V5M40.5 12h7M72.5 14h7', 9.4)}
      <path d="M14 49.5h10l4 1.5h60l8-1.5 10-1.5q-5 11-18 12H34Q20 59.5 14 49.5Z" stroke={paper} strokeWidth="7" paintOrder="stroke" />
      {stroke('M44 51V2M76 51V5M40.5 12h7M72.5 14h7')}
      {carve('M27 55.5h62')}
    </>
  ),
  NL: (
    <>
      <path d="M4 37.5V22h3v-4h3v-4h3v4h3v4h3v15.5ZM109 37.5V24q1-6 4-7 1-4 3.5-5 2.5 1 3.5 5 3 1 4 7v13.5ZM27 14.5h10v8H27ZM91 14.5h10v8H91Z" />
      {hole(cells([7.5, 12.9, 112.5, 117.9], [26], 2.6, 5))}
      {stroke('M3 47Q64 41 125 47', 4)}
      {stroke('M14 47.5V57M34 46V57M54 45V57M74 45V57M94 46V57M114 47.5V57M60.5 7V43M67.5 7V43M54 12L41 43M74 12L87 43')}
      {stroke('M54 44V8M74 44V8', 3.4)}
      {stroke('M32 17L60.5 6.5M96 17L67.5 6.5', 3.2)}
    </>
  ),
  IT: (
    <>
      <path d="M3 60V57H8V12L60 7.5L66.4 31H98Q108 32 109 40V57H125v3Z" />
      {hole(
        [55, 43, 31].map((y) => [0, 1, 2, 3, 4, 5].map((i) => arch(12.5 + i * 8, y, 4.6, 8)).join('')).join('') +
          [55, 43].map((y) => [0, 1, 2, 3].map((i) => arch(75.5 + i * 8, y, 4.6, 8)).join('')).join(''),
      )}
      {stroke('M118 57V23')}
      <path d="M108 25q0-9 10-9q7 0 7 9q-4-2.5-8.5-2.5T108 25Z" />
      <circle cx="86" cy="14" r="5.5" />
    </>
  ),
} satisfies Record<string, Small>;
export const compact = {
  RS: [64, 62, PixelSerbia],
  FI: [62, 66, PixelFinland],
  HR: [52, 70, PixelCroatia],
  DK: [80, 54, PixelDenmark],
  NL: [76, 56, PixelNetherlands],
  IT: [78, 54, PixelItaly],
} satisfies Record<string, Compact>;
