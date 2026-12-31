import { type ReactNode, useId } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

const flip = (width: number, node: ReactNode) => <g transform={`translate(${width} 0) scale(-1 1)`}>{node}</g>;

function BridgeTower() {
  return (
    <>
      {ink('M-14 2V-46l2.25-11 2.25 11 1.5 1L-2.5-62h5L8-45l1.5-1 2.25-11L14-46V2Z')}
      {ink('M-15.5-47h31v3.2h-31ZM-18.5 0h37l1.5 12h-40Z')}
      {line('M0-62v-4.5', 2.4)}
      {cut('M-4.6 0v-9.5Q-4.6-14 0-17.5 4.6-14 4.6-9.5V0Z')}
      {repeat(3, (j) =>
        repeat(3, (i) => at(-5.8 + i * 5.8, -22.5 - j * 8.6, 1, cut('M-1.4 5.5V1.9L0 0l1.4 1.9V5.5Z'))),
      )}
      {line('M-14 6.5h9M5 6.5h9', 1.9, true)}
      {line('M-2.4-51.5h4.8', 1.9, true)}
    </>
  );
}

function BridgeSide() {
  return (
    <>
      {ink('M64.5 51Q50 82 25 79.5V85Q49 92 64.5 65Z')}
      {line('M61 63.5Q49.5 84.5 30 82.3', 2.1, true)}
      {line('M24 99h41M32 85v14M39 85.3v13.7M46 83v16M53 78.5v20.5M59.5 71.5V99', 2.5)}
      {ink('M11.5 80h14v24h-14ZM9.5 80.5L18.5 69l9 11.5ZM10.6 103h21.4v7H10.6Z')}
      {cut('M15.6 99.2v-5q2.9-5 5.8 0v5Z')}
      {line('M12 106.6h7m4 0h6', 2, true)}
      {ink('M94.2 95.7l19.15-10.94 2.3 3.28L98.8 102.3Z')}
      {line('M100 97.2l8-4.9', 1.9, true)}
    </>
  );
}

function TowerBridge() {
  return (
    <>
      <rect x="5" y="14" width="230" height="122" fill="none" stroke="white" strokeWidth="4" />
      {repeat(17, (i) => (
        <rect x={3 + i * 14.18} y="6" width="7.09" height="8" />
      ))}
      {line('M5 150h230M5 136v14M235 136v14', 3.4)}
      {repeat(19, (i) => line(`M${6.5 + i * 12} 137.5l11 11m0-11-11 11`, 2.3))}

      {dot(121, 35, 5.6)}
      {repeat(7, (i) => at(121, 35, 1, line(i % 2 ? 'M-10.4 0h-2.6' : 'M-10.4 0h-4.2', 2.5), i * 30))}
      {line('M14 41h22M22 46.8h24M12 52.6h14', 2.6)}
      {line('M192 41h30M186 46.8h18M210 46.8h16M198 52.6h22', 2.6)}

      {at(80, 99, 1.18, <BridgeTower />)}
      {at(160, 99, 1.18, <BridgeTower />)}
      {line('M96 45.5h48M96 59.3h48', 2.8)}
      {line('M108.25 45.5v13.8M120 45.5v13.8M131.75 45.5v13.8', 2.2)}
      {repeat(4, (i) => line(`M${96.5 + i * 11.75} 45.5l11.75 13.8m0-13.8-11.75 13.8`, 2.2))}
      <BridgeSide />
      {flip(240, <BridgeSide />)}

      {ink('M109 104h6v-4.5h9v4.5h1.6v-8h3.4v8h3l-3 6.2h-17Z')}
      {line('M112.5 104.5v-6.5', 2.4)}
      {line(
        'M12 118h20m7 0h14M60 118h12m7 0h22m8 0h14m7 0h19m8 0h14M188 118h14m7 0h18M72 123.8h14m8 0h24m7 0h11m8 0h28M72 129.6h8m7 0h20m8 0h30m7 0h10',
        2.6,
      )}
      {stampLabel('TOWER', 34, 33, 13, 'Condensed')}
      {stampLabel('BRIDGE', 206, 33, 13, 'Condensed')}
      {stampLabel('LONDON', 38, 131, 11)}
      {stampLabel('1894', 205, 131, 11)}
      {stampLabel('UNITED KINGDOM', 120, 172, 20)}
    </>
  );
}

const lancet = (x: number, top: number, w: number, h: number) =>
  `M${x - w / 2} ${top + h}V${top + w * 0.8}L${x} ${top}l${w / 2} ${w * 0.8}V${top + h}Z`;

// One storey of a brick tower 23 wide, centred on x, floor at y.
function Storey({ x, y, pair }: { x: number; y: number; pair: boolean }) {
  return (
    <>
      {line(`M${x - 8.8} ${y - 12.3}h7m3.6 0h7`, 1.9, true)}
      {pair ? (
        cut(lancet(x - 4.4, y - 10, 2.8, 7.6) + lancet(x + 4.4, y - 10, 2.8, 7.6))
      ) : (
        <>
          {cut(lancet(x, y - 10.4, 3.2, 8.2))}
          {line(`M${x - 8.6} ${y - 7.6}h3.8M${x + 4.8} ${y - 4}h3.8`, 1.9, true)}
        </>
      )}
    </>
  );
}

function Rosette() {
  return (
    <>
      {repeat(8, (i) => at(0, 0, 1, ink('M0 1Q-4.6-6 0-12Q4.6-6 0 1Z'), i * 45))}
      {dot(0, 0, 2.1, true)}
    </>
  );
}

