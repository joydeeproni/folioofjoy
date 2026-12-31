import { useId } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, sans, type Small, stampLabel } from './kit';

const falcon =
  'M56 131Q57 125 63 123Q66 116 74 117Q83 118 87 125Q96 131 98 148L102 196H92L88 176Q80 178 74 174Q64 164 62 150Q61 142 64 137L61 135Q59 138 56 134Z';
const breast = 'M67 140Q65 150 69 160Q73 168 80 170Q84 158 80 148Q76 141 67 140Z';
const dove =
  'M-2 15L4 12Q8 7 13 10Q12-2 18-10Q21-3 21 4Q26-6 36-12Q36 2 30 12Q40 10 51 10Q52 20 42 24Q34 32 22 30Q8 28 4 18Z';
const bison =
  'M36 97Q32 86 42 74L52 62Q64 30 92 22Q114 20 134 40Q162 42 180 52Q192 60 192 78L190 112H181L178 88Q172 82 168 86L169 112H160L157 88Q136 92 118 92L115 112H106L104 97Q96 104 90 101L89 112H80L78 100Q70 116 62 106Q59 100 60 95Q46 104 36 97ZM54 70Q40 64 44 46Q50 58 62 60Z';
const violin =
  'M0-32C11-32 18-27 18-17C18-11 15-7 17-3Q9 5 18 13C23 17 25 25 25 34C25 46 14 52 0 52C-14 52-25 46-25 34C-25 25-23 17-18 13Q-9 5-17-3C-15-7-18-11-18-17C-18-27-11-32 0-32ZM-3.5-30v-30h-1.5v-12h10v12h-1.5v30Z';
const car =
  'M2 44V30Q0 20 6 14L4 12Q30 16 52 20Q58 2 78 0H98Q112 2 120 20Q142 20 152 26Q160 30 160 40V44H150.5A15.5 15.5 0 0 0 119.5 44H50.5A15.5 15.5 0 0 0 19.5 44ZM156 39h8v6h-8ZM-2 38h6v6h-6Z';
const carGlass = 'M62 18Q66 6 78 5H86V18ZM91 5H98Q108 6 113 18H91Z';
const fish =
  'M74 66Q84 46 108 44Q128 44 140 58L158 46Q154 66 158 86L140 74Q128 90 108 88Q84 86 74 66ZM94 47Q108 30 132 40L128 50ZM100 86L126 84 128 94Q112 100 100 86Z';

function Azerbaijan() {
  const id = useId();
  return (
    <>
      <rect x="4.5" y="4.5" width="151" height="221" fill="none" stroke="white" strokeWidth="5" />
      {ink('M17 140C11 104 23 76 51 50C47 82 57 108 53 140Z')}
      {ink('M62 140C54 96 66 54 86 18C92 56 106 96 98 140Z')}
      {ink('M107 140C103 108 113 82 109 50C137 76 149 104 143 140Z')}
      <clipPath id={id + 'lit'}>
        <path d="M37 137C35 112 39 90 48 68C46 92 51 112 49.5 137ZM80 137C77 100 80 70 86 36C89 66 99 100 95 137ZM122 137C124 112 120 88 112 62C131 82 145 108 139.5 137Z" />
      </clipPath>
      <g clipPath={`url(#${id}lit)`}>{repeat(12, (i) => line(`M10 ${131 - i * 8}h140`, 3, true))}</g>
      {line('M12 147h136', 5)}
      {line('M15 158q5-5 10 0' + 't10 0'.repeat(12), 3)}
      {ink('M28 20l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5Z')}
      {ink('M130 24l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2Z')}
      {dot(52, 26, 2.2)}
      {dot(116, 18, 2.2)}
      {dot(140, 50, 2.2)}
      {stampLabel('আজারবাইজান', 80, 190, 17)}
      {stampLabel('BAKU', 80, 215, 17, 'Wide')}
    </>
  );
}

