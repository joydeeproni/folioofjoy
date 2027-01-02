import { useId } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

// Paper ribs fanning down a conical roof from a point above it, as far as the rim line.
const ribs = (cx: number, apex: number, rim: number, droop: number, reach: [k: number, top: number][]) =>
  line(
    reach
      .map(([k, top]) => {
        const end = rim + droop * (k / 30) ** 2;
        const x = cx + (k * (top - apex)) / (end - apex);
        return `M${x.toFixed(1)} ${top}L${cx + k} ${end.toFixed(1)}`;
      })
      .join(''),
    2.2,
    true,
  );
const posts = (x: number, y: number, n: number, pitch = 6) =>
  `M${x} ${y}h${n * pitch}M${x} ${y + 6}h${n * pitch}` +
  Array.from({ length: n + 1 }, (_, i) => `M${x + i * pitch} ${y}v6`).join('');

function China() {
  return (
    <>
      <path
        d="M13 13V6H6V20H20V6H180V20H194V6H187V13M13 147V154H6V140H20V154H180V140H194V154H187V147M6 20V140M194 20V140"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="square"
      />
      {stampLabel('1420', 48, 31, 12)}
      {line('M138 26h24q5 0 5-4.5t-5-4.5q-4 0-4 4M129 32.500h22M154 47h20q5 0 5-4.500t-5-4.500q-4 0-4 4', 2.6)}

      {dot(100, 16.5, 3.8)}
      {ink('M98.200 18h3.600v6h-3.600Z')}
      {ink('M97.500 22Q90.500 35 77 43.500v2.500Q100 41.500 123 46v-2.500Q109.500 35 102.500 22Z')}
      {line('M100 29V41M95.600 34L93.500 41.200M104.400 34L106.500 41.200M91 38.500L87.500 42M109 38.500L112.500 42', 2.2, true)}
      {line('M87.800 43V54M93.500 42V54M106.500 42V54M112.200 43V54', 2.4)}
      {ink('M97.400 41h5.200v9.500h-5.200Z')}

      {ink('M84 52.500H116Q123 61 135 67v3Q100 65.500 65 70v-3Q77 61 84 52.500Z')}
      {line('M75.500 65Q100 61.400 124.500 65', 2, true)}
      {ribs(100, 22, 63.2, 2, [[0, 55.5], [-7, 55.5], [7, 55.5], [-14, 55.5], [14, 55.5], [-21, 59.5], [21, 59.5]])}
      {line('M76.300 68V78M82.500 67V78M88.500 66V78M94.500 66V78M105.500 66V78M111.500 66V78M117.500 67V78M123.700 68V78', 2.4)}

      {ink('M73 76.500H127Q134 85 147 90.500v3Q100 89 53 93.500v-3Q66 85 73 76.500Z')}
      {line('M64.500 88.400Q100 85 135.500 88.400', 2, true)}
      {ribs(100, 35, 86.7, 2, [[0, 79.5], [-8, 79.5], [8, 79.5], [-16, 79.5], [16, 79.5], [-24, 79.5], [24, 79.5], [-32, 84], [32, 84]])}
      {line(
        'M68.300 92V101.500M75 91.500V101.500M81.700 91V101.500M88.500 91V101.500M95.500 90V101.500M104.500 90V101.500M111.500 91V101.500M118.300 91V101.500M125 91.500V101.500M131.700 92V101.500M68.300 96H95.500M104.500 96H131.700',
        2.6,
      )}

      {line(posts(49, 101.5, 17) + posts(40, 113.1, 20) + posts(31, 124.7, 23) + 'M12 130.700H188', 2.6)}
      {cut('M86.800 109L84 129.300H116L113.200 109Z')}
      {line('M91.500 106.500L88.500 130.500M108.500 106.500L111.500 130.500M91 111.500H109M90.500 116H109.500M90 120.500H110M89.500 125H110.500', 2.4)}

      {ink('M23 52Q29 53 30 59Q36 61 35 68Q40 72 37 79Q41 85 37 91Q40 98 34 102Q33 108 26 108H20Q13 107 13 100Q10 95 13 89Q10.500 83 14 77Q11 70 16 66Q14 58 23 52Z')}
      {line('M22.500 106V130', 3.2)}
      {line('M18 66Q24 71 31 67M16 80Q24 86 34 81M17 94Q25 99 34 94M22.500 100V108', 2, true)}
      {ink('M178 64Q185 65 185 72Q189.500 76 187 83Q189.500 90 186 95Q188 103 181 106H174Q167 105 168 98Q163 93 166 86Q162 80 167 75Q166 66 178 64Z')}
      {line('M177.500 104V130', 3.2)}
      {line('M170 77Q177 82 185 78M168 91Q176 96 185 91M177.500 98V106', 2, true)}

      {stampLabel('TIANTAN', 100, 149, 15, 'Wide')}
      {stampLabel('চীন', 100, 184, 26, 'Wide')}
      {repeat(2, (side) => (
        <g transform={side ? 'translate(200 0) scale(-1 1)' : undefined}>
          {dot(20, 174, 3.2)}
          {dot(42, 174, 3.2)}
          {ink('M27 170.500h8l-4 7.500ZM49 170.500h8l-4 7.500Z')}
        </g>
      ))}
    </>
  );
}