function Krakow() {
  const id = useId();
  return (
    <>
      <path d="M12 229V92Q12 40 88 8Q164 40 164 92V229Z" fill="none" stroke="white" strokeWidth="4.5" />
      {line('M12 199.5h152', 3)}
      {stampLabel('পোল্যান্ড', 88, 220, 19)}
      {ink('M29 209l4 4-4 4-4-4ZM147 209l4 4-4 4-4-4Z')}
      {at(24, 25, 1, <Rosette />, 22.5)}
      {at(152, 25, 1, <Rosette />, 22.5)}
      <path id={id} d="M90 27Q145.5 50 147 96" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 14, letterSpacing: 1.6 }}>
        <textPath href={'#' + id} startOffset="50%">
          KRAKOW
        </textPath>
      </text>

      <path
        d="M131.5 114h17q4-1 2.5-4.5-2-3-5.5-1.5-2-5-7-3.5-4 1.5-3.5 5-4.5 1-3.5 4.5ZM20 126h17q4-1 2.5-4.5-2-3-5.5-1.5-2-5-7-3.5-4 1.5-3.5 5-4.5 1-3.5 4.5Z"
        fill="none"
        stroke="white"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {line('M23 134.5h11', 2.6)}

      <g transform="translate(-4.38 -2.92) scale(1.11)">
        {ink('M46.5 172V93H45V90h26v3h-1.5V124l11-14 11 14V93H90V90h26v3h-1.5V172Z')}
        {ink('M49 91V66h-.8l2.1-12 2.1 12h1.5l2.3-17 2.3 17h3.1l2.3-17 2.3 17h1.5l2.1-12 2.1 12h-.8V91Z')}
        {ink('M54 66L58 29l4 37ZM52.5 46.5h11v-4.8l-2.7 2.3L58 38.8l-2.8 5.2-2.7-2.3Z')}
        {line('M58 44V31.5', 2.5)}
        {line('M50 74l-7.5-3', 2.5)}
        {ink('M43.5 67.2l-4.2 1.3 2 5.2Z')}
        {ink(
          'M96.5 92v-7.5h13V92ZM95 85.5Q92.5 76 100 70.5l1-4.5h4l1 4.5q7.5 5.5 5 15ZM100.8 66.5v-8h4.4v8ZM99.5 59q3.5-6.5 7 0ZM90.5 90.5V88q0-3 2.5-4.5 2.5 1.5 2.5 4.5v2.5ZM110.5 90.5V88q0-3 2.5-4.5 2.5 1.5 2.5 4.5v2.5Z',
        )}
        {line('M103 56v-6.5M93 84v-3M113 84v-3', 2.4)}
        {line('M99 84Q97 77 102 71.5M107 84q2-7-3-12.5', 1.9, true)}
        {repeat(6, (k) => (
          <Storey x={58} y={172 - k * 13.2} pair={k % 2 === 1} />
        ))}
        {repeat(6, (k) => (
          <Storey x={103} y={172 - k * 13.2} pair={k % 2 === 0} />
        ))}
        {cut(lancet(54.6, 80.5, 2.7, 8) + lancet(61.4, 80.5, 2.7, 8) + lancet(54.6, 68.5, 2.7, 8) + lancet(61.4, 68.5, 2.7, 8))}
        {cut('M72.3 147V125.5l8.2-10.5 8.2 10.5V147Z')}
        {ink(lancet(80.5, 120.5, 6, 23))}
        {cut(lancet(80.5, 159.5, 5, 12.5) + 'M73 152h2.2v6H73ZM85.8 152H88v6h-2.2Z')}

        {cut('M100.6 172V127h49V172Z')}
        {line('M104 172V134q3-4.5 6 0t6 0 6 0 6 0 6 0 6 0 6 0V172M104 145h42M104 155h42', 2.5)}
        {repeat(4, (i) => ink(`M${107.6 + i * 9.6} 172v-9q3.2-6.5 6.4 0v9Z`))}
        {repeat(7, (i) => ink(`M${106.5 + i * 5.5} 145.5v-5q1.7-3 3.4 0v5Z`))}
      </g>

      {line('M19 188h138', 2.8)}
      {line('M20 194h5m6 0h7m6 0h4m6 0h6m6 0h5m6 0h7m6 0h5m6 0h6m6 0h4m6 0h7m6 0h5m6 0h4', 2.6)}
      {line('M21.5 188V163M18.5 163h6', 2.6)}
      {ink('M19.5 162.5l-1-8 3-3.5 3 3.5-1 8ZM19 188l1-3.5h3l1 3.5Z')}
      {ink('M27 173l7-8.5 7 8.5Z')}
      {line('M34 172v16M30 181h8', 2.6)}

      {stampLabel('82 M', 141, 130, 9.5)}
    </>
  );
}

function PixelKrakow() {
  return (
    <>
      <path d="M8 46V18h2v-4h2v-4h-2V8h4V2h2v6h4v2h-2v4h2v4h2v18h2v-4h2v-2h2v2h2v4h2V24h2v-4h2v-2h2v-4h2v4h2v2h2v4h2v22h6v22H4V46Z" />
      <path fill={paper} d="M12 22h2v4h-2ZM16 22h2v4h-2ZM12 32h2v4h-2ZM16 32h2v4h-2ZM36 30h2v4h-2ZM40 30h2v4h-2ZM38 38h2v4h-2ZM26 38h2v6h-2Z" />
      {initial('প', 28, 57, 16, true)}
    </>
  );
}

// A Ukrainian Baroque dome: a bulb that pinches to a neck, then a small cap and a cross.
const pear = (x: number, y: number, w: number) => {
  const p = (dx: number, dy: number) => `${+(x + dx * w).toFixed(2)} ${+(y - dy * w).toFixed(2)}`;
  return `M${p(-0.36, 0)}C${p(-0.64, 0.12)} ${p(-0.6, 0.5)} ${p(-0.2, 0.68)}C${p(-0.07, 0.75)} ${p(-0.1, 0.85)} ${p(-0.1, 0.92)}H${+(x + 0.1 * w).toFixed(2)}C${p(0.1, 0.85)} ${p(0.07, 0.75)} ${p(0.2, 0.68)}C${p(0.6, 0.5)} ${p(0.64, 0.12)} ${p(0.36, 0)}Z`;
};