function OliveLeaf({ x, y, a }: { x: number; y: number; a: number }) {
  return <ellipse cx={x} cy={y} rx="2.4" ry="7" fill="black" transform={`rotate(${a} ${x} ${y})`} />;
}

function Israel() {
  const ring = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={ring} d="M17 100a83 83 0 0 0 166 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 14, fontWeight: 900, letterSpacing: 3 }}>
        <textPath href={'#' + ring} startOffset="50%">
          GALILEE
        </textPath>
      </text>
      {ink(
        'M40 86Q32 64 52 58Q54 38 78 40Q94 26 114 38Q138 32 146 54Q166 60 158 82Q160 98 140 100Q122 108 104 100Q84 108 66 100Q44 102 40 86Z',
      )}
      {ink('M86 96C94 114 84 128 72 140H126C114 130 110 114 116 96Z')}
      {line('M100 108Q104 120 98 133', 2.6, true)}
      {at(
        79,
        62,
        0.85,
        <>
          {cut(dove)}
          {line('M-2 15l-8-5', 2.8, true)}
          {cut('M-9 10q-9 1-12-6 9-2 12 6ZM-8 13q-5 7-13 4 4-7 13-4Z')}
        </>,
      )}
      <OliveLeaf x={50} y={78} a={-50} />
      <OliveLeaf x={64} y={52} a={40} />
      <OliveLeaf x={134} y={50} a={-35} />
      <OliveLeaf x={148} y={76} a={50} />
      <OliveLeaf x={132} y={90} a={-65} />
      <OliveLeaf x={98} y={42} a={80} />
      {line('M26 140Q100 132 174 140', 4)}
      {stampLabel('ইসরায়েল', 100, 162, 18)}
    </>
  );
}

function Emirates() {
  return (
    <>
      {line('M5 184V80Q5 42 75 6Q145 42 145 80V184Z', 5)}
      {ink('M73.5 14h3l1.5 20h3v16h3v16h4v16h4v16h8V52h12v46h4V72l6-6 6 6v26h8v4H14v-4h8V76h12v22h4V58l12-6v46h8V82h4V66h4V50h3V34h3Z')}
      {line('M75 40v54', 2, true)}
      {cut('M25 80h6v5h-6ZM25 89h6v5h-6ZM41 62h6v5h-6ZM41 71h6v5h-6ZM41 80h6v5h-6ZM103 56h6v5h-6ZM103 65h6v5h-6ZM103 74h6v5h-6ZM103 83h6v5h-6ZM119 76h6v5h-6ZM119 85h6v5h-6Z')}
      {dot(44, 38, 2.6)}
      {dot(106, 38, 2.6)}
      {at(
        0,
        -16,
        1,
        <>
          {ink(falcon)}
          {cut(breast)}
          {line('M84 150l-11-2M84 158l-10-2M83 165l-7-1.5', 2.6)}
          {dot(69, 125, 2.4, true)}
          {line('M86 134Q92 152 94 178', 2.4, true)}
          {ink('M70 172h10v14H70Z')}
          {line('M38 188h74', 5)}
          {line('M75 188v10', 5)}
        </>,
      )}
      {stampLabel('EMIRATES', 75, 211, 24, 'Condensed')}
      {stampLabel('DUBAI', 75, 231, 14, 'Wide')}
      {line('M8 226h26m82 0h26', 3)}
    </>
  );
}

function Belarus() {
  return (
    <>
      {line('M12 5H228l7 7V148l-7 7H12l-7-7V12Z', 5)}
      {at(
        -4,
        6,
        0.94,
        <>
          {ink(bison)}
          {dot(50, 82, 2.4, true)}
          {line('M112 28Q118 60 106 88', 2.6, true)}
          {line('M76 44l-4 10m14-16-3 11M72 68l-3 9m14-13-3 10', 2.4, true)}
          {line('M188 60q16 6 14 28', 3.4)}
          {dot(202, 90, 3.4)}
        </>,
      )}
      {at(213, 111, 1, ink('M-2.5 0v-12h-13l10-16h-6l9-16h-5l7.5-18 7.5 18h-5l9 16h-6l10 16h-13v12Z'))}
      {dot(206, 28, 9)}
      {line('M14 117h212', 4)}
      {stampLabel('ZUBR', 38, 30, 15)}
      {stampLabel('বেলারুশ', 120, 142, 19, 'Wide')}
    </>
  );
}