function PixelChina() {
  return (
    <>
      <path d="M28 2h4v4h2v2h4v2h4v2h-6v3h4v2h6v2h-6v3h6v2h6v2h-8v6h6v3h4v3h4v3H2v-3h4v-3h4v-3h6v-6H8v-2h6v-2h6v-3h-6v-2h6v-2h4v-3h-6v-2h4V8h4V6h2Z" />
      <path fill={paper} d="M20 27h4v5h-4ZM28 27h4v5h-4ZM36 27h4v5h-4Z" />
      <path d="M14 45h32v23H14Z" />
      {initial('চ', 30, 56.5, 16, true)}
    </>
  );
}

// Binakol: two rows of paper squares, offset like a checker, whose widths swell and shrink.
const binakol = [9.5, 7.5, 5.5, 3.8, 2.6, 2.2, 2.6, 3.8, 5.5, 7.5];
function weave(x: number, y: number, count: number, scale = 1, flip = false) {
  const widths = Array.from({ length: count }, (_, j) => binakol[j % 10] * scale);
  const total = widths.reduce((a, b) => a + b, 4.8);
  let left = x + 2.4;
  const cells = widths.map((w, j) => {
    const d = `M${left.toFixed(1)} ${y + (j % 2 ? 8.8 : 2.4)}h${w.toFixed(1)}v4h-${w.toFixed(1)}Z`;
    left += w;
    return d;
  });
  return (
    <g transform={flip ? `translate(${2 * x + total} 0) scale(-1 1)` : undefined}>
      {ink(`M${x} ${y}h${total.toFixed(1)}v15.200h-${total.toFixed(1)}Z`)}
      {cut(cells.join(''))}
    </g>
  );
}

const ridgeLine: [number, number][] = [[8, 55], [44, 50], [84, 56], [128, 63], [170, 55], [204, 49], [224, 53]];
function ridge(x: number) {
  const i = Math.max(1, ridgeLine.findIndex(([px]) => px >= x));
  const [x0, y0] = ridgeLine[i - 1];
  const [x1, y1] = ridgeLine[i];
  const t = (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0))) / 2;
  return y0 + (y1 - y0) * t;
}
const sweep = (from: number, to: number, y: (x: number) => number, step = 4) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return `${i ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`;
  }).join('');
const terrace = (centre: number) => (x: number) => centre - 22 * ((x - 128) / 106) ** 2 + 1.2 * Math.sin(x / 13);

function Bale() {
  return (
    <>
      {ink('M-1.500-34h3v4.500Q5-18 14-10H-14Q-5-18-1.500-29.500ZM-8-11h16v4H-8Z')}
      {line('M-6-7V1M6-7V1M-8.500-4.800h5M3.500-4.800h5M.800-7L0 1', 2.5)}
      {line('M-2.500-21L-6.500-13.500M2.500-21L6.500-13.500', 2, true)}
    </>
  );
}

function Philippines() {
  const id = useId();
  const village = (
    <>
      <path d="M58 143Q96 132 128 137.500Q160 133 184 143Z" />
      {at(93, 137.500, 0.9, <Bale />)}
      {at(165, 139, 0.95, <Bale />)}
      {at(128, 138.500, 1.25, <Bale />)}
      <path d="M65.500 141Q68 124 66 108l3-1Q72 124 69.500 141ZM67.500 108Q59 101 51 107Q59 106 65 111ZM67.500 108Q63 97 53 97Q60 100 63 108ZM67.500 108Q68 96 76 93Q72 100 71.500 108ZM67.500 108Q76 102 83 107Q76 106 70.500 111ZM67.500 108Q75 110 77 117Q73 112 68 112Z" />
    </>
  );
  return (
    <>
      {weave(4, 4, 41, 1.0286)}
      {weave(4, 146, 12)}
      {weave(155.300, 146, 12, 1, true)}
      {line('M5.200 6V160M226.800 6V160', 2.4)}
      {stampLabel('BANAUE', 116, 159, 14)}

      {stampLabel('1500 M', 40, 34, 10.500)}
      {dot(128, 40, 7.500)}
      {repeat(6, (i) => at(128, 40, 1, line('M12.400 0h4.200', 2.6), -165 + i * 30))}
      {line('M166 27h32M178 33h36', 2.6)}

      {ink(
        sweep(10, 222, ridge) +
          Array.from({ length: 25 }, (_, i) => {
            const x = 222 - i * 8.48;
            return `Q${(x - 4.24).toFixed(1)} ${(ridge(x - 4.24) - 13 - (i % 3)).toFixed(1)} ${(x - 8.48).toFixed(1)} ${(ridge(x - 8.48) - 7).toFixed(1)}`;
          }).join('') +
          'Z',
      )}
      <clipPath id={id}>
        <path d={sweep(10.5, 221.5, (x) => ridge(x) + 3.5, 3.014) + 'V142.500H10.500Z'} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {repeat(5, (i) => line(sweep(6, 226, terrace(68.3 + i * 6.6)), 2.6))}
        {repeat(7, (i) => (
          <>
            {line(sweep(6, 226, terrace(103.4 + i * 11.3)), 7)}
            <path
              d={sweep(6, 226, terrace(103.4 + i * 11.3))}
              fill="none"
              stroke="black"
              strokeWidth="2.2"
              strokeDasharray="5.500 2.800"
              strokeDashoffset={i * 3.1}
            />
          </>
        ))}
      </g>
      {cut('M69 106H90V141H69Z')}
      {at(93, 137.500, 0.9, cut('M-13.500-10h27v12h-27Z'))}
      {at(165, 139, 0.95, cut('M-13.500-10h27v12h-27Z'))}
      {at(128, 138.500, 1.25, cut('M-13.500-10h27v12h-27Z'))}
      <g fill="black" stroke="black" strokeWidth="7" strokeLinejoin="round">
        {village}
      </g>
      <g stroke="white" strokeWidth="0">
        {village}
      </g>

      {stampLabel('ফিলিপাইন', 116, 187, 24, 'Wide')}
      {line('M10 181l5-6 5 6 5-6 5 6M202 181l5-6 5 6 5-6 5 6', 2.6)}
    </>
  );
}