function Dome({ x, y, w, drum }: { x: number; y: number; w: number; drum: number }) {
  return (
    <>
      {ink(pear(x, y, w) + `M${x - 0.3 * w} ${y + drum}V${y - 1}h${0.6 * w}V${y + drum}Z`)}
      {dot(x, y - w * 0.98, Math.max(1.7, w * 0.16))}
      {line(`M${x} ${y - w}v-8M${x - 2.2} ${y - w - 5.2}h4.4`, 2.4)}
      {w > 12 && line(`M${x - 0.3 * w} ${y - 0.12 * w}Q${x - 0.42 * w} ${y - 0.4 * w} ${x - 0.13 * w} ${y - 0.6 * w}`, 1.9, true)}
    </>
  );
}

const lozenge = (c: number) =>
  `M${-c / 2} ${-3.5 * c}h${c}v${c}h${c}v${c}h${c}v${c}h${c}v${c}h${-c}v${c}h${-c}v${c}h${-c}v${c}h${-c}v${-c}h${-c}v${-c}h${-c}v${-c}h${-c}v${-c}h${c}v${-c}h${c}v${-c}h${c}Z` +
  `M${-c / 2} ${-1.5 * c}v${c}h${-c}v${c}h${c}v${c}h${c}v${-c}h${c}v${-c}h${-c}v${-c}Z`;

function StitchBand({ x }: { x: number }) {
  const c = 3.1;
  return (
    <>
      <rect x={x - 15.4} y="6.4" width="30.8" height="213.2" fill="none" stroke="white" strokeWidth="2.8" />
      {repeat(6, (i) =>
        at(
          x,
          24.05 + i * 35.6,
          1,
          <>
            <path fillRule="evenodd" d={lozenge(c)} />
            <rect x={-c / 2} y={-c / 2} width={c} height={c} />
          </>,
        ),
      )}
      {repeat(5, (i) => (
        <rect x={x - 1.5 * c} y={41.85 + i * 35.6 - c / 2} width={3 * c} height={c} />
      ))}
    </>
  );
}

function Kyiv() {
  const arch = (x: number, y: number, w: number, h: number) =>
    `M${x - w / 2} ${y}v${-h}q${w / 2} ${-w * 0.75} ${w} 0v${h}Z`;
  return (
    <>
      <StitchBand x={21.8} />
      <StitchBand x={218.2} />

      {/* sky */}
      {dot(183, 64, 11)}
      {line('M170 61h26M170 68.2h26', 3.3, true)}
      {line('M124 51h20M132 56.8h26', 2.6)}
      {stampLabel('KYIV', 142, 38, 22, 'Wide')}
      {stampLabel('76 M', 98, 66, 10)}

      {/* the cathedral */}
      {ink('M85.5 144.5V139H100v-5h14v-5h17v-5h21v5h17v5h14v5h14.5v5.5Z')}
      <Dome x={141.5} y={112.5} w={19} drum={12} />
      <Dome x={122.5} y={121.5} w={13} drum={8} />
      <Dome x={160.5} y={121.5} w={13} drum={8} />
      <Dome x={107} y={127.5} w={11.5} drum={7} />
      <Dome x={176} y={127.5} w={11.5} drum={7} />
      <Dome x={93} y={133.5} w={10} drum={6} />
      <Dome x={190} y={133.5} w={10} drum={6} />
      {cut('M140.4 114.5h2.2v6.5h-2.2ZM121.5 123h2v4h-2ZM159.5 123h2v4h-2Z')}
      {line('M87 144v32M196 144v32M105.2 144v32M123.3 144v32M141.5 144v32M159.7 144v32M177.8 144v32', 2.6)}
      {repeat(6, (i) => ink(arch(96.1 + i * 18.16, 170, 5.2, 9)))}
      {line('M87 151.5h109', 2.4)}

      {/* a chestnut in blossom, in front */}
      <g transform="translate(185 158) scale(.82) translate(-185 -154)">
        <path
          d="M185 142q6-1 7.5 4.5 4 4 1.5 9 1.5 6-4 8-4 4.5-9 1-5-1.5-4.5-7-3-4.5.5-8.5 1-6.5 8-7Z"
          fill="black"
          stroke="black"
          strokeWidth="8.6"
          strokeLinejoin="round"
        />
        {ink('M185 142q6-1 7.5 4.5 4 4 1.5 9 1.5 6-4 8-4 4.5-9 1-5-1.5-4.5-7-3-4.5.5-8.5 1-6.5 8-7Z')}
        {cut(
          [
            [183, 145.5],
            [189.5, 150.5],
            [180.5, 153.5],
            [186.5, 158],
          ]
            .map(([x, y]) => `M${x} ${y}l1.4 3-1.4 3-1.4-3Z`)
            .join(''),
        )}
      </g>
      {line('M185.5 166v10', 3)}

      {/* the bell tower */}
      {line('M45 176V134h36v42M53.5 135v41M72.5 135v41M48.5 100v32h29v-32M55 101v31M71 101v31M51.5 73v25h23V73M55 54v17h16V54M45 147h8.5M45 157h8.5M45 167h8.5M72.5 147H81M72.5 157H81M72.5 167H81', 2.6)}
      {ink('M43 131.3h40v3.7H43ZM46 97.3h34v3.7H46ZM49 70.3h28V74H49ZM53 51.3h20v3.3H53Z')}
      {line('M54.8 140q8.2 6.5 16.4 0M46.3 140q3.4 4.5 6.8 0M73 140q3.4 4.5 6.8 0M56.2 106q6.8 5.5 13.6 0', 2.4)}
      {ink(arch(63, 176, 9, 15) + arch(63, 128, 6, 10) + arch(63, 94, 8, 8.5) + arch(63, 67, 5, 4.5))}
      <Dome x={63} y={51.5} w={17} drum={0.5} />

      {/* ground and the precinct wall */}
      {line('M43.5 176h153', 2.8)}
      {line('M43.5 182.5h153', 3.4)}
      {line('M43.5 191.5h153M44 183v8M62 183v8M81 183v8M100 183v8M120 183v8M140 183v8M159 183v8M178 183v8M196 183v8', 2.6)}

      {stampLabel('UKRAINE', 120, 216, 24)}
    </>
  );
}