function Note({ x, y, pair = false }: { x: number; y: number; pair?: boolean }) {
  return at(
    x,
    y,
    1,
    <>
      <ellipse rx="5.6" ry="4.3" transform="rotate(-20)" />
      {line('M4.4-1V-22', 2.8)}
      {pair ? (
        <>
          <ellipse cx="18" cy="-4" rx="5.6" ry="4.3" transform="rotate(-20 18 -4)" />
          {line('M22.4-5V-26', 2.8)}
          {ink('M3-23.6l20.8-4.2v6l-20.8 4.2Z')}
        </>
      ) : (
        ink('M4.4-23.4q9 3 8 13-4-5-8-5Z')
      )}
    </>,
  );
}

function Austria() {
  return (
    <>
      <ellipse cx="80" cy="112.5" rx="75" ry="108" fill="none" stroke="white" strokeWidth="5" />
      {line('M52 36L120 115.3', 3)}
      {at(113, 107, 1, ink('M-5-3.5h12v7h-12Z'), 49.4)}
      {at(
        72,
        112,
        1,
        <>
          <path d={violin} fill="black" stroke="black" strokeWidth="7" />
          {ink(violin)}
          {dot(0, -76, 5.5)}
          {line('M-10-69h20M-10-63h20', 2.8)}
          {line('M-9 15q-5 9 0 18M9 15q5 9 0 18M-6 25h12', 2.4, true)}
          {cut('M-3.5 33h7l-2 13h-3Z')}
        </>,
        20,
      )}
      <Note x={30} y={86} pair />
      <Note x={118} y={150} />
      {stampLabel('অস্ট্রিয়া', 80, 187, 17)}
      {stampLabel('WIEN', 80, 206, 12, 'Wide')}
    </>
  );
}

const tufts = [
  [32, 70, 13],
  [60, 37, 13],
  [100, 26, 15],
  [140, 37, 13],
  [168, 70, 13],
];

// Drawn twice: once in paper and 3 units fatter, to clear the sun behind it.
function baobab(carve: boolean) {
  const c = carve ? 'black' : 'white';
  const grow = carve ? 6 : 0;
  return (
    <g fill={c} stroke={c} strokeLinecap="round" strokeLinejoin="round">
      <path d="M64 154C76 136 78 112 82 90H118C122 112 124 136 136 154Z" strokeWidth={grow} />
      <path
        d="M86 94Q62 86 34 72M92 92Q84 62 62 40M100 92V32M108 92Q116 62 138 40M114 94Q138 86 166 72"
        fill="none"
        strokeWidth={9 + grow}
      />
      <path
        d="M60 83Q54 70 54 58M80 62Q90 52 87 40M140 83Q146 70 146 58M120 62Q110 52 113 40"
        fill="none"
        strokeWidth={5 + grow}
      />
      {tufts.map(([x, y, rx]) => (
        <ellipse key={x} cx={x} cy={y} rx={rx} ry="5.5" strokeWidth={grow} />
      ))}
    </g>
  );
}

function Senegal() {
  return (
    <>
      {dot(100, 84, 48)}
      {baobab(true)}
      {baobab(false)}
      {line('M92 100Q88 124 82 146M108 100Q112 124 118 146', 2.4, true)}
      {line('M24 156h152', 4)}
      {line('M150 26q5-5 9 0 4-5 9 0M166 46q4-4 7 0 3-4 7 0', 2.6)}
      {stampLabel('সেনেগাল', 100, 183, 21, 'Wide')}
      {stampLabel('SENEGAL', 100, 200, 12, 'Wide')}
    </>
  );
}