function PixelPhilippines() {
  const band = 'M2 0h8v2h8v2h8v2h12V4h8V2h8V0h8v2h-6v2h-8v2h-8v2H24V6h-8V4H8V2H2Z';
  const wings = 'M2 0h8v2h7v2H8V2H2ZM62 0h-8v2h-7v2h9V2h6Z';
  return (
    <>
      <path d={wings} transform="translate(0 22)" />
      <path d={wings} transform="translate(0 29)" />
      {[36, 43, 50].map((y) => (
        <path key={y} d={band} transform={`translate(0 ${y})`} />
      ))}
      <path d="M30 18h4v4h2v4h2v4h2v4h-3v8h-3v-5h-4v5h-3v-8h-3v-4h2v-4h2v-4h2Z" />
      {initial('ফ', 32, 8, 14)}
    </>
  );
}

function Vietnam() {
  const id = useId();
  const gate = (
    <>
      {ink('M31.500 122.500Q37 123 40.500 117H55.500Q59 123 64.500 122.500L63 128H33ZM37 127h22v15.500H37Z')}
      {cut('M43.500 142.500v-8q4.500-5 9 0v8Z')}
      {line('M12 134.200H37M12 141.300H37M21 134.200v7.100M29.500 134.200v7.100', 2.4)}
    </>
  );
  return (
    <>
      <circle cx="110" cy="110" r="104" fill="none" stroke="white" strokeWidth="4" />
      {repeat(60, (i) => at(110, 110, 1, ink('M-5.400-102.500L0-95.500L5.400-102.500Z'), i * 6))}
      <path id={id} d="M30 110a80 80 0 0 1 160 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Wide, fontSize: 15, letterSpacing: 1.5 }}>
        <textPath href={'#' + id} startOffset="50%">
          HA NOI
        </textPath>
      </text>
      {dot(53, 47, 2.8)}
      {dot(167, 47, 2.8)}

      {ink('M96 39.500h28v3h-28ZM98 41H122Q128 49 140 51.500Q147 52 153 48.500L151.500 55.500Q130 56.500 110 56.500Q90 56.500 68.500 55.500L67 48.500Q73 52 80 51.500Q92 49 98 41Z')}
      {line('M110 45.500V54M104 45.500L101.500 54M116 45.500L118.500 54M97.500 47L92.500 54M122.500 47L127.500 54M88.500 51L84.500 54M131.500 51L135.500 54', 2, true)}
      {line('M81 55V61M93 55V61M127 55V61M139 55V61', 2.4)}
      {ink('M104.500 55h11v6.500h-11Z')}
      {ink('M76 60H144Q149 63 157 61.500L155 67.500H65L63 61.500Q71 63 76 60Z')}
      {ink('M78 67H142V106H78ZM73 105h74v4H73Z')}
      {dot(110, 84, 14, true)}
      <circle cx="110" cy="84" r="9.600" fill="none" stroke="white" strokeWidth="2.400" />
      {repeat(6, (i) => at(110, 84, 1, line('M0-9.500V9.500', 2.2), i * 30))}
      {line('M84 71.500V95.500M90 71.500V95.500M130 71.500V95.500M136 71.500V95.500', 2, true)}
      {cut(Array.from({ length: 12 }, (_, i) => `M${81.4 + i * 5}  99.500h2.200v4h-2.200Z`).join(''))}
      {line('M77.200 109V135M84.800 109V135M135.200 109V135M142.800 109V135M74.500 133h13M132.500 133h13', 2.4)}
      {line(
        'M70.500 135.200H149.500M70.500 141.300H149.500' +
          [70.5, 79, 89.5, 97, 106, 116.5, 124, 133, 141, 149.5].map((x) => `M${x} 135.200v6.100`).join(''),
        2.4,
      )}

      <clipPath id={id + 'c'}>
        <circle cx="110" cy="110" r="92" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        {gate}
        <g transform="translate(220 0) scale(-1 1)">{gate}</g>
        {line('M48 119L47 99M172.500 119L173.500 98', 3.4)}
        {ink('M44 66Q54 64 58 72Q65 76 62 85Q66 93 58 98Q52 104 44 100Q36 104 30 98Q24 94 27 86Q24 78 31 74Q34 66 44 66Z')}
        {line('M34 81q4-4 8 0M47 77q4-4 8 0M37 93q4-4 8 0M50 90q4-4 8 0M41 71q3-3 6 0', 2, true)}
        {ink('M173 61Q183 59 186 67Q192 71 189 79Q193 87 188 93Q185 101 176 99Q169 103 162 98Q154 95 156 86Q152 79 158 74Q160 63 173 61Z')}
        {line('M164 79q4-4 8 0M176 73q4-4 8 0M162 91q4-4 8 0M175 87q4-4 8 0M169 67q3-3 6 0', 2, true)}
        {line(
          'M24 148h30m6.500 0h44m6.500 0h14m6.500 0h46m6.500 0h14M36 154h14m6.500 0h26m6.500 0h30m6.500 0h10m6.500 0h36',
          2.6,
        )}
      </g>
      {stampLabel('ভিয়েতনাম', 110, 178, 20)}
      {stampLabel('1805', 110, 193, 10.5)}
    </>
  );
}