function PixelKyiv() {
  return (
    <>
      <path d="M11 68V44h4V34h3v-8h3v-6h2v-2h-4v-6h3v-2h3V6h-3V4h3V2h2v2h3v2h-3v4h3v2h3v6h-4v2h2v6h3v8h3v10h4v24Z" />
      <path fill={paper} d="M25 21h2v3h-2ZM25 28h2v4h-2ZM24 37h4v5h-4Z" />
      {initial('ই', 26, 56, 18, true)}
    </>
  );
}

function Stockholm() {
  const id = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={id} d="M23.22 83.68A78.5 78.5 0 0 1 116.32 23.22" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 13, letterSpacing: 1.5 }}>
        <textPath href={'#' + id} startOffset="50%">
          STOCKHOLM
        </textPath>
      </text>

      {/* a low sun behind the roof */}
      {ink('M65 81.5a15 15 0 0 1 30 0Z')}
      {repeat(7, (i) => at(80, 81.5, 1, line(i % 2 ? 'M19.8 0h5.2' : 'M19.8 0h7.7', 2.6), 195 + i * 25))}

      {/* the copper roof and the Moon Tower */}
      {line('M17.5 100L22 86h97', 2.8)}
      {repeat(15, (i) => line(`M${29 + i * 6} 86l-4.5 14`, 2.2))}
      {cut('M31.6 99V76L40 66l8.4 10v23Z')}
      {ink('M36.5 101V78.5H35L40 71l5 7.5h-1.5V101Z')}
      {line('M40 72v-4.5', 2.4)}
      {ink('M42.8 60.4a4.2 4.2 0 1 0 1.2 6 3.4 3.4 0 1 1-1.2-6Z')}

      {/* the brick wing and the tower */}
      {ink('M16 123v-23h103l0-50h16l1 73ZM117 47.3h20v3.4h-20ZM120.5 48v-9.5h13V48ZM119.3 36.5h15.4v2.6h-15.4ZM123.5 36.8q-1.5-4.5 3.5-7.8 5 3.3 3.5 7.8Z')}
      {line('M127 30v-7', 2.4)}
      {dot(125.1, 22.3, 2.3)}
      {dot(128.9, 22.3, 2.3)}
      {dot(127, 19, 2.3)}
      {cut('M122.8 47.5V43q1.5-2.6 3 0v4.5ZM128.2 47.5V43q1.5-2.6 3 0v4.5Z')}
      {repeat(19, (i) => cut(`M${20 + i * 5} 103h2.1v6h-2.1Z`))}
      {repeat(12, (i) => cut(`M${20 + i * 8} 123v-6.5q2.3-4 4.6 0v6.5Z`))}
      {cut('M126 60h2.2v6.5H126ZM126 80h2.2v6.5H126ZM126 100h2.2v6.5H126Z')}
      {line(
        'M121.5 56h3.4M129.5 62h3.4M122 70h3.4M130 75h3.4M121.5 84h3.4M130.5 90h3M122 95h3.4M130 104h3.4M121.5 110h3.4M128 115h3.4M122.5 119h3',
        1.9,
        true,
      )}
      {line('M15.6 123.2h168', 2.8)}

      {/* the park */}
      {ink('M150 98.5q5-.5 6 4 3 3.500.5 7-1.5 4-6 3.5-5 1-6.5-3.5-2.5-3.500.5-7 1-4 5.5-4Z')}
      {ink('M167 103q4-.5 5 3 2.5 3 0 6-1.5 3-5.5 2.5-4 .5-5-3-2-3 .5-5.5 1-3 5-3Z')}
      {line('M150 111v12M167 113v10M179 122v-14', 2.6)}
      {dot(179, 106.5, 2.4)}
      {stampLabel('106 M', 164, 72, 9)}

      {/* water, the tower's reflection and a steamer */}
      {line(
        'M20 129.5h10M78 129.5h14m7 0h14M119 129.5h16M142 129.5h16m7 0h12M22 135.1h8M80 135.1h20m7 0h7M120 135.1h14M141 135.1h8m7 0h20M26 140.7h5M82 140.7h12m7 0h14M121 140.7h12M140 140.7h18m7 0h8',
        2.6,
      )}
      {ink('M36 136h8v-5.5h7v-3h3.5v3H62V136h10l-4 6.5H40Z')}
      {line('M66.5 136.5v-7.5', 2.4)}

      {line(`M31 154.7${'l5.75-6.4 5.75 6.4'.repeat(12)}`, 2.6)}
      {stampLabel('সুইডেন', 100, 177, 19)}
    </>
  );
}

function PixelStockholm() {
  return (
    <>
      <path d="M14 68V22h-2v-2h2v-6h-2v-2h4v-2h2V5h3v3h2V2h2v6h2V5h3v5h2v2h4v2h-2v6h2v2h-2v46Z" />
      <path fill={paper} d="M16 14h6v6h-6ZM26 14h6v6h-6ZM23 26h2v4h-2ZM23 34h2v4h-2Z" />
      {initial('স', 24, 54, 14, true)}
    </>
  );
}

