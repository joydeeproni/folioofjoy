import { useId, type ComponentType } from 'react';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { proofFont, stampFaces, WordOnStamp, type Proof } from './bangla-lettering';
import { PadmaPrint } from './padma-print';
import { regulars } from './souvenirs';
import { RegularFrame } from './souvenirs/frames';
import { at, cut, dot, ink, line, repeat, sans, stampLabel, windows, word } from './souvenirs/kit';


const pixel = "'Geist Pixel', monospace";

// Separate parts of a carving never touch. Anything laid over another part
// first cuts a strip of paper around itself, at least three units wide.

function Sakura() {
  return (
    <>
      {repeat(5, (i) => at(0, 0, 1, ink('M0 0Q-10-8-3-15L0-12 3-15Q10-8 0 0'), 72 * i))}
      {dot(0, 0, 3, true)}
    </>
  );
}

// Six petals joined at the middle, so the flower prints as one piece.
function Bloom() {
  return (
    <>
      {repeat(6, (i) => at(0, 0, 1, <ellipse cy="-9" rx="3.8" ry="9" />, 60 * i))}
      {dot(0, 0, 2.6, true)}
    </>
  );
}

function Japan({ lettering }: { lettering?: Proof }) {
  const ring = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={ring} d="M17 100a83 83 0 0 0 166 0" fill="none" />
      <text
        textAnchor="middle"
        style={{
          fontFamily: proofFont(lettering) ?? sans,
          fontSize: 14,
          letterSpacing: lettering === 'Padma Box' ? 1 : 2.1,
        }}
      >
        <textPath href={'#' + ring} startOffset="50%">
          FUJI • JAPAN
        </textPath>
      </text>
      <clipPath id={ring + 'cut'}>
        <circle cx="100" cy="100" r="88" />
      </clipPath>
      <g clipPath={`url(#${ring}cut)`}>
        {dot(131, 57, 32)}
        {line('M115 33h39M109 40h48M108 47h50', 2, true)}
        {line('M22 68h27M27 77h16M19 86h14M164 74h17M171 82h12', 3)}
        {cut('M4 123Q67 72 77 48h23Q116 76 189 98v39H2Z')}
        {ink('M9 123Q63 83 80 53h18q24 33 90 52L11 132Z')}
        {cut('M56 89l26-32h14l32 29-20-10 5 13-22-21-5 16-2-14-12 20 3-13Z')}
        {line('M32 113l37-21m28-12 24 18m-46 6 8-12', 2.4, true)}
        <g transform="rotate(-10 100 120)">
          {cut('M4 104H194v35.5H4Z')}
          {repeat(2, (i) =>
            at(
              9 + i * 53,
              108,
              1,
              <>
                {ink('M0 0h50v19H0Z')}
                {windows(3, 3, 4, 1, 10, 10, 7, 8)}
                {cut('M43 3h4v13h-4Z')}
                {line('M1 14h39', 2, true)}
                {dot(9, 19.5, 2.3)}
                {dot(40, 19.5, 2.3)}
              </>,
            ),
          )}
          {ink('M115 108h28q15 0 32 19h-60Z')}
          {windows(118, 111, 3, 1, 8, 10, 5, 7)}
          {cut('M142 111h9l8 6h-17Z')}
          {line('M116 122h48', 2, true)}
          {dot(125, 127.5, 2.3)}
          {dot(151, 127.5, 2.3)}
          {line('M10 134.5h181', 3)}
        </g>
        {at(50, 48, 0.9, <Sakura />, 17)}
        {at(70, 30, 0.5, <Sakura />)}
        {at(160, 141, 0.6, <Sakura />, 19)}
        {lettering ? (
          <WordOnStamp code="JP" style={lettering} x={68} y={146} w={64} h={15} />
        ) : (
          stampLabel('জাপান', 100, 161.5, 20)
        )}
      </g>
    </>
  );
}

function Denmark() {
  return (
    <>
      {ink('M4 137V60h6V48h8V36h7V25h7v11h7v12h7v12h6v77Z')}
      {windows(12, 64, 3, 4, 13, 16, 6, 10)}
      {cut('M22 137v-13h12v13ZM25 47h7v10h-7Z')}
      {ink('M57 137V23L78 3l20 20v114Z')}
      {dot(78, 26, 6, true)}
      {repeat(4, (i) =>
        at(
          64,
          39 + i * 19,
          1,
          <>
            {cut('M0 0h27v13H0Z')}
            {line('M13 1v11M1 6h25', 2)}
          </>,
        ),
      )}
      {cut('M72 137v-22h12v22Z')}
      {ink('M102 137V69l7-21h32l6 21v68Z')}
      {line('M103 69h43', 3, true)}
      {windows(108, 78, 3, 3, 12, 16, 6, 9)}
      {cut('M116 55h15v8h-15Z')}
      {line('M5 142h142', 4)}
      {line('M6 152.25q5-5 10 0' + 't10 0'.repeat(13), 4)}
      {word('NYHAVN', 76, 179, 23, 142, sans, 'spacing')}
      {stampLabel('ডেনমার্ক', 49, 203, 19.5, 'Wide')}
      {stampLabel('DK', 127, 203, 20, 'Wide')}
    </>
  );
}