function PixelVietnam() {
  return (
    <>
      <path d="M22 2h16v2h6v2h6v2h2V6h4v2h-2v2H42v2h4v22h-4v8h8v4H10v-4h8v-8h-4V12h4v-2H6V8H4V6h4v2h2V6h6V4h6ZM22 34v8h4v-8ZM34 34v8h4v-8Z" fillRule="evenodd" />
      <path fill={paper} d="M26 15h8v2h2v2h2v8h-2v2h-2v2h-8v-2h-2v-2h-2v-8h2v-2h2ZM29 34h2v8h-2Z" />
      <path d="M29 15h2v5h2v2h5v2h-5v2h-2v5h-2v-5h-2v-2h-5v-2h5v-2h2Z" />
      {initial('ভ', 30, 58, 18)}
    </>
  );
}

const shaft = (y: number) => 4 + 5.5 * (1 - ((108 - y) / 76) ** 1.8);
const tiers: [top: number, bottom: number, half: number][] = [
  [115.5, 122.5, 14],
  [122.5, 129.5, 16.5],
  [129.5, 136.5, 18.5],
  [136.5, 144, 20.5],
];

function Prang() {
  return (
    <>
      {ink('M-8.500 0v-7h2v-7h1.500Q-5-25-2.600-34h5.200Q5-25 5-14h1.500v7h2v7Z')}
      {line('M0-33v-13M0-36.500q-4.200 0-4.200-6M0-36.500q4.200 0 4.200-6', 2.2)}
      {line('M-2.300-19.500h4.600M-1.800-25.500h3.600M-4-10.500h8M-5.800-3.500h11.600', 2, true)}
    </>
  );
}

function Thailand() {
  const side = (
    <>
      {at(31.500, 144, 0.92, <Prang />)}
      {at(48.500, 144, 0.74, <Prang />)}
      {ink('M10.500 144v-10H10v-2.500h1.500v-3H13v-3h1.200V119h2v6.500h1.200v3h1.600v3H20.500V134H20v10Z')}
      {cut('M13.700 144v-5.500h3v5.500Z')}
    </>
  );
  return (
    <>
      <path
        d="M5 196V32H17V23H29V14H41V5H119V14H131V23H143V32H155V196Z"
        fill="none"
        stroke="white"
        strokeWidth="3.5"
      />
      {line('M5 176H155', 3)}
      {stampLabel('WAT ARUN', 80, 191, 15)}
      {ink('M18 180.800l5 5-5 5-5-5ZM142 180.800l5 5-5 5-5-5Z')}
      {dot(18, 185.800, 1.4, true)}
      {dot(142, 185.800, 1.4, true)}

      {dot(40, 62, 17)}
      {line('M29 66h22M26 72h28', 2.2, true)}
      {line('M112 68h26M121 74.500h22', 2.6)}

      {ink(
        Array.from({ length: 20 }, (_, i) => `${i ? 'L' : 'M'}${(80 - shaft(108 - i * 4)).toFixed(1)} ${108 - i * 4}`).join('') +
          'V29h1.800v-3h6.800v3h1.800v3' +
          Array.from({ length: 20 }, (_, i) => `L${(80 + shaft(32 + i * 4)).toFixed(1)} ${32 + i * 4}`).join('') +
          'ZM68 108h24v8H68Z' +
          tiers.map(([top, bottom, half]) => `M${80 - half} ${top}h${2 * half}V${bottom}h-${2 * half}Z`).join('') +
          'M9 144h142v4H9Z',
      )}
      {line('M80 27V10M80 23.500q-4.800 0-4.800-8M80 23.500q4.800 0 4.800-8M80 26.500q-9.600 0-9.600-8.500M80 26.500q9.600 0 9.600-8.500', 2.2)}
      {line(
        Array.from({ length: 12 }, (_, i) => {
          const y = 38 + i * 6;
          const reach = (shaft(y) - 2.7).toFixed(1);
          return `M${80 - +reach} ${y}h${2 * +reach}`;
        }).join(''),
        2.2,
        true,
      )}
      {cut(
        'M77.500 115.500v-3.500q2.500-3 5 0v3.500Z' +
          tiers
            .map(([top, bottom, half]) =>
              Array.from({ length: Math.floor((half - 9.5) / 5.4) + 1 }, (_, k) => {
                const x = 6.6 + k * 5.4;
                return `M${80 + x} ${top + 2.4}h3v${bottom - top - 4.8}h-3ZM${77 - x} ${top + 2.4}h3v${bottom - top - 4.8}h-3Z`;
              }).join(''),
            )
            .join('') +
          'M77 116.500h6V144h-6Z',
      )}
      {line('M77 120h6M77 124.600h6M77 129.200h6M77 133.800h6M77 138.400h6M77 143h6', 2.2)}
      {side}
      <g transform="translate(160 0) scale(-1 1)">{side}</g>

      {line('M12 153h22m6 0h30M18 158.700h34m6 0h20M12 164.400h14m6 0h40M12 170.100h30m6 0h46m6 0h22m6 0h14', 2.6)}
      {ink('M90 158.500Q94 160.500 104 160.500H142L138 166H100Q93 165 87.500 155.500Z')}
      {line('M106 160V154.500M132 160V154.500M103 154h32M141 161.500L147.500 165', 2.4)}

      {stampLabel('THAILAND', 80, 218, 21.5)}
    </>
  );
}