// Plastered niches: round-headed, pointed or square, set on (x, y) at the foot.
const niche = (kind: 'a' | 'p' | 'r', x: number, y: number, w: number, h: number) =>
  kind === 'r'
    ? `M${x - w / 2} ${y}v${-h}h${w}v${h}Z`
    : kind === 'a'
      ? `M${x - w / 2} ${y}v${-(h - w / 2)}q${w / 2} ${-w * 0.75} ${w} 0v${h - w / 2}Z`
      : `M${x - w / 2} ${y}v${-(h - w)}l${w / 2} ${-w}l${w / 2} ${w}v${h - w}Z`;

function Mir() {
  const corner = (x: number) => `M${x - 11} 102V70h2.5V51h-2L${x} 39l10.5 12h-2v19H${x + 11}v32Z`;
  return (
    <>
      <ellipse cx="118" cy="82" rx="112" ry="76" fill="none" stroke="white" strokeWidth="4.5" />

      {/* sky */}
      {line('M140 44h22M148 49.8h16M22 62h10M25 67.8h7', 2.6)}
      {stampLabel('MIR', 86, 60, 13)}

      <g transform="translate(122 108) scale(1.2) translate(-118 -100)">
        {/* palace roofs behind the walls */}
        {line('M76 78l3-8.5h20l3 8.5M83.5 70v8M89 70v8M94.5 70v8M135 78l3.5-13h21l3.5 13M143 65v13M149 65v13M155 65v13', 2.3)}
        {ink('M140.5 65.5v-5.5h3.5v5.5ZM154 65.5v-5.5h3.5v5.5Z')}

        {/* walls and towers */}
        {ink('M70 102V77h37v25ZM129 102V77h37v25Z')}
        {ink(corner(60) + corner(176) + 'M105.5 102V63h3V40h-2.5L118 26l12 14h-2.5v23h3v39Z')}
        {line('M118 27v-4.5', 2.3)}

        {cut(
          niche('a', 118, 100, 9, 13) +
            niche('a', 118, 83, 3.6, 8) +
            niche('p', 110.5, 83, 3, 7) +
            niche('p', 125.5, 83, 3, 7) +
            [0, 1, 2, 3].map((i) => niche('r', 109.3 + i * 5.8, 72, 3, 4.5)).join('') +
            [112, 118, 124].map((x) => niche('a', x, 49.5, 3, 5.5)).join(''),
        )}
        <circle cx="118" cy="56.5" r="3.2" fill="black" />
        {line('M109 64.5h18M111.5 42h13', 1.7, true)}
        {line('M118 30l-4.5 7.5M118 30l4.5 7.5', 1.7, true)}

        {cut(
          [54.5, 60, 65.5].map((x) => niche('p', x, 79.5, 3, 6)).join('') +
            niche('r', 56, 93, 3.4, 8) +
            niche('r', 64, 93, 3.4, 8) +
            niche('a', 57, 64, 3, 7) +
            niche('a', 63, 64, 3, 7) +
            [170.5, 176, 181.5].map((x) => niche('r', x, 79, 3, 5)).join('') +
            niche('a', 172, 93, 3.6, 8.5) +
            niche('a', 180, 93, 3.6, 8.5) +
            niche('p', 173, 64, 3, 7) +
            niche('p', 179, 64, 3, 7),
        )}
        {line('M52.5 82.5h15M168.5 82.5h15M54 52.5h12M170 52.5h12', 1.7, true)}
        {line('M60 43l-4 5.5M60 43l4 5.5M176 43l-4 5.5M176 43l4 5.5', 1.7, true)}
        {cut(
          [0, 1, 2, 3, 4].map((i) => niche('r', 76.5 + i * 6, 86, 2.2, 4.5)).join('') +
            [0, 1, 2, 3, 4].map((i) => niche('a', 135.5 + i * 6, 87, 2.6, 5.5)).join(''),
        )}
        {line('M74 92h29M133 92h29', 1.7, true)}
      </g>
      {line('M19 110.5h188', 4)}

      {/* a willow on the bank */}
      {ink('M26.5 78q5-.5 7 4 2.5 4 1.5 9 1 6-.5 12.5-1.5-5-3.5-.5-2 5.5-4-1-2 5-4.5 0-1.5-5.5-3 1.5-2-7-1-12.5-1-5 1.5-9 2-4.5 6.5-4Z')}
      {line('M22.5 86.5v9M26.5 84.5v13M30.5 86.5v9', 1.9, true)}
      {line('M26.5 103v7.5', 3)}

      {/* the pond, the reflection and reeds */}
      {line(
        'M27 117h6m6 0h14m6 0h22m6 0h18m7 0h26m7 0h18M198 117h6M42 122.8h20m14 0h10m27 0h26m11 0h8M43 128.6h18m29 0h7m17 0h24m17 0h6M49 134.4h10m13 0h8m35 0h22M96 140.2h8m13 0h18m13 0h9M104 146h6m11 0h10m9 0h7',
        2.6,
      )}
      {line('M176 137v-14M183 134.5v-8.5M190 131v-7', 2.4)}
      <ellipse cx="176" cy="121.5" rx="2" ry="4.5" />
      <ellipse cx="183" cy="124.5" rx="2" ry="4.5" />
      <ellipse cx="190" cy="122.5" rx="2" ry="4.5" />

      {stampLabel('বেলারুশ', 118, 190, 24)}
      {[44, 176].map((x) => (
        <g key={x}>{ink(niche('a', x, 188, 4.4, 9) + niche('r', x + 8, 188, 4.4, 9) + niche('a', x + 16, 188, 4.4, 9))}</g>
      ))}
    </>
  );
}