function Egypt() {
  return (
    <>
      {ink('M104 3L204 170H4Z')}
      {cut('M104 15L192 163H16Z')}
      {ink('M104 28L137 82H71Z')}
      {dot(104, 62, 10, true)}
      {line('M70 95Q104 84 138 95', 3)}
      <g transform="translate(0 2)">
        {ink('M57 113q40-39 94-1-51 35-94 1Z')}
        {cut('M66 112q35-25 75 0-40 23-75 0Z')}
        {dot(104, 111, 14)}
        {dot(100, 106, 4, true)}
        {line('M82 123l-6 6m45-6q18 10 26 5', 4)}
      </g>
      {line('M52 126l-11 19 15-2.5M156 126l11 19-15-2.5', 4)}
      {stampLabel('মিশর', 104, 156, 19, 'Wide')}
      {stampLabel('GIZA', 104, 192, 19.5, 'Wide')}
      {line('M7 184h43m107 0h43', 3)}
      {ink('M2 184l12-6v12ZM205 184l-12-6v12Z')}
    </>
  );
}

function Italy() {
  const id = useId();
  return (
    <>
      <ellipse cx="106" cy="68" rx="101" ry="62" stroke="white" strokeWidth="5" fill="none" />
      <ellipse cx="106" cy="68" rx="94" ry="55" stroke="white" strokeWidth="1.6" fill="none" />
      <path id={id} d="M26 74a80 41 0 0 1 160 0" fill="none" />
      <text
        textAnchor="middle"
        style={{ fontFamily: stampFaces.Regular, fontSize: 15, fontWeight: 400, letterSpacing: 0 }}
      >
        <textPath href={'#' + id} startOffset="50%">
          ESPRESSO
        </textPath>
      </text>
      {ink('M67 58h67q-5 30-23 32H89Q73 84 67 58Z')}
      {line('M130 64q30-11 13 9l-16 5', 5)}
      {line('M77 64q5 14 13 18', 3, true)}
      {ink('M53 93.5h106l-18 6.5H72Z')}
      {repeat(3, (i) => at(88 + i * 13, 53, 1, line('M0 0C8-5-7-8 1-12', 3)))}
      {stampLabel('ইতালি', 106, 117, 15, 'Wide')}
      {stampLabel('19', 42, 81, 14)}
      {stampLabel('26', 170, 81, 14)}
    </>
  );
}

function Switzerland() {
  return (
    <>
      {ink('M6 6h228v158H6Z')}
      {repeat(19, (i) => (
        <>
          {dot(12 + i * 12, 6, 4, true)}
          {dot(12 + i * 12, 164, 4, true)}
        </>
      ))}
      {repeat(12, (i) => (
        <>
          {dot(6, 19 + i * 12, 4, true)}
          {dot(234, 19 + i * 12, 4, true)}
        </>
      ))}
      {cut('M15 15h210v140H15Z')}
      {/* The strip left below the train is its track bed. */}
      {ink('M21 99l27-30 14 9 40-47 20-9 22 47 10-7 47 40-180 27Z')}
      {cut('M58 100L105 34l12-5-10 40 9-9L91 106l4-31L77 112l11-41L66 100ZM124 43l18 37 25 14-20-22-5 6Z')}
      {ink('M19 20h40v40H19Z')}
      {cut('M34 25h10v10h10v10H44v10H34V45H24V35h10Z')}
      {word('90', 189, 51, 43, 59)}
      {stampLabel('CH', 206, 68, 15)}
      <g transform="translate(0 -8) rotate(-10 118 105)">
        {cut('M16.5 90h196.5v25.5H16.5Z')}
        {repeat(3, (i) =>
          at(
            24 + i * 62,
            95,
            1,
            <>
              {ink('M0 0H50l9 11v6H0Z')}
              {windows(3, 3, 5, 1, 10, 10, 7, 7)}
              {line('M0 13h56', 2, true)}
            </>,
          ),
        )}
      </g>
      {repeat(4, (i) => at(148 + i * 20, 130, 0.7 + i * 0.08, ink('M0-19l-7 11h4l-6 7H9L3-8h4Z')))}
      {stampLabel('সুইজারল্যান্ড', 93, 148, 18, 'Wide')}
      {stampLabel('ALP', 199, 148, 17)}
    </>
  );
}