function PixelThailand() {
  return (
    <>
      <path d="M22 2h2v6h3V0h2v8h3V2h2v8h-5v4h2v6h2v8h2v6h2v4h2v4h2v4h13v22H2V46h13v-4h2v-4h2v-4h2v-6h2v-8h2v-6h2v-4h-5Z" />
      <path d="M6 26h2v4h2v8h2v10H2V38h2v-8h2ZM48 26h2v4h2v8h2v10H44V38h2v-8h2Z" />
      <path fill={paper} d="M25 23h6v2h-6ZM23 31h10v2H23Z" />
      {initial('থ', 28, 57, 16, true)}
    </>
  );
}


// Bumpy top edge for a line of round crowns, drawn right to left.
const crowns = (from: number, to: number, y: number, rise: number[]) => {
  const step = (from - to) / rise.length;
  return rise
    .map((r, i) => `Q${(from - (i + 0.5) * step).toFixed(1)} ${y - 2 * r} ${(from - (i + 1) * step).toFixed(1)} ${y}`)
    .join('');
};

function SriLanka() {
  const id = useId();
  const pool = (
    <>
      {ink('M52 120.500H94L107 106H86Z')}
      {line('M70 116h16M86 110.500h12', 2, true)}
      {dot(92.500, 115.500, 1.4, true)}
      {dot(78, 111, 1.4, true)}
    </>
  );
  const skirt = `M62 95.500H174V88${crowns(174, 62, 88, [3, 4.5, 3.5, 5, 4, 5.5, 4, 5, 3.5, 4.5, 3])}Z`;
  return (
    <>
      {ink('M6 124A112 112 0 0 1 230 124V128H6ZM20 123.500A98 98 0 0 1 216 123.500Z')}
      <path d="M20 123.500A98 98 0 0 1 216 123.500Z" fill="black" />
      {repeat(33, (i) =>
        at(
          118,
          124,
          1,
          cut('M-3.200-101.500Q0-99.800 3.200-101.500Q3.400-106 0-109.600Q-3.400-106-3.200-101.500Z'),
          -90 + ((i + 0.5) * 180) / 33,
        ),
      )}
      {repeat(32, (i) => at(118, 124, 1, cut('M-1.700-113L0-109.300L1.700-113Z'), -90 + ((i + 1) * 180) / 33))}
      <path id={id} d="M34 124a84 84 0 0 1 168 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Wide, fontSize: 13, letterSpacing: 2.5 }}>
        <textPath href={'#' + id} startOffset="50%">
          SIGIRIYA
        </textPath>
      </text>

      <clipPath id={id + 'c'}>
        <path d="M23 125A95 95 0 0 1 213 125Z" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        {dot(178, 72, 7.500)}
        {ink('M87 94Q84 80 86 68Q83 58 90 54Q100 49.500 116 50.500L140 48.500Q150 49.500 152 58Q154 68 151 78Q152 88 150 94ZM104 51v-3h9v-2.500h9v-2h9v2.500h7v4Z')}
        {line(
          'M93 60V84M100 56V73M100 79V91M107 62V90M114 55V78M121.500 58V89M129 54V70M129 76V91M136 60V90M143 56V82M90 72V80M147 70V88',
          2,
          true,
        )}
        {line('M95.500 76h3M124 65h3.500M109 84h3.500', 2, true)}
        <path d={skirt} fill="black" stroke="black" strokeWidth="6.400" strokeLinejoin="round" />
        {ink(skirt)}
        {line('M72 91q3-3 6 0M90 89q3-3 6 0M109 90q3-3 6 0M128 89q3-3 6 0M147 90q3-3 6 0M163 91q3-3 6 0', 2, true)}
        {ink(`M40 95.500V91Q39 84 44 82L56 80.500Q61 82 61.500 90L66 95.500ZM174 95.500h24V92${crowns(198, 174, 92, [2.5, 3.5, 3])}Z`)}
        {line('M46 85V92M52 84V90', 2, true)}
        {line('M30 100.200H206M105 121L115 100M131 121L121 100', 2.6)}
        {pool}
        <g transform="translate(236 0) scale(-1 1)">{pool}</g>
        {ink('M29 116Q24 110 30 106Q31 100 38 101Q45 98 47 105Q52 109 47 116H40.500V125H36V116Z')}
        {line('M32 110q3-3 6 0M40 106.500q3-3 6 0', 2, true)}
        {ink('M189 117Q184 111 190 107.500Q190 102 197 103Q203 99 207 105Q213 109 208 117H200.500V125H196V117Z')}
        {line('M192 111.500q3-3 6 0M200 108q3-3 6 0', 2, true)}
      </g>
      {stampLabel('SRI LANKA', 118, 151, 22, 'Wide')}
    </>
  );
}