function Cuba() {
  return (
    <>
      {line('M5 5H235V55a20 20 0 0 0 0 40V145H5V95a20 20 0 0 0 0-40Z', 5)}
      {line('M36 120Q32 84 42 54', 5)}
      {line('M42 52Q30 38 15 46M42 52Q36 32 22 26M42 52Q46 34 58 28M42 52Q56 42 68 50M42 52Q35 56 32 66M42 52Q48 54 49 62', 4)}
      {dot(42, 53, 4)}
      {at(
        50,
        58,
        1,
        <>
          {ink(car)}
          {cut(carGlass)}
          {line('M112 33H60', 2.4, true)}
          {dot(153, 31, 2.4, true)}
          {repeat(2, (i) => (
            <>
              {dot(35 + i * 100, 44, 12)}
              {dot(35 + i * 100, 44, 7, true)}
              {dot(35 + i * 100, 44, 3.2)}
            </>
          ))}
        </>,
      )}
      {line('M16 120h208', 4)}
      {stampLabel('CUBA', 146, 41, 30, 'Wide')}
      {stampLabel('HAVANA', 120, 140, 13, 'Wide')}
      {line('M22 135h50m96 0h50', 3)}
    </>
  );
}

function Jordan() {
  return (
    <>
      {ink('M5 5h150v203H5Z')}
      {cut('M66 5L60 26 68 48 54 74 46 100 40 128 36 176H124L120 128 114 100 106 74 94 50 100 28 92 5Z')}
      {line('M18 16Q28 70 16 150M38 14Q46 44 34 84Q26 120 26 166M142 16Q132 70 144 150M122 14Q114 44 126 84Q134 120 134 166', 2.4, true)}
      {ink('M43 165h74v7H43ZM47 118h66v8H47ZM47 124h6v44h-6ZM61 124h6v44h-6ZM93 124h6v44h-6ZM107 124h6v44h-6ZM75 140h10v27H75ZM65 119L80 106 95 119ZM53 120V92l8-4v32ZM107 120V92l-8-4v32ZM72 100V84h-4L80 70l12 14h-4v16Z')}
      {dot(80, 67, 3.4)}
      <g fill="black">{stampLabel('JORDAN', 80, 200, 22)}</g>
      {stampLabel('PETRA', 80, 226, 13, 'Wide')}
      {line('M8 221.5h28m88 0h28', 3)}
    </>
  );
}

function Honduras() {
  const arc = useId();
  return (
    <>
      <ellipse cx="110" cy="75" rx="105" ry="70" fill="none" stroke="white" strokeWidth="5" />
      <path id={arc} d="M32 78a78 48 0 0 1 156 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 13, fontWeight: 900, letterSpacing: 3 }}>
        <textPath href={'#' + arc} startOffset="50%">
          ROATAN
        </textPath>
      </text>
      {at(
        0,
        6,
        1,
        <>
          {ink(fish)}
          {dot(88, 64, 5.2, true)}
          {dot(88, 64, 2)}
          {line('M98 56Q101 66 98 76', 2.4, true)}
          {line('M111 51Q107 66 111 81M125 52Q121 66 125 80', 4, true)}
        </>,
      )}
      {dot(64, 60, 3)}
      {dot(57, 50, 2.4)}
      {line('M44 112V98Q46 86 40 76M44 100Q34 96 30 84M34 92Q26 90 24 80M43 88Q50 84 52 74M44 104Q56 100 58 88', 4.5)}
      {line('M182 112V96Q180 86 184 78M182 104Q172 100 170 90M182 100Q192 96 194 84', 7)}
      {line('M32 113Q110 107 188 113', 3)}
      {stampLabel('হন্ডুরাস', 110, 134, 16)}
    </>
  );
}