function PixelMir() {
  return (
    <>
      <path d="M10 68V32h6V16h-4v-2h4v-4h4V6h2V2h4v4h2v4h4v4h4v2h-4v16h6v36Z" />
      <path fill={paper} d="M19 20h2v6h-2ZM23 20h2v6h-2ZM27 20h2v6h-2ZM13 35h4v3h-4ZM22 35h4v3h-4ZM31 35h4v3h-4Z" />
      {initial('ব', 24, 53, 18, true)}
    </>
  );
}

function Wien() {
  const arch = (x: number, y: number, w: number, h: number) =>
    `M${x - w / 2} ${y}v${-h}q${w / 2} ${-w * 0.75} ${w} 0v${h}Z`;
  const zigzag = (y: number) => `M64 ${y + 2.6}${'l4.5-5.2 4.5 5.2'.repeat(8)}`;
  return (
    <>
      {/* a Hoffmann border of squares */}
      {repeat(16, (i) => (
        <path d={`M${5 + i * 12} 5h6v6h-6ZM${5 + i * 12} 193h6v6h-6Z`} />
      ))}
      {repeat(15, (j) => (
        <path d={`M5 ${16.75 + j * 11.75}h6v6H5ZM185 ${16.75 + j * 11.75}h6v6h-6Z`} />
      ))}
      <rect x="16.5" y="16.5" width="163" height="171" fill="none" stroke="white" strokeWidth="2.8" />

      {/* sky */}
      {stampLabel('WIEN', 54, 44, 18)}
      {dot(40, 72, 5.5)}
      {repeat(10, (i) => at(40, 72, 1, line(i % 2 ? 'M9.8 0h2.6' : 'M9.8 0h4.4', 2.5), i * 36))}
      {stampLabel('136 M', 146, 60, 11)}
      {line('M124 88h22M136 93.8h24', 2.6)}

      {/* the north tower's cap, the patterned roof and the nave */}
      {ink('M71 108.5v-5h10v5ZM70 104q0-6.5 6-8 6 1.5 6 8Z')}
      {line('M76 96.5v-4', 2.4)}
      {ink('M60 141.5v-34h83.5l5.5 34Z')}
      {line(zigzag(114) + zigzag(119.4) + zigzag(124.8), 2.1, true)}
      {repeat(9, (i) => cut(`M${68.5 + i * 9} 131.4l2 2.6-2 2.6-2-2.6Z`))}
      {line('M74.6 141v29M122.5 141v29M135 141v29M147.5 141v29', 2.6)}
      {ink([68.3, 81.3, 116.25, 128.75, 141.25].map((x) => lancet(x, 146, 3.4, 18)).join(''))}

      {/* the west front */}
      {ink('M30 170v-57.5L34 100l4 12.5V170ZM54 170v-57.5L58 100l4 12.5V170ZM29 125.5h10v2.6H29ZM53 125.5h10v2.6H53Z')}
      {cut(
        [34, 58]
          .map((x) => `M${x - 1.1} 156v-6h2.2v6ZM${x - 1.1} 139v-6h2.2v6ZM${x - 1.1} 121.5v-5h2.2v5Z`)
          .join(''),
      )}
      {line('M38 128.5h16M38.5 128L46 117l7.5 11M23 170v-26l7-5', 2.6)}
      {ink(arch(46, 170, 6, 8) + lancet(46, 134, 4.4, 18))}

      {/* low roofs of the city */}
      {line('M153.8 170v-11.5M163.5 170v-17M174 170v-17M163.5 161.5H174', 2.6)}
      {ink('M152.5 159l6-9 6.5 9ZM162 153.5l2.5-9.5h7.5l3 9.5ZM168.5 145v-4.5h3v4.5ZM157 170v-6.5h3v6.5Z')}

      {/* the south tower, in front */}
      {cut('M84.6 168.6V92h28.8v76.6Z')}
      {line('M88 170v-42M110 170v-42M90 127V96M108 127V96M92.5 95V72M105.5 95V72M91 112l8-11.5 8 11.5', 2.6)}
      {ink(
        'M86.5 126.5h25v3.2h-25ZM88.5 94.5h21v3.2h-21ZM91 70.5h16v3H91ZM92.5 71.5L99 27l6.5 44.5ZM86 127l2.5-11 2 11ZM109.5 127l2-11 2.5 11ZM88.5 95l2.3-11 2.2 11ZM105 95l2.2-11 2.3 11ZM91 71l1.8-10 2.2 10ZM103 71l2.2-10 1.8 10Z',
      )}
      {ink(
        [65, 58, 51, 44, 37]
          .map((y) => {
            const e = (6.5 * (y - 27)) / 44.5;
            return `M${99 - e + 0.6} ${y + 2.2}l-3.4-2.6 4-2ZM${99 + e - 0.6} ${y + 2.2}l3.4-2.6-4-2Z`;
          })
          .join(''),
      )}
      {line('M99 40V25.5', 2.4)}
      {dot(99, 24.5, 2)}
      {ink(lancet(95, 136, 3.6, 26) + lancet(103, 136, 3.6, 26) + lancet(99, 108.5, 5, 15) + lancet(99, 77.5, 3.4, 13.5))}
      {cut('M99 59.5l1.5 3.5-1.5 3.5-1.5-3.5ZM99 48.5l1.2 2.8-1.2 2.8-1.2-2.8Z')}

      {/* the paved square */}
      {line(
        'M16.5 170h163M16.5 178.75h163M30 170v8.75M52 170v8.75M74 170v8.75M96 170v8.75M118 170v8.75M140 170v8.75M162 170v8.75M41 178.75v8.75M63 178.75v8.75M85 178.75v8.75M107 178.75v8.75M129 178.75v8.75M151 178.75v8.75M171 178.75v8.75',
        2.5,
      )}

      {stampLabel('অস্ট্রিয়া', 98, 226, 24)}
    </>
  );
}