function PixelSriLanka() {
  return (
    <>
      <path d="M28 4h26v2h2v2h2v14h-2v8H12v-8h-2V8h2V6h16Z" />
      <path fill={paper} d="M15 12h2v12h-2ZM50 10h2v16h-2Z" />
      {[12, 19, 26, 33, 40, 47].map((x) => (
        <path key={x} d={`M${x} 33h4v4h-4Z`} />
      ))}
      {[5, 12, 19, 26, 33, 40, 47, 54].map((x) => (
        <path key={x} d={`M${x} 40h4v4h-4Z`} />
      ))}
      {initial('শ', 33, 18, 16, true)}
    </>
  );
}

function Supertree({ w, h }: { w: number; h: number }) {
  return (
    <>
      {ink(
        `M-1.800 ${14 - h}L-3 0H3L1.800 ${14 - h}ZM-2 ${16 - h}Q-4 ${7 - h} ${-w} ${-h}Q0 ${5 - h} ${w} ${-h}Q4 ${7 - h} 2 ${16 - h}Z`,
      )}
      {line(
        `M-1.700 ${10 - h}L${-0.3 * w} ${4.6 - h}M1.700 ${10 - h}L${0.3 * w} ${4.6 - h}M-3.300 ${8 - h}L${-0.64 * w} ${3.2 - h}M3.300 ${8 - h}L${0.64 * w} ${3.2 - h}`,
        2,
        true,
      )}
    </>
  );
}

const towerSide = (y: number) => 13 + 5 * ((y - 31) / 97) ** 2;
function Tower() {
  const left = Array.from({ length: 26 }, (_, i) => `${i ? 'L' : 'M'}${(-towerSide(128 - i * 3.88)).toFixed(1)} ${(128 - i * 3.88).toFixed(1)}`).join('');
  const right = Array.from({ length: 26 }, (_, i) => `L${towerSide(31 + i * 3.88).toFixed(1)} ${(31 + i * 3.88).toFixed(1)}`).join('');
  const floors = Array.from({ length: 17 }, (_, k) => {
    const y = 39.5 + k * 5.2;
    const x = towerSide(y).toFixed(1);
    const notch = y > 96 ? ((5 * (y - 96)) / 32 + 0.4).toFixed(1) : null;
    return notch ? `M-${x} ${y}H-${notch}M${notch} ${y}H${x}` : `M-${x} ${y}H${x}`;
  }).join('');
  return (
    <>
      <path d={`${left}${right}M-5.400 128L0 96L5.400 128`} fill="none" stroke="white" strokeWidth="2.600" strokeLinejoin="round" />
      {line(floors, 2.4)}
    </>
  );
}