function Australia() {
  return (
    <>
      {/* Kookaburra with a barred tail and a heavy, two-part bill. */}
      {ink(
        'M7 130L75 79Q90 57 112 50Q101 22 123 9l-4-7 16 4 9-4-2 5q21-2 29 24l59 10-63 13Q173 81 140 92L103 94l-70 54Z',
      )}
      {cut('M112 42q-3-37 34-29l-7 4q21 0 25 15l-27-5-21 7 11 2 17 10 18-9q4 40-30 47l-11-6 10-18Z')}
      {dot(148, 35, 5.5, true)}
      {dot(148, 35, 2.2)}
      {line('M167 39l44 3M43 125l-8-10m18 2-9-11m20 3-9-10m19 2-8-11', 3, true)}
      {line('M75 87q24-34 47-27L97 81l-17 5m26-16-15 9M91 96l18-11m-2 6 13-9', 3, true)}
      {repeat(4, (i) => dot(135 + i * 6, 56 + (i % 2) * 4, 2))}
      {/* The perch starts clear of the tail. Each twig ends in its berry. */}
      {line('M113 91l2 9m15-10 3 10M102 100h88q22 0 30-20', 4)}
      {line('M186 100l-5-22M203 99l3-27', 2.4)}
      {dot(181, 77, 4)}
      {dot(206, 71, 4)}
      {dot(220.5, 79, 4.5)}
      {stampLabel('অস্ট্রেলিয়া', 150, 147, 31, 'Wide')}
      {stampLabel('AUSTRALIA', 150, 172, 18, 'Wide')}
      {ink('M61 15l4 10 11-2-7 9 7 9-11-2-4 10-5-10-11 2 7-9-7-9 11 2Z')}
      {dot(23, 66, 4)}
      {dot(30, 18, 3)}
    </>
  );
}

function Brazil() {
  return (
    <>
      {/* The bill forms the top of the silhouette. */}
      {ink('M5 61C19-7 136-9 149 40Q160 71 148 105l27 74-43-36 6 36-36-55Q62 94 87 58Z')}
      {cut('M14 50Q31 10 93 13l-9 34ZM100 16q44-3 45 39l-15-6q-8 13-23 7l-6 4q-9 13 10 38-35-16-16-47Z')}
      {dot(117, 36, 14)}
      {dot(117, 36, 7, true)}
      {dot(115, 34, 4)}
      {ink('M15 48q8-30 28-29l6 27Z')}
      {line('M42 54l42-3m43 12q28 26 9 53l-20-42m14 4 5 18', 3.6, true)}
      {line('M21 160l153-63M101 110l-2 14m11-17-1 13', 5)}
      {at(
        31,
        154,
        0.9,
        <>
          {ink('M0 0Q-41-46-22-75 21-71 33-29L9-13Z')}
          {line('M5-5L-19-65m8 22-18-8m23 21-19-7m20 12 16-30M-11-39l10-25M1-12l22-22', 4, true)}
        </>,
      )}
      {at(
        174,
        100,
        0.87,
        <>
          {ink('M0 0Q-26-41 5-78 27-35 0 0Z')}
          {line('M0-10l4-54M2-27l14-17M2-46l-10-10', 3, true)}
        </>,
      )}
      {stampLabel('ব্রাজিল', 87, 162, 16.5, 'Wide')}
      {word('BRASIL', 86, 186, 22, 82)}
      {at(59, 82, 0.7, <Bloom />)}
    </>
  );
}

