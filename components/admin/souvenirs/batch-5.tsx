import { useId } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, sans, type Small, stampLabel, windows } from './kit';

// Pixel dies are built from "x y w h" bricks, all wound the same way.
const bricks = (list: string) =>
  list
    .split(',')
    .map((b) => b.trim().split(' ').map(Number))
    .map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`)
    .join('');

function Romania() {
  return (
    <>
      <path
        d="M8 6H182V160Q182 205 95 230 8 205 8 160Z"
        fill="none"
        stroke="white"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {ink('M8 6h174v30H8Z')}
      <g fill="black">{stampLabel('BRAN', 95, 29.5, 23, 'Wide')}</g>
      <g transform="translate(0 19)">
        {ink('M44 158l5-16 4-6-1-18h88l-1 16 5 8 4 16Z')}
        {ink('M46 124V86h18v8h8V64h28v20h30V72h16v52Z')}
        {ink('M43 82.6L55 56 67 82.6ZM68 60.6L79 34h14l11 26.6ZM103.4 80.6L115 64l11.6 16.6ZM127 68.6L138 46l11 22.6Z')}
        {line('M86 36V24', 3)}
        {windows(77, 70, 2, 2, 11, 13, 5, 8)}
        {windows(106, 91, 3, 1, 8, 12, 4, 8)}
        {cut('M53 93h5v9h-5ZM136 79h4v9h-4Z')}
        {line('M51 121h90', 2.6, true)}
        {line('M60 130l-6 20M78 129l5 12-4 12M101 129v9l7 14M123 129l-5 13 5 10M137 130l6 20', 2.6, true)}
        {ink('M27 126l7.5 22h-4.2v10h-6.6v-10H19.5ZM163 126l7.5 22h-4.2v10h-6.6v-10h-4.2Z')}
      </g>
      {stampLabel('রোমানিয়া', 95, 203, 19)}
    </>
  );
}

// A point and its heading on a quadratic curve, rounded so the server
// and the browser print the same numbers.
const along = (p: number[], t: number) => {
  const u = 1 - t;
  return [
    Math.round((u * u * p[0] + 2 * u * t * p[2] + t * t * p[4]) * 100) / 100,
    Math.round((u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]) * 100) / 100,
    Math.round((Math.atan2(u * (p[3] - p[1]) + t * (p[5] - p[3]), u * (p[2] - p[0]) + t * (p[4] - p[2])) * 1800) / Math.PI) / 10,
  ] as const;
};

function Bunting({ p, ts }: { p: number[]; ts: number[] }) {
  return (
    <>
      {line(`M${p[0]} ${p[1]}Q${p[2]} ${p[3]} ${p[4]} ${p[5]}`, 2.6)}
      {repeat(ts.length, (i) => {
        const [x, y, a] = along(p, ts[i]);
        return at(
          x,
          y,
          1,
          <>
            {ink('M-5-1h10v14H-5Z')}
            {i % 2 ? cut('M-2 4h4v6h-4Z') : null}
          </>,
          a,
        );
      })}
    </>
  );
}

function Gurans() {
  return (
    <>
      {repeat(3, (i) =>
        at(
          0,
          0,
          1,
          <>
            {ink('M0-8Q18-13 35 0 18 13 0 8Z')}
            {line('M23 0h7', 2.4, true)}
          </>,
          [142, 72, -36][i],
        ),
      )}
      {repeat(5, (i) => at(0, 0, 1, <ellipse cy="-11" rx="8.8" ry="10" />, 72 * i))}
      {repeat(5, (i) => at(0, 0, 1, line('M0-9v-7', 2.2, true), 72 * i))}
      {dot(0, 0, 4, true)}
    </>
  );
}

function Nepal() {
  return (
    <>
      <rect x="6" y="6" width="148" height="208" fill="none" stroke="white" strokeWidth="5" />
      <Bunting p={[6, 50, 40, 36, 58, 6]} ts={[0.2, 0.46, 0.7]} />
      <Bunting p={[58, 6, 92, 52, 154, 66]} ts={[0.17, 0.32, 0.46, 0.59, 0.72, 0.85]} />
      {ink('M12 142V96L30 62 40 74 60 42 84 82 96 70l30 34 12-8 10 14v32Z')}
      {cut('M60 50L46 73l7-4 3 9 5-10 5 12 4-9 7 6ZM30 70L20 90l6-3 3 7 4-8 5 5ZM96 78l-7 13 5-2 3 8 4-8 7 7ZM138 104l-5 8 4-2 3 6 2-5 3 2Z')}
      {line('M20 128l12-14m16 18 10-18m32 20 12-16m18 14 7-10', 2.4, true)}
      {at(40, 176, 1, <Gurans />)}
      {stampLabel('নেপাল', 110, 181, 30, 'Condensed')}
      {stampLabel('HIMALAYA', 110, 202, 15, 'Condensed')}
    </>
  );
}

const moaiHead =
  'M2 0H26Q30 0 31 4L34 20l1 4-5 4 11 26q2 3 0 5l-7 2 4 4-2 2 2 2-4 3 4 6-2 6-12 4';
const moai = moaiHead + 'v10l13 10 2 22H-10l2-30 6-14Z';

function Chile() {
  return (
    <>
      <path
        d="M17 6H213a11 11 0 0 0 11 11V133a11 11 0 0 0-11 11H17a11 11 0 0 0-11-11V17A11 11 0 0 0 17 6Z"
        fill="none"
        stroke="white"
        strokeWidth="5"
      />
      {repeat(5, (i) => {
        const s = [0.5, 0.62, 0.7, 0.58, 0.48][i];
        return at(
          [32.5, 66.2, 105.6, 147.1, 182.7][i],
          104 - 130 * s,
          s,
          <>
            {ink(moai)}
            {i === 1 && ink('M-3-14h32V2H-3Z')}
            {line('M31 27.5H20', 3 / s, true)}
            {i > 0 && i < 4 && line('M10 36V58', 2.6 / s, true)}
          </>,
        );
      })}
      {ink('M20 107.5h190v6H20Z')}
      {dot(196, 25, 9)}
      {stampLabel('চিলি', 60, 137.5, 22, 'Wide')}
      {stampLabel('RAPA NUI', 150, 136.5, 15, 'Wide')}
    </>
  );
}

function PixelBran() {
  return (
    <>
      <path d={bricks('19 26 24 30,17 22 28 4,20 17 22 5,23 12 16 5,26 8 10 4,29 2 4 6,2 38 11 18,0 34 15 4,3 30 9 4,5 26 5 4,6 21 3 5,49 30 11 26,47 26 15 4,50 22 9 4,52 18 5 4,53 13 3 5,13 44 6 12,43 44 6 12,2 56 58 4,0 60 62 4')} />
      <path fill={paper} d={bricks('6 42 3 5,53 34 3 5,53 44 3 5')} />
      {initial('র', 31, 40, 16, true)}
    </>
  );
}

function PixelHimal() {
  return (
    <>
      <path d={bricks('0 1 66 3,4 4 6 7,15 4 6 7,26 4 6 7,37 4 6 7,48 4 6 7,59 4 6 7,23 14 6 4,20 18 12 4,17 25 18 4,14 29 24 4,47 29 6 4,11 33 30 4,44 33 12 4,8 37 50 4,5 41 56 4,2 45 62 4,0 49 66 8')} />
      {initial('ন', 26, 44, 16, true)}
    </>
  );
}

function PixelMoai() {
  return (
    <>
      <path d={bricks('12 2 18 2,10 4 22 10,10 14 24 4,10 18 19 4,10 22 22 4,10 26 25 4,10 30 28 4,10 34 23 2,10 36 26 3,10 39 23 2,10 41 26 5,12 46 16 2,5 48 40 20')} />
      <path fill={paper} d={bricks('15 20 3 12')} />
      {initial('চ', 25, 58, 14, true)}
    </>
  );
}

function Ecuador() {
  const arc = useId();
  return (
    <>
      <ellipse cx="110" cy="80" rx="104" ry="74" fill="none" stroke="white" strokeWidth="5" />
      <path id={arc} d="M32 82a78 50 0 0 1 156 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 15, fontWeight: 900, letterSpacing: 2.5 }}>
        <textPath href={'#' + arc} startOffset="50%">
          GALAPAGOS
        </textPath>
      </text>
      <g transform="translate(0 -6)">
        {ink('M54 104C50 70 78 50 108 50 136 50 152 68 154 96l-4 8Z')}
        {line('M148 95Q166 90 172 66', 12)}
        <ellipse cx="178" cy="58" rx="11" ry="8" transform="rotate(-20 178 58)" />
        {dot(181, 55, 2, true)}
        {ink('M130 98h18l3 20h-22ZM64 98h18l-2 20H61ZM57 96l-12 9 13-1Z')}
        {line('M61 96Q104 88 147 95M72 87Q78 68 106 66 134 67 141 87M86 70l-5-10M106 66V56M127 69l4-8M94 74V87M118 74V87', 3, true)}
      </g>
      <ellipse cx="33" cy="104" rx="7" ry="15" />
      <ellipse cx="25" cy="88" rx="6.5" ry="10" transform="rotate(-32 25 88)" />
      <ellipse cx="42" cy="89" rx="6" ry="9" transform="rotate(32 42 89)" />
      {line('M32 117.5h58m8 0h78', 3)}
      {stampLabel('ইকুয়েডর', 110, 139, 18)}
    </>
  );
}

// A stilt fisherman, drawn around the pole at x = 0 with the perch at y = 0.
function Fisher({ s = 1, tone = 'white', depth = 58, rod = 2.6 }: { s?: number; tone?: string; depth?: number; rod?: number }) {
  const stroke = (d: string, w: number) => (
    <path d={d} fill="none" stroke={tone} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <>
      {stroke(`M0-24V${depth}M-12 0H0`, 3.2 / s)}
      {stroke('M-6-3L-10-18', 7)}
      <circle cx="-11" cy="-25" r="4.6" fill={tone} />
      {stroke('M-6-1L-17 0L-2 13', 4.4 / Math.sqrt(s))}
      {stroke('M-10-17L-21-9M-9-16L0-13', 3.6 / s)}
      {stroke('M-13-3L-50-38', rod / s)}
    </>
  );
}

function SriLanka() {
  const ring = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={ring} d="M17 100a83 83 0 0 0 166 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 14, fontWeight: 900, letterSpacing: 3 }}>
        <textPath href={'#' + ring} startOffset="50%">
          KOGGALA
        </textPath>
      </text>
      {stampLabel('SRI LANKA', 100, 50, 18, 'Condensed')}
      {ink('M62 118a38 38 0 0 1 76 0Z')}
      {line('M58 109h84M58 99.5h84', 3.2, true)}
      {line('M74 126h52M83 135h34M92 144h16', 3)}
      {line('M18 128h10M168 128h14M22 137h8M50 137h14M128 137h16M166 138h10M50 146h24M120 146h22M62 155h28M104 155h34', 3)}
      {at(156, 92, 1, <Fisher />)}
      <g transform="translate(40 108) scale(-.78 .78)">
        <Fisher s={0.78} />
      </g>
    </>
  );
}

function Uganda() {
  return (
    <>
      <ellipse cx="80" cy="112.5" rx="74" ry="106.5" fill="none" stroke="white" strokeWidth="5" />
      <g transform="translate(-5 2)">
        {repeat(7, (i) => at(98, 47, 1, line('M0 0V-28', 2.6), -76 + i * 18))}
        {ink('M50 136Q40 112 62 98 86 86 104 100 116 112 104 128 88 144 62 142 54 142 50 136Z')}
        {ink('M58 102Q38 110 28 140 44 132 56 138Z')}
        {cut('M64 112Q80 99 100 107 92 123 70 123Z')}
        {line('M73 125L85 101M84 125L96 103', 2.6)}
        {line('M99 106Q112 86 100 58', 7.5)}
        {dot(101, 51, 8.5)}
        {ink('M106 45l21 7-21 5ZM105 57q6 7 0 13-6-6 0-13Z')}
        {dot(100.5, 52.5, 3.6, true)}
      </g>
      {line('M65 141V177M78 140V177', 3.4)}
      {dot(65, 160, 3)}
      {dot(78, 160, 3)}
      {line('M34 178.5h92', 4)}
      {line('M40 178Q38 164 30 156M112 178Q114 156 124 146M120 178Q124 164 134 158', 3.2)}
      {stampLabel('UGANDA', 80, 199, 19, 'Condensed')}
    </>
  );
}

function PixelTortoise() {
  return (
    <>
      <path d={bricks('20 6 20 4,14 10 32 4,10 14 40 4,8 18 44 22,12 40 8 8,40 40 8 8,52 22 6 8,56 12 6 12,56 6 12 8,4 34 4 4,2 51 66 3')} />
      <path fill={paper} d={bricks('63 8 3 3')} />
      {initial('ই', 30, 24, 18, true)}
    </>
  );
}

function PixelStilt() {
  return (
    <>
      <path d={bricks('12 6 16 32,8 8 24 28,6 10 28 24,4 12 32 20,42 6 3 48,42 26 13 3,48 15 5 11,47 9 7 6,45 18 3 3,53 18 4 2,55 16 4 2,57 14 4 2,59 12 3 2,52 29 3 7,4 57 20 3,28 57 12 3,46 57 12 3')} />
      {initial('শ', 20, 22, 18, true)}
    </>
  );
}

function PixelCrane() {
  return (
    <>
      <path d={bricks('27 2 3 10,21 4 3 8,33 4 3 8,15 7 3 5,39 7 3 5,15 12 27 3,20 15 18 8,38 16 10 3,38 19 6 2,32 23 4 5,22 23 7 14,10 37 36 26,8 39 40 22')} />
      <path fill={paper} d={bricks('25 16 5 4')} />
      {initial('উ', 28, 50, 18, true)}
    </>
  );
}

// A ring of tufts around a lion's face, longer under the chin.
const mane = (cx: number, cy: number, n: number, inner: number, outer: number, drop: number) =>
  Array.from({ length: 2 * n }, (_, k) => {
    const a = (k * Math.PI) / n - Math.PI / 2;
    const r = (k % 2 ? inner : outer) + (drop * (1 + Math.sin(a))) / 2;
    return `${k ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join('') + 'Z';

function Cameroon() {
  return (
    <>
      <path d="M100 6 185 55V153L100 202 15 153V55Z" fill="none" stroke="white" strokeWidth="5" />
      {ink(mane(100, 80, 16, 43, 53, 7))}
      {dot(72.5, 40.7, 8)}
      {dot(127.5, 40.7, 8)}
      {dot(72.5, 40.7, 3.2, true)}
      {dot(127.5, 40.7, 3.2, true)}
      {cut('M100 46Q124 46 130 66 134 86 124 104 118 122 100 124 82 122 76 104 66 86 70 66 76 46 100 46Z')}
      {ink('M78 70Q88 62 97 70l3 2 3-2Q112 62 122 70v4.5Q112 68 104 77V92l6 6Q110 106 100 108 90 106 90 98l6-6V77Q88 68 78 74.5Z')}
      {ink('M79 81Q86 76 92 83 85 87 79 81ZM121 81Q114 76 108 83 115 87 121 81Z')}
      {line('M100 106V113Q95 119 89 115M100 113Q105 119 111 115', 3)}
      {stampLabel('CAMEROON', 100, 161, 19)}
      {stampLabel('WAZA', 100, 185, 15, 'Condensed')}
    </>
  );
}

const leaf = 'M0 0Q10-11 30-6 18 8 0 0Z';

function Guatemala() {
  const sprig = (x: number, y: number, scale: number, angle: number) =>
    at(
      x,
      y,
      scale,
      <>
        {ink(leaf)}
        {line('M8-1L22-4', 2.6 / scale, true)}
      </>,
      angle,
    );
  return (
    <>
      {line('M8 117Q60 104 142 97', 5.5)}
      {sprig(126, 97, 1.3, -62)}
      {sprig(110, 100, 1.1, -105)}
      {sprig(112, 100, 1, 30)}
      {ink('M44 104C26 140 44 180 30 228 52 184 36 142 56 106Z')}
      {ink('M50 106C44 140 60 170 48 214 68 172 52 142 60 104Z')}
      {ink('M38 40Q28 64 37 92l9 16 18-4Q78 82 72 60 68 44 60 42Z')}
      {ink('M40 80Q34 104 40 126 48 108 50 92Z')}
      {dot(50, 34, 13)}
      {ink('M37 32Q36 17 50 16l4-4 1 6 6-3-2 7h6l-4 6ZM61 30l11 5-10 4Z')}
      {dot(54, 32, 3, true)}
      {line('M51 54Q62 76 54 98M43 62l5 8M42 75l5 8', 2.6, true)}
      {stampLabel('গুয়াতেমালা', 105, 178, 17, 'Condensed')}
      {stampLabel('QUETZAL', 105, 202, 17, 'Condensed')}
    </>
  );
}

const cocoaLeaf = 'M0 0Q16-14 40-8 52-4 58 2 44 12 24 12 8 10 0 0Z';
const pod = 'M0 6Q13 9 15 30 16 52 4 66L0 74l-4-8Q-16 52-15 30-13 9 0 6Z';

function IvoryCoast() {
  const ribs = line('M0 15V58M-8 18Q-10 38-6 56M8 18Q10 38 6 56', 2.6, true);
  return (
    <>
      {line('M8 28Q70 14 130 24T232 20', 7)}
      {at(
        28,
        24,
        0.8,
        <>
          {ink(cocoaLeaf)}
          {line('M8 1Q30 0 48 3', 2.8, true)}
        </>,
        100,
      )}
      {at(
        196,
        27,
        0.9,
        <>
          {ink(cocoaLeaf)}
          {line('M8 1Q30 0 48 3', 2.6, true)}
        </>,
        50,
      )}
      {at(
        75,
        20,
        0.6,
        <>
          {ink(cocoaLeaf)}
          {line('M10 1Q30 0 46 3', 3.6, true)}
        </>,
        -20,
      )}
      {[
        [54, 21, 0.95, 8],
        [106, 21, 1.08, -4],
        [158, 27, 0.95, 5],
      ].map(([x, y, scale, angle], i) => (
        <g key={x}>
          {at(
            x,
            y,
            scale,
            <>
              {line('M0-4V10', 4)}
              {ink(pod)}
              {i < 2 ? (
                ribs
              ) : (
                <>
                  {cut('M0 13Q9 15 10.5 31 11 50 2 62L0 66l-2-4Q-11 50-10.5 31-9 15 0 13Z')}
                  <ellipse cy="25" rx="5.2" ry="4.3" />
                  <ellipse cy="37" rx="5.8" ry="4.3" />
                  <ellipse cy="49" rx="5" ry="4.3" />
                </>
              )}
            </>,
            angle,
          )}
        </g>
      ))}
      {stampLabel('IVORY COAST', 120, 133, 20, 'Wide')}
      {stampLabel('CACAO', 206, 100, 15, 'Condensed')}
    </>
  );
}

// A tapering horn swept along an arc: angles in degrees, half-widths at root and tip.
const horn = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, w0: number, w1: number) => {
  const edge = (side: number) =>
    Array.from({ length: 15 }, (_, i) => {
      const t = i / 14;
      const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
      const r = r0 + (r1 - r0) * t + side * (w0 + (w1 - w0) * t);
      return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    });
  return 'M' + [...edge(1), ...edge(-1).reverse()].join('L') + 'Z';
};