const drupelets = [
  [-9, 7],
  [0, 7],
  [9, 7],
  [-13.5, 15],
  [-4.5, 15],
  [4.5, 15],
  [13.5, 15],
  [-9, 23],
  [0, 23],
  [9, 23],
  [-4.5, 31],
  [4.5, 31],
  [0, 38],
];

function berry(x: number, y: number, s: number, shine: string) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 4L-13-2-6-1-8-8-1-3 0-9 1-3 8-8 6-1 13-2Z" />
      {drupelets.map(([cx, cy]) => (
        <circle key={`d${cx} ${cy}`} cx={cx} cy={cy} r="6.2" />
      ))}
      {drupelets.map(([cx, cy]) => (
        <circle key={`s${cx} ${cy}`} cx={cx - 1.6} cy={cy - 1.6} r="1.5" fill={shine} />
      ))}
    </g>
  );
}

function RaspberryLeaf() {
  return (
    <>
      {ink('M0-1.5H6L14-8 18-6 24-12 28-9 35-11 38-7 50 0 38 7 35 11 28 9 24 12 18 6 14 8 6 1.5H0Z')}
      {line('M11 0H42', 2.2, true)}
      {line('M20 0l5-6M20 0l5 6M30 0l4-5M30 0l4 5', 2, true)}
    </>
  );
}

function Serbia() {
  return (
    <>
      <rect x="4.5" y="4.5" width="181" height="181" rx="26" fill="none" stroke="white" strokeWidth="5" />
      {line('M26 62Q70 32 132 46', 4.5)}
      {line('M58 47L60 62M106 42L108 70M124 45Q146 66 154 78', 3)}
      {at(74, 42, 0.8, <RaspberryLeaf />, -45)}
      {at(132, 46, 0.9, <RaspberryLeaf />, -12)}
      {berry(60, 68, 1.12, 'black')}
      {berry(108, 76, 1.12, 'black')}
      {berry(154, 84, 0.9, 'black')}
      {stampLabel('SERBIA', 95, 153, 22, 'Wide')}
      {stampLabel('MALINA', 95, 173, 13, 'Wide')}
    </>
  );
}

function PixelFlames() {
  return (
    <>
      <path d="M30 2h4v10h2v8h2v14h-2v6H26v-6h-2V20h2v-8h2V6h2ZM16 10h4v30H8v-6H4v-8h4v-6h4v-6h4ZM42 10h4v4h4v6h4v6h4v8h-4v6H42ZM2 43h58v3H2Z" />
      <path fill={paper} d="M30 18h2v18h-2ZM12 24h2v12h-2ZM48 24h2v12h-2Z" />
      {initial('আ', 31, 57, 20)}
    </>
  );
}

function PixelDove() {
  return (
    <>
      <path d="M2 16h2v-2h2v-2h6v2h2v4h4v-6h2v-2h2v-2h4v-2h4v-2h4v6h-2v2h-2v4h-2v4h6v-2h4v-2h4v-2h6v6h-4v2h-2v2h-4v2h-4v2h-20v-2h-4v-2h-2v-2h-2v-2h-2v-2h-2Z" />
      <path fill={paper} d="M6 14h2v2H6Z" />
      <path d="M4 40h4v-2h2v-2h4v4h8v-2h2v-2h4v4h8v-2h2v-2h4v4h8v-2h2v-2h4v4h8v-2h2v-2h4v4h4v2h-12v2h-2v2h-4v-4h-8v2h-2v2h-4v-4h-8v2h-2v2h-4v-4h-8v2h-2v2h-4v-4h-10Z" />
      {initial('ই', 68, 20, 24)}
    </>
  );
}

function PixelBurj() {
  return (
    <>
      <path d="M25 2h4v8h2v10h2v12h2v12h6V24h8v20h3v24H2V44h3V30h8v14h6V32h2V20h2V10h2ZM6 8h6v6H6Z" />
      {initial('স', 27, 56, 18, true)}
    </>
  );
}