function India({ lettering }: { lettering?: Proof }) {
  // A scalloped palace window around a peacock.
  const arch =
    'M16 211V90Q16 68 39 64Q34 43 60 41Q58 25 83 21L100 6 117 21Q142 25 140 41Q166 43 161 64Q184 68 184 90V211Z';
  return (
    <>
      {line(arch, 6)}
      {repeat(2, (side) => (
        <g transform={side ? 'translate(200 0) scale(-1 1)' : undefined}>
          {repeat(6, (i) =>
            at(
              33,
              92 + i * 19,
              1,
              <>
                {ink('M0-6.5L5 0 0 6.5-5 0Z')}
                {dot(0, 0, 1.6, true)}
              </>,
            ),
          )}
          {at(60, 76, 0.45, <Bloom />)}
        </g>
      ))}
      {lettering ? (
        <WordOnStamp code="IN" style={lettering} x={72} y={43} w={56} h={18} />
      ) : (
        stampLabel('ভারত', 100, 63, 26, 'Condensed')
      )}
      {/* The outer feathers are shorter, so the fan stays inside the diamonds. */}
      {repeat(11, (i) =>
        at(
          100,
          141,
          1,
          <g transform={`scale(1 ${1 - (0.2 * Math.abs(i - 5)) / 5})`}>
            {ink('M0-7Q-10-49 0-68 10-49 0-7Z')}
            {dot(0, -54, 2, true)}
          </g>,
          (i - 5) * 20,
        ),
      )}
      {/* A round clearing centred on the fan, so every feather is cut square. */}
      {dot(100, 141, 37.5, true)}
      <g transform="translate(100 146) scale(.78) translate(-100 -146)">
        {ink('M79 158q-7-19 10-32 12-10 8-18l-12-2 11-6q16-10 17 9 0 11-6 19 26 24 11 31Z')}
        {dot(104, 104, 2.6, true)}
        {line('M86 147q6-15 19-9l-14 11', 3, true)}
      </g>
      {proofFont(lettering) ? (
        <text
          x="100"
          y="194"
          textAnchor="middle"
          style={{
            fontFamily: proofFont(lettering),
            fontWeight: 400,
            fontSize: lettering === 'Padma Box' ? 22 : 27,
          }}
        >
          INDIA
        </text>
      ) : (
        stampLabel('INDIA', 100, 194, 26)
      )}
      {ink('M6 218h188v7H6Z')}
    </>
  );
}

function Netherlands() {
  const ring = useId();
  return (
    <>
      <path
        d="M26.2 112A76 76 0 1 0 173.8 112"
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path id={ring} d="M42 131a58 58 0 0 0 116 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: pixel, fontSize: 13, letterSpacing: 1.6 }}>
        <textPath href={'#' + ring} startOffset="50%">
          ★ HOLLAND ★
        </textPath>
      </text>
      {/* A narrow tower below the hub. The sails turn at 31° so none crosses it. */}
      {ink('M86 134L94 92 100 82 106 92 114 134Z')}
      {cut('M96 134v-12q4-4 8 0v12ZM97.5 100h5v7h-5Z')}
      {line('M72 140h56', 4)}
      {repeat(4, (i) =>
        at(
          100,
          72,
          1,
          <>
            {line('M0-10V-62', 3)}
            {line('M0-62H15V-24H0', 3)}
            {repeat(3, (n) => line(`M0 ${-52.5 + n * 9.5}h15`, 2))}
            {line('M7.5-62v38', 2)}
          </>,
          i * 90 + 31,
        ),
      )}
      {dot(100, 72, 5)}
      {repeat(2, (j) => (
        <g transform={j ? 'translate(200 0) scale(-1 1)' : undefined}>
          {at(
            23,
            66,
            1,
            <>
              {ink('M0-15l7 8 7-8q3 27-14 27t-14-27l7 8Z')}
              {line('M0 12v23', 3)}
              {ink('M0 32Q-16 30-17 14-4 15 0 32Z')}
            </>,
          )}
          {repeat(6, (i) => at(100, 130, 1, dot(-66, 0, 2.5), -i * 15))}
        </g>
      ))}
      {stampLabel('নেদারল্যান্ডস', 100, 160, 15)}
    </>
  );
}

// The first ten as first drawn; a redraw in `regulars` replaces its country.
const firstTen = {
  JP: [200, 200, Japan],
  DK: [152, 209, Denmark],
  EG: [208, 198, Egypt],
  IT: [212, 136, Italy],
  AU: [240, 176, Australia],
  CH: [240, 170, Switzerland],
  BR: [196, 192, Brazil],
  IN: [200, 232, India],
  NL: [200, 211, Netherlands],
} as const;
const designs = { ...firstTen, ...regulars } as const;
export type Souvenir = keyof typeof designs | 'BD';
export const souvenirCodes: string[] = [...Object.keys(designs), 'BD'];

export function souvenirRatio(code: Souvenir) {
  if (code === 'BD') return 1;
  const [width, height] = designs[code];
  return height / width;
}

export function SouvenirPrint({ code, lettering }: { code: Souvenir; lettering?: Proof }) {
  if (code === 'BD') return <PadmaPrint lettering={lettering} />;
  const [width, height] = designs[code];
  const Design = designs[code][2] as ComponentType<{ lettering?: Proof }>;
  return (
    <RegularFrame width={width} height={height} label={stampFor(code)?.name}>
      <Design lettering={lettering} />
    </RegularFrame>
  );
}