function PixelWien() {
  return (
    <>
      <path d="M6 64V38h2v-4h2v-4h2v-4h2v-4h24v42ZM41 64V44h2V30h2V16h2V2h2v14h2v14h2v14h2v20ZM4 60h53v4H4Z" />
      <path
        fill={paper}
        d="M12 32h4v2h-4ZM14 30h4v2h-4ZM16 28h4v2h-4ZM18 30h4v2h-4ZM20 32h4v2h-4ZM22 30h4v2h-4ZM24 28h4v2h-4ZM26 30h4v2h-4ZM28 32h4v2h-4ZM30 30h4v2h-4ZM32 28h4v2h-4ZM12 40h4v2h-4ZM14 38h4v2h-4ZM16 36h4v2h-4ZM18 38h4v2h-4ZM20 40h4v2h-4ZM22 38h4v2h-4ZM24 36h4v2h-4ZM26 38h4v2h-4ZM28 40h4v2h-4ZM30 38h4v2h-4ZM32 36h4v2h-4ZM47 34h2v6h-2ZM47 48h2v6h-2Z"
      />
      {initial('অ', 22, 52, 16, true)}
    </>
  );
}

function PixelBridge() {
  const tower = 'M6 58V14h2v-4h2V6h2V2h4v4h2v4h2v4h2v44ZM4 54h20v4H4Z';
  const cuts = 'M12 46h4v8h-4ZM10 20h2v4h-2ZM16 20h2v4h-2ZM10 30h2v4h-2ZM16 30h2v4h-2ZM10 38h2v4h-2ZM16 38h2v4h-2Z';
  return (
    <>
      <path d={tower} />
      <path d={tower} transform="translate(36 0)" />
      <path d="M22 18h20v6H22ZM22 52v-4h4v-2h2v4h-2v2ZM42 52v-4h-4v-2h-2v4h2v2Z" />
      <path fill={paper} d={cuts} />
      <path fill={paper} d={cuts} transform="translate(36 0)" />
      <path fill={paper} d="M26 20h2v2h-2ZM31 20h2v2h-2ZM36 20h2v2h-2Z" />
      <path d="M2 62h10v4H2ZM16 62h14v4H16ZM34 62h14v4H34ZM52 62h10v4H52Z" />
      {initial('য', 32, 35, 14)}
    </>
  );
}

const bridgeSide = (
  <>
    <path
      d="M52 49l9-6M36 25Q29 42 8 40.5M8 48.5h28M15 40v8.5M22 38.5v10M29 35v13.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
    />
    <path d="M3 38l4.5-6 4.5 6v15H3Z" />
  </>
);