function PixelBison() {
  return (
    <>
      <path
        transform="translate(0 6)"
        d="M16 12h14v4h6v4h8v4h12v2h6v14h-3V30h-3v20h-6V40h-4v10h-6V40H30v10h-6v-8h-4v8h-6v-6h-2v2H6v-6H2V30h2v-4h2v-6h3v4h3v-8h4Z"
      />
      <path fill={paper} d="M6 36h2v2H6ZM32 28h2v14h-2Z" />
      <path d="M2 59h62v3H2Z" />
      {initial('ব', 50, 11, 18)}
    </>
  );
}

function PixelViolin() {
  return (
    <>
      <path d="M4 45h2v-2h2v-2h2v-4h-2v-2h-2v-8h2v-2h2v-2h4v-12h-6v-4h4v-4h8v4h4v4h-6v12h4v2h2v2h2v8h-2v2h-2v4h2v2h2v2h2v14h-2v2h-2v2h-4v2h-8v-2h-4v-2h-2v-2h-2ZM8 47v8h2v-8ZM12 55v2h8v-2ZM22 47v8h2v-8Z" />
      <path d="M34 18h3V6h9v8h-3V9h-3v15h-6Z" />
      {initial('অ', 43, 46, 20)}
    </>
  );
}

function PixelBaobab() {
  return (
    <>
      <path d="M0 16h12v4h-4v2h2v2h8v2h4v-4h-2v-2h-2v-2h-2v-2h-2v-4h-6v-4h12v4h-2v2h2v2h2v2h2v2h2v2h2v-14h-4v-4h12v4h-4v14h2v-2h2v-2h2v-2h2v-2h2v-2h-2v-4h12v4h-6v4h-2v2h-2v2h-2v2h-2v4h4v-2h8v-2h2v-2h-4v-4h12v4h-4v4h-2v2h-2v2h-10v26h4v4h-32v-4h4v-26h-10v-2h-2v-2h-2v-4h-4Z" />
      {initial('স', 30, 42, 18, true)}
    </>
  );
}

function PixelCar() {
  return (
    <>
      <path d="M2 10h4v2h2v2h8v-2h2v-2h2v-2h2v-2h2v-2h20v2h2v2h2v2h2v2h4v2h20v8h-14v4h-2v2h-8v-2h-2v-4h-28v4h-2v2h-8v-2h-2v-4h-6ZM12 22v2h4v-2ZM18 16v2h44v-2ZM24 10v4h6v-6h-4v2ZM36 8v6h10v-2h-2v-2h-2v-2ZM52 22v2h4v-2Z" />
      <path d="M2 31h72v3H2ZM2 44h20v3H2ZM54 44h20v3H54Z" />
      {initial('ক', 38, 46, 20)}
    </>
  );
}

function PixelPetra() {
  return (
    <>
      <path d="M2 2h24v6h-4v8H10v30h42V16H40V8h-4V2h24v64H2Z" />
      <path d="M29 10h4v6h-4ZM28 19h6v3h-6ZM24 22h14v3H24ZM16 25h30v3H16ZM16 28h4v12h-4ZM24 28h4v12h-4ZM34 28h4v12h-4ZM42 28h4v12h-4ZM14 40h34v3H14Z" />
      {initial('জ', 31, 56, 14, true)}
    </>
  );
}

function PixelFish() {
  return (
    <>
      <path
        transform="translate(10 0)"
        d="M4 16h2v-2h2v-2h2v-2h2v-2h4v-2h4v-2h12v2h2v2h2v2h2v2h2v2h2v-4h2v-2h4v20h-4v-2h-2v-4h-2v2h-2v2h-2v2h-2v2h-2v2h-12v-2h-4v-2h-4v-2h-2v-2h-2v-2h-2v-2h-2ZM12 14v4h4v-4ZM22 10v16h2v-16ZM32 12v12h2v-12Z"
      />
      <path d="M4 8h4v4H4ZM8 2h3v3H8Z" />
      <path d="M4 40h4v6h2v2h4v-6h4v8h2v-2h2v-4h4v6h-2v2h-6v4h-8v-4h-2v-2h-2v-2h-2ZM2 55h60v3H2Z" />
      {initial('হ', 48, 43, 16)}
    </>
  );
}