function Singapore() {
  const grove = (
    <>
      {at(26, 141, 1, <Supertree w={15} h={62} />)}
      {at(54, 141, 1, <Supertree w={8.5} h={36} />)}
      {at(86, 141, 1, <Supertree w={12} h={52} />)}
      {at(134, 141, 1, <Supertree w={12} h={45} />)}
      {at(184, 141, 1, <Supertree w={14} h={59} />)}
      {at(212, 141, 1, <Supertree w={9} h={40} />)}
      <path d="M95 102.500Q110 109 124.500 106.500" fill="none" strokeWidth="2.400" strokeLinecap="round" />
    </>
  );
  return (
    <>
      {dot(208, 58, 10)}
      {ink('M36 24.500Q120 19 206 22.500Q203 29.500 188 31.500H52Q41 31 36 24.500Z')}
      {line('M56 26.300H184', 2, true)}
      {repeat(9, (i) => dot(64 + i * 13.5, 22.8 - Math.sin((i * Math.PI) / 8) * 1.6, 2.3))}
      {at(62, 0, 1, <Tower />)}
      {at(110, 0, 1, <Tower />)}
      {at(158, 0, 1, <Tower />)}
      {line('M40 129.500H180', 3)}
      <g fill="black" stroke="black" strokeWidth="6.400" strokeLinejoin="round">
        {grove}
      </g>
      <g stroke="white" strokeWidth="0">
        {grove}
      </g>
      <path d="M95 102.500Q110 109 124.500 106.500" fill="none" stroke="white" strokeWidth="2.400" strokeLinecap="round" />
      {ink(`M224 143.500H6V138${crowns(6, 224, 138, [1.5, 2.5, 2, 3, 1.5, 2.5, 2, 3, 2, 2.5, 1.5, 3, 2, 2.5, 1.5, 3, 2, 2.5, 2, 3, 1.5, 2.5])}Z`)}
      {line('M8 149h24m6 0h24M14 154.500h30m6 0h12M168 149h20m6 0h28M168 154.500h10m6 0h32', 2.6)}
      {stampLabel('MARINA BAY', 115, 155.700, 11)}
      {ink('M6 159.500H224.400V175.500H6Z')}
      {repeat(13, (i) =>
        at(
          14.4 + i * 16.8,
          167.5,
          1,
          <>{repeat(4, (k) => at(0, 0, 1, cut('M0-1.600Q2.400-4 0-6.500Q-2.400-4 0-1.600Z'), k * 90))}</>,
        ),
      )}
      {repeat(12, (i) => (
        <>
          {dot(22.8 + i * 16.8, 159.5, 3.2, true)}
          {dot(22.8 + i * 16.8, 175.5, 3.2, true)}
        </>
      ))}
      {stampLabel('SINGAPORE', 115, 198, 22, 'Wide')}
    </>
  );
}

function PixelSingapore() {
  return (
    <>
      <path d="M2 2h6v2h56V2h6v4h-2v2H50v28h-4V26h-2v10h-4V8h-6v28h-4V26h-2v10h-4V8h-6v28h-4V26h-2v10H8V8H4V6H2Z" />
      <path d="M2 40h68v4H2Z" />
      {initial('স', 61, 24, 16)}
    </>
  );
}


export const regular = {
  CN: [200, 192, China],
  PH: [232, 194, Philippines],
  VN: [220, 220, Vietnam],
  TH: [160, 224, Thailand],
  LK: [236, 158, SriLanka],
  SG: [230, 204, Singapore],
} satisfies Record<string, Regular>;