function Angola() {
  return (
    <>
      <rect x="6" y="6" width="188" height="188" rx="26" fill="none" stroke="white" strokeWidth="5" />
      {ink(horn(62.6, 84, 47.9, 53.9, -6, -108, 4.5, 1.5))}
      {ink(horn(62.6, 84, 62, 62, -8, -112, 6, 1.7))}
      {repeat(5, (i) => at(62.6, 84, 1, line(`M${63.8 - i * 0.4} 0h7`, 2.4, true), -19 - 9 * i))}
      {ink('M94 92l6-18 30-6 18 36 14 26q5 8 0 15l-10 4-13-10-10-11-1 32H68L68.7 147l3.6 1.7L73.4 135.6l3.3 1.7L77.7 124.3l3.3 1.7L82 113l3.3 1.7L86.4 101.6l3.3 1.7Z')}
      {ink('M99 90 80 76l4 16 14 6Z')}
      {dot(126, 86, 2.4, true)}
      {cut('M131 97l15 26 2 6-5 1-6-9-10-17Z')}
      {line('M166 141l-10 2', 2.2, true)}
      {stampLabel('ANGOLA', 100, 184, 24, 'Wide')}
      {stampLabel('PALANCA', 153, 44, 15, 'Condensed')}
    </>
  );
}