function PixelBerry() {
  return (
    <>
      <path d="M4 24h2v-2h2v-2h4v-2h-2v-2h4v2h2v-2h6v2h2v-2h4v2h-2v2h4v2h2v2h2v10h-2v4h-2v4h-2v2h-2v2h-4v2h-6v-2h-4v-2h-2v-2h-2v-4h-2v-4h-2ZM10 26v2h2v-2ZM10 34v2h2v-2ZM14 22v2h2v-2ZM14 30v2h2v-2ZM14 38v2h2v-2ZM18 26v2h2v-2ZM18 34v2h2v-2ZM18 42v2h2v-2ZM22 22v2h2v-2ZM22 30v2h2v-2ZM22 38v2h2v-2ZM26 26v2h2v-2ZM26 34v2h2v-2Z" />
      <path d="M17 4h4v14h-4ZM21 4h10v2h4v4H25V8h-4ZM4 53h56v3H4Z" />
      {initial('স', 49, 34, 20)}
    </>
  );
}

export const regular = {
  AZ: [160, 230, Azerbaijan],
  IL: [200, 200, Israel],
  AE: [150, 235, Emirates],
  BY: [240, 160, Belarus],
  AT: [160, 225, Austria],
  SN: [200, 206, Senegal],
  CU: [240, 150, Cuba],
  JO: [160, 230, Jordan],
  HN: [220, 150, Honduras],
  RS: [190, 190, Serbia],
} satisfies Record<string, Regular>;