export const small = {
  CN: (
    <>
      <circle cx="70" cy="4.200" r="3.200" />
      <path d="M68 5h4L83 14.500v2H57v-2ZM62 16h16v3H62ZM61 18h18L92 26.500v2H48v-2ZM54 28h32v3H54ZM52 30h36L101 38.500v2H39v-2ZM48 40h44v8H48ZM36 47h68v4h7v4h7v5H22v-5h7v-4h7Z" />
      <path
        d="M70 9v5M66 10.500l-3 4M74 10.500l3 4M70 20.500v6M64.500 20.500l-3.500 6M75.500 20.500l3.500 6M59 22.500l-5 4M81 22.500l5 4M70 32.500v6M63.500 32.500l-3 6M76.500 32.500l3 6M57 32.500l-6 6M83 32.500l6 6M50.500 35l-5 3.500M89.500 35l5 3.500"
        fill="none"
        stroke={paper}
        strokeWidth="2"
      />
      <path fill={paper} d="M51 42h4v5h-4ZM58 42h4v5h-4ZM66 42h8v5h-8ZM78 42h4v5h-4ZM85 42h4v5h-4ZM39 50h23v2H39ZM78 50h23v2H78ZM32 54h30v2H32ZM78 54h30v2H78Z" />
      <path d="M11 14q5 2 4.500 7q4 3 2.500 8q3 4 0 8q1 5-4 6h-1.500v17H9V43H7.500q-5-1-4-6q-2.500-4 0-8q-1.500-5 2.500-8q0-5 5-7Z" />
      <path d="M99 13h14q4 0 4-3.500t-4-3.500M106 20h17" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  PH: (
    <>
      {[25, 32.5, 40, 47.5, 55].map((c) => (
        <path
          key={c}
          d={sweep(6, 122, (x) => c - 9 * ((x - 70) / 60) ** 2)}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.400"
          strokeLinecap="round"
        />
      ))}
      <path
        fill={paper}
        stroke={paper}
        strokeWidth="7"
        strokeLinejoin="round"
        d="M41 5h4v6Q52 26 64 36H22Q34 26 41 11ZM29 36h28v24H29ZM86 26h3v4q4 9 11 14H75q7-5 11-14ZM79 44h17v16H79Z"
      />
      <path d="M41 5h4v6Q52 26 64 36H22Q34 26 41 11ZM30 35h26v8H30ZM33 42h4v18h-4ZM49 42h4v18h-4ZM41.500 42h3v18h-3ZM29 46h12v3.500H29ZM45 46h12v3.500H45Z" />
      <path d="M39 20l-6 11M47 20l6 11" fill="none" stroke={paper} strokeWidth="2.400" />
      <path d="M86 26h3v4q4 9 11 14H75q7-5 11-14ZM79 43h17v5H79ZM81 47h3.500v13H81ZM90.500 47H94v13h-3.500Z" />
      <circle cx="106" cy="9.500" r="6.500" />
    </>
  ),
  VN: (
    <>
      <path d="M52 2h24v3q5 6 13 6q4 0 7-2.500l-1.500 6.500H33.500L32 8.500q3 2.500 7 2.500q8 0 13-6ZM44 14h40v4q4 1 8-.500l-1.500 5H37.500L36 17.500q4 1.500 8 .500ZM46 21h36v20H46ZM42 39h44v4H42ZM46 42h6v13h-6ZM76 42h6v13h-6ZM38 54h52v6H38Z" />
      <circle cx="64" cy="30.500" r="8.500" fill={paper} />
      <path d="M64 25v11M58.500 30.500h11M60.100 26.600l7.800 7.800M67.900 26.600l-7.800 7.800" fill="none" stroke="currentColor" strokeWidth="2.400" />
      <path d="M58 5v4.500M64 5v5.500M70 5v4.500" fill="none" stroke={paper} strokeWidth="2" />
      <path d="M17 18q7-1 9 5q5 3 3 9q2 6-4 8h-4v20h-4V40h-4q-6-2-4-8q-3-6 3-9q1-6 9-5Z" />
      <path d="M97 43q3 .500 5-3h12q2 3.500 5 3l-1 4.500h-2V60H100V47.500h-2Z" />
      <path fill={paper} d="M105 60v-6q3-3.500 6 0v6Z" />
    </>
  ),
  TH: (
    <>
      <path d="M62.500 0h3v8h3.500q2.500 10 2.500 28h2v6h2v6h2v6h44v6H6v-6h44v-6h2v-6h2v-6h2q0-18 2.500-28h3.500Z" />
      <path d="M58 9q0-4 .500-7M70 9q0-4-.500-7" fill="none" stroke="currentColor" strokeWidth="2.600" />
      <path d="M60.500 16h7M60 22h8M59.500 28h9M59 34h10M57 41h14M55 47h18" fill="none" stroke={paper} strokeWidth="2" />
      {[26, 102].map((x) => (
        <path key={x} d={`M${x - 1.5} 27h3v7h2q1.500 6 1.500 13h2v8h-14v-8h2q0-7 1.500-13h2Z`} />
      ))}
      {[43, 85].map((x) => (
        <path key={x} d={`M${x - 1.5} 35h3v5h1.500q1 5 1 9h1.500v6h-11v-6h1.500q0-4 1-9h1.500Z`} />
      ))}
      <circle cx="20" cy="11" r="8" />
    </>
  ),
  LK: (
    <>
      <path d="M35 36q-3-10-1-18q-3-9 5-12q10-4 26-3l22-2q10 1 11 10q2 8-1 15q1 6-1 10ZM54 4V1h10v-1h12v3ZM22 49v-6q3-5 7 0q4-5 8 0q5-6 9 0q4-5 8 0q5-6 10 0q4-5 8 0q5-6 9 0q4-5 8 0q4-5 8 0q4-5 7 0v6ZM8 60l16-8h30l-4 8ZM120 60l-16-8H74l4 8Z" />
      <path d="M42 14v15M50 9v9M50 24v9M58 12v18M67 7v13M75 12v20M83 8v10M83 23v10M91 12v15" fill="none" stroke={paper} strokeWidth="2.200" />
      <path d="M28 56.500h16M100 56.500H84" fill="none" stroke={paper} strokeWidth="2" />
    </>
  ),
  SG: (
    <>
      <path d="M18 5q52-4 106-1q-2 6-12 7H26q-6-1-8-6ZM28 10h12l2 44h-5.500l-2.500-13l-2.500 13H26ZM56 10h12l2 44h-5.500l-2.500-13l-2.500 13H54ZM84 10h12l2 44h-5.500l-2.500-13l-2.500 13H82ZM4 54h120v6H4Z" />
      <path d="M30.500 16.500h7M30.300 22.500h7.400M30 28.500h8M29.700 34.500h8.600M58.500 16.500h7M58.300 22.500h7.400M58 28.500h8M57.700 34.500h8.600M86.500 16.500h7M86.300 22.500h7.400M86 28.500h8M85.700 34.500h8.600" fill="none" stroke={paper} strokeWidth="2.200" />
      {[11.5, 113].map((x) => (
        <path key={x} d={`M${x - 1.5} 55V40q-2-6-7-10q7 3 17 0q-5 4-7 10v15Z`} />
      ))}
      <circle cx="113" cy="19.500" r="4.500" />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  CN: [60, 70, PixelChina],
  PH: [64, 62, PixelPhilippines],
  VN: [60, 68, PixelVietnam],
  TH: [56, 70, PixelThailand],
  LK: [66, 50, PixelSriLanka],
  SG: [72, 48, PixelSingapore],
} satisfies Record<string, Compact>;