function PixelLion() {
  return (
    <>
      <path d={bricks('4 5 54 57,9 1 8 5,45 1 8 5,21 2 5 3,29 2 5 3,37 2 5 3,1 10 3 5,1 20 3 5,1 30 3 5,1 40 3 5,1 50 3 5,58 10 3 5,58 20 3 5,58 30 3 5,58 40 3 5,58 50 3 5,9 62 5 3,19 62 5 3,29 62 5 3,39 62 5 3,49 62 5 3')} />
      <path fill={paper} d={bricks('16 10 30 24,14 12 34 20')} />
      <path d={bricks('19 16 6 5,37 16 6 5,26 24 10 3,28 27 6 3')} />
      {initial('ক', 31, 48, 18, true)}
    </>
  );
}

function PixelQuetzal() {
  return (
    <>
      <path d={bricks('10 4 12 10,10 1 8 3,22 8 5 3,8 14 16 18,24 16 3 10,2 32 34 3,8 35 6 16,6 51 6 10,8 61 5 7,17 35 6 12,19 47 5 10')} />
      <path fill={paper} d={bricks('15 7 3 3')} />
      {initial('গ', 37, 54, 20)}
    </>
  );
}

function PixelCocoa() {
  return (
    <>
      <path d={bricks('2 2 58 3,15 5 3 3,13 8 6 4,10 12 12 4,8 16 16 6,6 22 20 20,8 42 16 6,10 48 12 4,13 52 6 4,15 56 3 4,45 5 3 3,43 8 6 3,41 11 10 4,39 15 14 10,41 25 10 4,43 29 6 3')} />
      <path fill={paper} d={bricks('12 16 2 30,19 16 2 30,45 13 2 14')} />
      {initial('আ', 45, 47, 22)}
    </>
  );
}