export const small = {
  AZ: (
    <>
      <path d="M26 58C22 40 31 26 47 14C45 30 50 44 48 58ZM54 58C49 36 57 18 68 2C70 20 80 38 76 58ZM82 58C80 44 85 30 83 14C99 26 108 40 104 58Z" />
      <path fill={paper} d="M35 55C33 44 37 36 43 26C43 38 45 46 43 55ZM62 55C60 40 63 28 67 16C68 30 71 42 69 55ZM95 55C97 44 93 36 87 26C87 38 85 46 87 55Z" />
    </>
  ),
  IL: (
    <>
      <path d="M10 30Q6 14 24 12Q36 0 50 8Q66 6 68 22Q74 36 58 40L48 40Q46 50 52 59H28Q36 48 32 40Q14 42 10 30Z" />
      <path fill={paper} d="M20 26l8-8 2 2-8 8ZM36 14l2-2 8 8-2 2ZM48 30l8-8 2 2-8 8ZM32 32l2-2 8 4-2 3Z" />
      <path transform="translate(80 22) scale(.86)" d={dove} />
      <path d="M8 56h14v3H8ZM58 56h60v3H58Z" />
    </>
  ),
  AE: (
    <>
      <g transform="translate(-5.4 -85.3) scale(.74)">
        <path d={falcon} />
        <path d={breast} fill={paper} />
        <circle cx="69" cy="125" r="3.2" fill={paper} />
        <path d="M86 134Q92 152 94 178" fill="none" stroke={paper} strokeWidth="4" />
      </g>
      <path d="M105 2h2l1 14h2v12h3v12h3v19H96V40h3V28h3V16h2ZM12 59V34h9v25ZM24 59V24h8v35Z" />
    </>
  ),
  BY: (
    <g transform="translate(-10.4 -12.1) scale(.63)">
      <path d={bison} />
      <path d="M188 60q16 6 14 28" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <circle cx="202" cy="90" r="5" />
      <circle cx="50" cy="82" r="3.4" fill={paper} />
      <path d="M112 30Q118 60 106 86" fill="none" stroke={paper} strokeWidth="4.8" strokeLinecap="round" />
    </g>
  ),
  AT: {
    art: (
      <>
        <g transform="translate(48 31) rotate(62) scale(.6)">
          <path d={violin} />
          <circle cy="-76" r="6" />
          <path d="M-10-69h20M-10-63h20" stroke="currentColor" strokeWidth="4" />
          <path d="M-9 15q-5 9 0 18M9 15q5 9 0 18M-6 25h12" fill="none" stroke={paper} strokeWidth="4.6" />
        </g>
        <path d="M10 20a6 4.6 0 1 0 5 2.5V8q6 2 7 8l3-1Q24 5 12 2V20ZM82 54a6 4.6 0 1 0 5 2.5V40l15-3v13a6 4.6 0 1 0 3 4V28l-21 4V54Z" />
      </>
    ),
    bar: true,
  },
  SN: {
    art: (
      <>
        <path d="M48 60C54 50 56 40 57 32H71C72 40 74 50 80 60Z" />
        <path
          d="M59 34Q46 30 30 22M62 33Q58 18 46 9M64 33V6M66 33Q70 18 82 9M69 34Q82 30 98 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path d="M16 21a10 5 0 0 0 20 0a10 5 0 0 0-20 0ZM36 8a8 4.5 0 0 0 16 0a8 4.5 0 0 0-16 0ZM56 6a8 4.5 0 0 0 16 0a8 4.5 0 0 0-16 0ZM76 8a8 4.5 0 0 0 16 0a8 4.5 0 0 0-16 0ZM92 21a10 5 0 0 0 20 0a10 5 0 0 0-20 0Z" />
      </>
    ),
    bar: true,
  },
  CU: (
    <g transform="translate(5.4 14) scale(.72)">
      <path d={car} />
      <path d={carGlass} fill={paper} />
      <path d="M112 33H60" fill="none" stroke={paper} strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="35" cy="44" r="11" />
      <circle cx="135" cy="44" r="11" />
      <circle cx="35" cy="44" r="5.5" fill={paper} />
      <circle cx="135" cy="44" r="5.5" fill={paper} />
    </g>
  ),
  JO: (
    <>
      <path d="M3 1H34L28 16 36 30 22 60H3ZM125 1H94L100 16 92 30 106 60H125Z" />
      <path d="M39 31h50v5H39ZM39 35h6v22h-6ZM51 35h6v22h-6ZM71 35h6v22h-6ZM83 35h6v22h-6ZM37 56h54v4H37ZM49 32L64 23 79 32ZM58 19V11h-3L64 3l9 8h-3v8ZM61 44h6v13h-6Z" />
    </>
  ),
  HN: (
    <>
      <g transform="translate(-36 -28) scale(.87)">
        <path d={fish} />
        <circle cx="88" cy="64" r="6" fill={paper} />
        <circle cx="88" cy="64" r="2.3" />
        <path d="M111 51Q107 66 111 81M125 52Q121 66 125 80" fill="none" stroke={paper} strokeWidth="4.4" strokeLinecap="round" />
      </g>
      <path
        d="M14 60V46Q15 38 11 31M14 50Q7 48 5 39M14 44Q21 41 22 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M115 60V50Q114 43 117 37M115 55Q109 52 108 45M115 52Q121 49 122 41"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  RS: (
    <>
      <path d="M10 14Q56-3 100 6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path transform="translate(100 6) rotate(20)" d="M0 0Q12-10 26 0Q12 10 0 0Z" />
      {berry(42, 14, 1.02, paper)}
      {berry(86, 14, 1.02, paper)}
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  AZ: [62, 68, PixelFlames],
  IL: [78, 48, PixelDove],
  AE: [54, 70, PixelBurj],
  BY: [66, 64, PixelBison],
  AT: [56, 68, PixelViolin],
  SN: [60, 62, PixelBaobab],
  CU: [76, 56, PixelCar],
  JO: [62, 68, PixelPetra],
  HN: [64, 60, PixelFish],
  RS: [64, 60, PixelBerry],
} satisfies Record<string, Compact>;