export const regular = { GB: [240, 178, TowerBridge], PL: [176, 234, Krakow], UA: [240, 226, Kyiv], SE: [200, 200, Stockholm], BY: [236, 196, Mir], AT: [196, 234, Wien] } satisfies Record<string, Regular>;
export const small = {
  GB: (
    <>
      {[44, 84].map((x) => (
        <g key={x} transform={`translate(${x} 49)`}>
          <path d="M-8 0V-29l1.6-8 1.6 8h.8l3-13h2l3 13h.8l1.6-8 1.6 8V0h3l1 4.5h-24l1-4.5Z" />
          <path
            fill={paper}
            d="M-3 0v-7q3-5.5 6 0v7ZM-4.6-11.5h2.6v-5l-1.3-1.6-1.3 1.6ZM2-11.5h2.6v-5l-1.3-1.6-1.3 1.6Z"
          />
        </g>
      ))}
      <path d="M52 22h24M52 30h24M52 30l6-8 6 8 6-8 6 8" fill="none" stroke="currentColor" strokeWidth="2.6" />
      {bridgeSide}
      <g transform="translate(128 0) scale(-1 1)">{bridgeSide}</g>
      <path d="M4 58h18m6 0h24m6 0h12m6 0h26m6 0h16" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  PL: (
    <>
      <path d="M32 58V26h-1.5v-3H34v-7l1.6-7 1.6 7L39.2 2h1.6l2 14 1.6-7 1.6 7v7h3.5v3H48v18l8-9 8 9V26h-1.5v-3h3.7Q64.5 17 70 14l.5-3.5h3l.5 3.5q5.5 3 3.8 9h3.7v3H80V58ZM36.5 7.5h7v3h-7Z" />
      <path d="M85 58V40q2.5-4 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0V58Z" />
      <path d="M4 58.5h121M72 11V5M16 57V41" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M13.2 42l-.8-6.5 3.6-3.5 3.6 3.5-.8 6.5Z" />
      <path
        fill={paper}
        d={
          lancet(37.2, 30, 2.4, 6.5) +
          lancet(42.8, 30, 2.4, 6.5) +
          lancet(37.2, 43, 2.4, 6.5) +
          lancet(42.8, 43, 2.4, 6.5) +
          lancet(72, 30, 3, 7) +
          lancet(69.2, 43, 2.4, 6.5) +
          lancet(74.8, 43, 2.4, 6.5) +
          lancet(56, 41, 3.4, 9) +
          [0, 1, 2, 3].map((i) => `M${88 + i * 9.2} 57v-6q2.6-5 5.2 0v6Z`).join('')
        }
      />
      <path d="M88.5 45h33" fill="none" stroke={paper} strokeWidth="2" />
      <path
        d="M99 27h16q4-1 2-4.5-2-2.5-5-1.5-2-5-7-3-3.5 1.5-3 4.5-4 .5-3 4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </>
  ),
  UA: (
    <>
      <path d={'M11 58V40.5h2.5v-12H16V18h12v10.5h2.5v12H33V58Z' + pear(22, 19, 12)} />
      <path d={'M43 58V44h7.5v-5h7v2h7v-6h7v3h7v-8h9v8h7v-3h7v6h7v-2h7v5H123v14Z' + pear(83, 30.5, 13) + pear(68, 35.5, 9.5) + pear(98, 35.5, 9.5) + pear(54, 39.5, 8.5) + pear(112, 39.5, 8.5)} />
      <path
        d="M4 58.5h121M22 8V2M19.5 4.5h5M83 20v-8.5M68 28v-7M98 28v-7M54 33v-6.5M112 33v-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
      />
      <path
        fill={paper}
        d={
          'M19.5 57v-6.5q2.5-4 5 0V57ZM20.3 37v-4q1.7-3 3.4 0v4ZM20.5 25.5v-3q1.5-2.5 3 0v3Z' +
          [52, 67.5, 83, 98.5, 114].map((x) => `M${x - 1.7} 55v-4.5q1.7-3 3.4 0V55Z`).join('')
        }
      />
    </>
  ),
  SE: (
    <>
      <path d="M12 52V37l3.5-9H92V19h-1.5v-3H93.5V10.5h-1V8h3q-.5-2 2.5-3.5 3 1.5 2.5 3.5h3v2.5h-1V16h3v3H104l1 33Z" />
      <circle cx="96.5" cy="4.2" r="1.6" />
      <circle cx="99.5" cy="4.2" r="1.6" />
      <circle cx="98" cy="2.8" r="1.6" />
      <path d="M23 30V24h-1l4-5 4 5h-1v6ZM28.2 10.5a3.5 3.5 0 1 0 1 5 2.8 2.8 0 1 1-1-5ZM47.5 24.5a10.5 10.5 0 0 1 21 0Z" />
      <circle cx="115" cy="38" r="5.5" />
      <path
        d="M6 52h118M26 20v-3M115 42v10M44.8 19.7l-4.2-1.5M49.9 13l-2.9-3.4M58 10.5V6M66.1 13l2.9-3.4M71.2 19.7l4.2-1.5M10 58.3h14m6 0h30m6 0h18m6 0h12m6 0h12"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        fill={paper}
        d={
          'M95 15.5v-3.5h2v3.5ZM99 15.5v-3.5h2v3.5ZM97 26h2.2v5H97ZM97 38h2.2v5H97Z' +
          [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `M${16 + i * 9.5} 50.5V46.5q2.5-4 5 0v4Z`).join('') +
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => `M${17 + i * 5.2} 39h2.2v3.5h-2.2Z`).join('')
        }
      />
      <path d="M14 36.8h75" fill="none" stroke={paper} strokeWidth="2" />
    </>
  ),
  BY: (
    <>
      <path
        d={
          [26, 102].map((x) => `M${x - 9} 45.5V24h2V14h-2.5L${x} 5l9.5 9H${x + 7}v10h2v21.5Z`).join('') +
          'M54 45.5V20h2V9h-2.5L64 2l10.5 7H72v11h2v25.5ZM34 45.5V29h21v16.5ZM73 45.5V29h21v16.5ZM8 42.5h112v3H8Z'
        }
      />
      <path
        fill={paper}
        d={
          niche('a', 64, 45.5, 7, 10) +
          niche('a', 64, 31, 3, 6) +
          niche('r', 59, 31, 2.6, 5) +
          niche('r', 69, 31, 2.6, 5) +
          niche('p', 23, 37, 3, 7) +
          niche('p', 29, 37, 3, 7) +
          niche('a', 26, 22.5, 3, 6) +
          niche('a', 99, 37, 3, 7) +
          niche('a', 105, 37, 3, 7) +
          niche('r', 102, 22.5, 3, 5.5) +
          [0, 1, 2].map((i) => niche('r', 39 + i * 5.5, 37, 2.4, 4) + niche('r', 78 + i * 5.5, 37, 2.4, 4)).join('')
        }
      />
      <circle cx="64" cy="15" r="2.6" fill={paper} />
      <path
        d="M10 50.3h16m6 0h22m6 0h28m6 0h20M19 56.6h14M56 56.6h16M95 56.6h14"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
    </>
  ),
  AT: (
    <>
      <path d="M12 58V31l3-9 3 9v11h8V31l3-9 3 9v27ZM35 58V44h-1V27h65l6.5 17H104v14ZM63 44V24h-1.5L69 2l7.5 22H75v20Z" />
      <path d="M110 58V48.5l6-6.5 6 6.5V58Z" />
      <circle cx="20" cy="9" r="4.5" />
      <path d="M4 58.5h120" fill="none" stroke="currentColor" strokeWidth="3" />
      <path
        fill={paper}
        d={
          'M59.5 27h2v17h-2ZM76.5 27h2v17h-2ZM20 57v-5q2-3.5 4 0v5ZM114.5 57v-5h3v5Z' +
          [40, 48, 56, 84, 92, 100].map((x) => lancet(x, 47, 2.6, 8)).join('') +
          lancet(69, 29, 3.2, 10) +
          lancet(69, 45, 3.2, 9) +
          lancet(22, 44.5, 2.4, 5)
        }
      />
      <path
        d="M38 35l3.5-4 3.5 4 3.5-4 3.5 4 3.5-4M38 40.5l3.5-4 3.5 4 3.5-4 3.5 4 3.5-4M81 35l3.5-4 3.5 4 3.5-4 3.5 4 3.5-4M81 40.5l3.5-4 3.5 4 3.5-4 3.5 4 3.5-4 3.5 4"
        fill="none"
        stroke={paper}
        strokeWidth="2"
      />
    </>
  ),
} satisfies Record<string, Small>;
export const compact = { GB: [64, 68, PixelBridge], PL: [56, 70, PixelKrakow], UA: [52, 70, PixelKyiv], SE: [48, 70, PixelStockholm], BY: [48, 70, PixelMir], AT: [60, 66, PixelWien] } satisfies Record<string, Compact>;