function PixelSable() {
  return (
    <>
      <path d={bricks('33 14 5 14,30 9 6 7,24 5 9 6,15 3 11 5,9 5 8 5,5 8 6 5,3 11 4 5,28 26 12 14,40 30 8 10,48 33 6 7,21 24 7 4,6 38 30 26')} />
      <path fill={paper} d={bricks('34 29 3 3,42 34 8 2')} />
      {initial('অ', 21, 51, 18, true)}
    </>
  );
}

export const regular = {
  RO: [190, 235, Romania],
  NP: [160, 220, Nepal],
  CL: [230, 150, Chile],
  EC: [220, 160, Ecuador],
  LK: [200, 200, SriLanka],
  UG: [160, 225, Uganda],
  CM: [200, 208, Cameroon],
  GT: [150, 235, Guatemala],
  CI: [240, 138, IvoryCoast],
  AO: [200, 200, Angola],
} satisfies Record<string, Regular>;

export const small = {
  RO: (
    <>
      <path d="M24 60l6-10V30h16v8h6V22h24v16h6v-4h16v16l6 10ZM27 27 38 8 49 27ZM49 19 58 2H70l9 17ZM79 31 90 14l11 17ZM12 30l8 22h-5v8H9v-8H4ZM116 30l8 22h-5v8h-6v-8h-5Z" />
      <path fill={paper} d="M58 27h4v7h-4ZM66 27h4v7h-4ZM36 35h4v7h-4ZM88 39h4v6h-4Z" />
    </>
  ),
  NP: (
    <>
      <path d="M3 4Q64 14 125 4" fill="none" stroke="currentColor" strokeWidth="3" />
      {[16, 32, 48, 64, 80, 96, 112].map((x) => (
        <rect key={x} x={x - 5} y={4.5 + (20 * ((x - 3) / 122) * (125 - x)) / 122} width="10" height="11" />
      ))}
      <path d="M3 60 26 32 36 40 58 24 76 42 92 30 125 60Z" />
      <path fill={paper} d="M58 31 47 44l6-2 3 7 5-8 5 7 2-6 5 3Z" />
    </>
  ),
  CL: (
    <>
      {[
        [21, 0.5],
        [56, 0.56],
        [92.7, 0.46],
      ].map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${57 - 100 * s}) scale(${s})`}>
          <path d={moaiHead + 'V100H-8l6-14Z'} />
          <path d="M31 27.5H17" stroke={paper} strokeWidth={3 / s} strokeLinecap="round" />
        </g>
      ))}
      <path d="M8 54h112v6H8Z" />
    </>
  ),
  EC: (
    <>
      <path d="M18 48C14 18 44 4 66 4 92 4 104 22 104 44l-3 6H22Z" />
      <path d="M30 46h17l-2 14H28ZM78 46h17l2 14H80ZM20 42 6 52l15-1Z" />
      <path d="M98 40Q110 36 110 20 110 8 119 8 127 10 126 18 124 26 118 27 118 46 102 52Z" />
      <path
        d="M34 42Q40 20 62 18 86 20 90 42M52 22l-5-9M62 18V9M74 21l5-9M54 28V42M70 28V42"
        fill="none"
        stroke={paper}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="120" cy="15" r="2" fill={paper} />
    </>
  ),
  LK: {
    art: (
      <>
        <path d="M38 60a26 26 0 0 1 52 0Z" />
        <path d="M34 51h60" stroke={paper} strokeWidth="3.4" />
        <g transform="translate(108 34) scale(.8)">
          <Fisher s={0.8} tone="currentColor" depth={30} rod={3} />
        </g>
        <g transform="translate(20 36) scale(-.7 .7)">
          <Fisher s={0.7} tone="currentColor" depth={31} rod={3} />
        </g>
      </>
    ),
    bar: true,
  },
  UG: {
    art: (
      <g transform="translate(-10 0)">
        <path d="M48 59Q46 38 66 28" fill="none" stroke="currentColor" strokeWidth="9" />
        <circle cx="70" cy="26" r="9.5" />
        <path d="M77 19 102 27 77 33ZM74 33q7 7 1 14-7-6-1-14Z" />
        <circle cx="69.5" cy="27.5" r="3.6" fill={paper} />
        {[-80, -56, -32, -8, 16, 40].map((a) => (
          <path
            key={a}
            d="M66 21V3.5"
            transform={`rotate(${a} 66 21)`}
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ))}
      </g>
    ),
    bar: true,
  },
  CM: (
    <>
      <path d={mane(64, 30.5, 14, 23.5, 29, 0)} />
      <circle cx="48.5" cy="8.4" r="5.5" />
      <circle cx="79.5" cy="8.4" r="5.5" />
      <path
        fill={paper}
        d="M64 11Q79 11 82 25 84 38 76 46 70 51 64 51 58 51 52 46 44 38 46 25 49 11 64 11ZM46.5 8.4a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM77.5 8.4a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z"
      />
      <path d="M50 25Q57 19 62 25l2 1.5 2-1.5Q71 19 78 25v4Q71 24 66.5 30v7l4.5 4Q70 45 64 46 58 45 57 41l4.5-4V30Q57 24 50 29Z" />
      <circle cx="55" cy="34" r="2.3" />
      <circle cx="73" cy="34" r="2.3" />
    </>
  ),
  GT: {
    art: (
      <>
        <path d="M4 51 54 45" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="32" cy="31" rx="11.5" ry="17" transform="rotate(-35 32 31)" />
        <circle cx="20" cy="15" r="9.5" />
        <path d="M12 12 3 16l9 4ZM29 14Q30 4 20 4l-3-2-1 4-5-2 1 5H8l3 5Z" />
        <path d="M36 40Q72 66 124 38 74 52 44 36Z" />
        <path d="M40 36Q72 46 112 22 74 34 44 28Z" />
        <circle cx="17" cy="14" r="2.6" fill={paper} />
        <path d="M27 22Q38 30 38 42" fill="none" stroke={paper} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    bar: true,
  },
  CI: (
    <>
      <path d="M4 9Q60 1 124 8" fill="none" stroke="currentColor" strokeWidth="4.5" />
      {[
        [42, 3, 6],
        [80, 2, -5],
      ].map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 2Q12 4 14 21 14 38 3 48L0 53l-3-5Q-14 38-14 21-12 4 0 2Z" />
          <path
            d="M0 10V42M-7.5 12Q-9 26-6 38M7.5 12Q9 26 6 38"
            fill="none"
            stroke={paper}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M100 6Q124 10 122 44 102 36 100 6ZM20 6Q2 12 4 42 20 34 20 6Z" />
    </>
  ),
  AO: (
    <>
      <path d="M74.7 23.7A27.7 27.7 0 0 0 36 3.5 23.5 23.5 0 0 1 68 24.5Z" />
      <path d="M60 31 62.5 23 75 20.5 83 36 88.5 47Q91 50 88.5 53L84 55 79 50.5 75 46 74.5 60H49Q51 44 60 31Z" />
      <path d="M62 29 52 23 55 31 61 34Z" />
      <path fill={paper} d="M76 33 83.5 46 86 50 83.5 51.5 80 46.5 74 36Z" />
      <circle cx="73.4" cy="28.3" r="1.6" fill={paper} />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  RO: [62, 64, PixelBran],
  NP: [66, 58, PixelHimal],
  CL: [50, 70, PixelMoai],
  EC: [70, 56, PixelTortoise],
  LK: [64, 62, PixelStilt],
  UG: [56, 66, PixelCrane],
  CM: [62, 66, PixelLion],
  GT: [50, 70, PixelQuetzal],
  CI: [62, 62, PixelCocoa],
  AO: [58, 66, PixelSable],
} satisfies Record<string, Compact>;
