import { useId } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, sans, type Small, stampLabel, windows } from './kit';

function Orchid() {
  const lip = 'M0-3Q-15 2-12 16-6 25 0 20 6 25 12 16 15 2 0-3Z';
  return (
    <>
      {repeat(3, (i) => at(0, 0, 1, <ellipse cy="-16" rx="5" ry="12" />, i * 132 - 132))}
      {repeat(2, (i) => at(0, 0, 1, <ellipse cy="-14" rx="9" ry="13" />, i * 128 - 64))}
      {line(lip, 7, true)}
      {ink(lip)}
      {cut('M0 3Q-5 9 0 16 5 9 0 3Z')}
    </>
  );
}

function Colombia() {
  return (
    <>
      <ellipse cx="112" cy="86" rx="107" ry="81" fill="none" stroke="white" strokeWidth="5" />
      {ink('M104 60Q100 30 76 18 72 44 90 68ZM96 64Q70 44 38 46 56 70 84 78Z')}
      {ink('M121 58Q116 49 106 51 92 56 82 78L54 118 68 108 72 126 88 98Q104 98 112 82 122 72 122 64Z')}
      {line('M120 61L148 68', 3.4)}
      {dot(113, 59, 2.4, true)}
      {line('M97 57Q92 40 81 29M86 69Q68 54 50 52', 2.2, true)}
      {cut('M94 90Q106 86 111 76 105 94 90 96Z')}
      {line('M186 98Q198 120 184 137', 3.6)}
      {ink('M189 124Q168 124 156 110 176 104 191 118Z')}
      {at(184, 74, 1.15, <Orchid />)}
      {stampLabel('COLOMBIA', 110, 147, 17)}
    </>
  );
}

function Protea() {
  return (
    <>
      {repeat(6, (i) => {
        const a = [-64, -48, -26, 26, 48, 64][i];
        return at(66, 86, 1 - (Math.abs(a) - 26) / 110, ink('M0 0Q-7-26 0-52 7-26 0 0Z'), a);
      })}
      {ink('M66 86Q56 71 66 56 76 71 66 86Z')}
      {dot(66, 46, 16, true)}
      {dot(66, 46, 12.5)}
      {line('M58 44Q66 38 74 44M58 51Q66 45 74 51', 2.2, true)}
      {line('M66 84V122', 5.5)}
      {ink('M66 110Q46 106 38 90 58 90 66 104ZM66 118Q86 114 94 98 74 98 66 112Z')}
      {line('M61 103Q52 99 45 94M71 111Q80 107 87 102', 2.2, true)}
    </>
  );
}

function SouthAfrica() {
  return (
    <>
      {line('M8 8H232V52A18 18 0 0 0 232 88V132H8V88A18 18 0 0 0 8 52Z', 5)}
      <Protea />
      {ink('M104 70L111 44 120 30 127 40 133 26H184L191 44 196 50 201 37 206 42 209 70Z')}
      {line('M140 31v10m10-10v15m10-15v9m10-9v14m10-14v8', 2.2, true)}
      {line('M105 78h97', 3)}
      {stampLabel('CAPE TOWN', 157, 97, 13)}
      {stampLabel('SOUTH AFRICA', 163, 121, 17, 'Condensed')}
    </>
  );
}

const moose =
  'M31 25L12 35Q3 37 3 44 4 50 13 49L25 45 27 56 33 46Q37 54 40 62L41 68V94h6V72h5V94h6V70L80 68V94h6V76h5V94h6V64Q99 46 92 40L66 38Q56 27 46 30L40 24ZM33 24Q30 14 19 11L13 3 15 12 5 8 10 17 2 19 13 24Q24 28 33 27ZM38 22Q44 10 56 8L63 1 61 10 71 7 66 15 75 17 64 22Q52 26 42 26Z';
const mapleLeaf =
  'M0-20L4-12 9-14 7-3 13-8 15-4 21-5 18 3 21 6 11 13 12 18 2 16V24H-2V16L-12 18-11 13-21 6-18 3-21-5-15-4-13-8-7-3-9-14-4-12Z';

function Canada() {
  return (
    <>
      {ink('M6 6h168v218H6Z')}
      {repeat(14, (i) => (
        <>
          {dot(12 + i * 12, 6, 4, true)}
          {dot(12 + i * 12, 224, 4, true)}
        </>
      ))}
      {repeat(17, (i) => (
        <>
          {dot(6, 19 + i * 12, 4, true)}
          {dot(174, 19 + i * 12, 4, true)}
        </>
      ))}
      {cut('M15 15h150v200H15Z')}
      {stampLabel('CANADA', 66, 37, 18)}
      {at(138, 41, 0.95, ink(mapleLeaf))}
      {at(22, 52, 1.1, ink(moose))}
      {dot(48, 88, 1.8, true)}
      {at(148, 154, 1, ink('M-3 0V-10H-12L-5-22H-10L-3-34H-7L0-48 7-34H3L10-22H5L12-10H3V0Z'))}
      {line('M20 165q5-5 10 0' + 't10 0'.repeat(13), 4)}
      {stampLabel('কানাডা', 90, 204, 30, 'Wide')}
    </>
  );
}

function Wheat() {
  return (
    <>
      {repeat(5, (i) => (
        <>
          <ellipse cx="-4.2" cy={-8 - i * 9} rx="3.6" ry="7.5" transform={`rotate(-24 -4.2 ${-8 - i * 9})`} />
          <ellipse cx="4.2" cy={-8 - i * 9} rx="3.6" ry="7.5" transform={`rotate(24 4.2 ${-8 - i * 9})`} />
        </>
      ))}
      <ellipse cy="-55" rx="3.6" ry="8" />
      {line('M0-2V-58', 4.4)}
      {line('M0-60V-76M-4-48L-11-66M4-48L11-66', 2.4)}
    </>
  );
}

function Ukraine() {
  return (
    <>
      {line('M48 6H152L194 48V158L152 200H48L6 158V48Z', 5)}
      {repeat(16, (i) => at(100, 72, 1, ink('M0-19Q-9-34 0-50 9-34 0-19Z'), i * 22.5))}
      {dot(100, 72, 23)}
      <circle cx="100" cy="72" r="17.2" fill="none" stroke="black" strokeWidth="3.4" />
      {dot(100, 72, 1.6, true)}
      {repeat(6, (i) => at(100, 72, 1, dot(0, -8.5, 1.6, true), i * 60))}
      {repeat(2, (side) => (
        <g transform={side ? 'translate(200 0) scale(-1 1)' : undefined}>
          {at(62, 146, 1, <Wheat />, -30)}
          {line('M62 146Q80 162 110 170', 3.4)}
          {ink('M100 152Q84 152 76 138 92 134 100 146Z')}
        </g>
      ))}
      {line('M100 120V168', 4.5)}
      {stampLabel('UKRAINE', 100, 190, 18)}
    </>
  );
}

const camel =
  'M78 10L72 3 67 4Q62 6 61 16 60 26 53 24 47 4 37 4 26 4 21 20 13 22 12 30L10 44h4L16 34 17 60h5L23 38h4L29 60h5L33 36H46L47 60h5L53 38h3L57 60h5L62 34Q68 28 67 18 67 12 72 14L78 14Z';
const frond = 'M0 0C10-18 28-18 38-4 26-10 12-8 3 5Z';

function SaudiArabia() {
  return (
    <>
      <rect x="5.5" y="5.5" width="229" height="159" fill="none" stroke="white" strokeWidth="5" />
      {ink('M8 139V118Q34 100 64 112 84 120 104 112 116 108 196 110 216 110 232 100V139Z')}
      {line('M64 112Q82 120 78 131M196 110Q206 118 200 130', 2.4, true)}
      {ink('M46 116Q51 86 49 50H56Q59 86 56 116Z')}
      {repeat(4, (i) => at(52.5, 50, 1, ink(frond), [-95, -65, -25, 15][i]))}
      {repeat(3, (i) => (
        <g transform={`translate(52.5 50) rotate(${[65, 25, -15][i]}) scale(-1 1)`}>{ink(frond)}</g>
      ))}
      {line('M52 52L43 58M53 52L62 58', 3)}
      <ellipse cx="42" cy="62" rx="4.5" ry="7" />
      <ellipse cx="63" cy="62" rx="4.5" ry="7" />
      {dot(204, 36, 14)}
      {stampLabel('AL-AHSA', 136, 31, 13)}
      {at(104, 42.5, 1.05, ink(camel))}
      {stampLabel('SAUDI ARABIA', 120, 157, 16, 'Wide')}
    </>
  );
}

function Morocco() {
  return (
    <>
      {line('M36 229V144.3A78 78 0 1 1 144 144.3V229Z', 5)}
      {at(
        78,
        92,
        1.1,
        <>
          {ink('M-22-20Q-36-2-31 17-26 35-10 37H10Q26 35 31 17 36-2 22-20ZM-10 35h20l10 8h-40ZM-21-24Q-19-46 0-48 19-46 21-24Z')}
          {line('M0-48V-55', 4)}
          {dot(0, -59, 4.5)}
          {line('M24 18Q38 14 39-6T52-28', 6)}
          {line('M-26-12Q-52-16-51 4-50 22-29 20', 5)}
          {line('M-24 9Q0 15 24 9', 2.4, true)}
          {cut('M0-12l6 8-6 8-6-8ZM-16-8l4 6-4 6-4-6ZM16-8l4 6-4 6-4-6Z')}
          {line('M0-42V-30M-9-40Q-11-34-11-29M9-40Q11-34 11-29', 2.2, true)}
        </>,
      )}
      {ink('M119 122h22l-4 32h-14ZM128 124Q123 114 127 105 134 112 132 124ZM135 124Q137 113 144 109 144 118 139 124Z')}
      {cut('M123.5 126h13l-1.3 9h-10.4Z')}
      {stampLabel('MOROCCO', 90, 172, 16.5)}
      {repeat(5, (i) => at(58 + i * 16, 184, 1, ink('M0-5L5 0 0 5-5 0Z')))}
      {stampLabel('ATAY', 90, 218, 28)}
    </>
  );
}

const tower =
  'M-16 0V-98H-14.5V-112H-12.5V-124H-10.5V-134H-8V-142H-6V-148H-3.5V-156H-1.6V-172H1.6V-156H3.5V-148H6V-142H8V-134H10.5V-124H12.5V-112H14.5V-98H16V0Z';

function Malaysia() {
  return (
    <>
      {dot(75, 58, 17)}
      {repeat(2, (i) =>
        at(
          42 + i * 66,
          172,
          0.92,
          <>
            {ink(tower)}
            {windows(-13, -92, 2, 11, 15.5, 8, 10.5, 3)}
          </>,
        ),
      )}
      {ink('M54 107h42v8H54ZM22 168h106v12H22Z')}
      {line('M58 134L68 115M92 134L82 115', 2.8)}
      {stampLabel('মালয়েশিয়া', 75, 206, 22)}
      {stampLabel('KUALA LUMPUR', 75, 229, 14, 'Condensed')}
    </>
  );
}

const giraffe =
  'M2 11L9 5 10 0h3.5L14 5 19 7 18 12 36 33 55 41Q61 44 60 54L61 84h-4.5L55 62 53.5 84H49L48 56H39.5L38.5 84H34L33 60 31.5 84H27V50L28 40 12 17H6ZM57 43L62 45 67 66H62.5Z';

function Kenya() {
  const ring = useId();
  return (
    <>
      <circle cx="100" cy="100" r="95" fill="none" stroke="white" strokeWidth="5" />
      <path id={ring} d="M17 100a83 83 0 0 0 166 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: sans, fontSize: 14, letterSpacing: 2.1 }}>
        <textPath href={'#' + ring} startOffset="50%">
          SAFARI • KENYA
        </textPath>
      </text>
      <g transform="translate(0 -6)">
        {ink('M34 54Q32 44 46 40 54 28 74 30 90 20 110 26 132 22 142 34 160 36 160 50 160 57 152 57H42Q34 58 34 54Z')}
        {line('M58 44h26M104 38h30M92 49h22', 2.4, true)}
        {ink('M62 144Q68 118 66 100L48 50h7L70 84Q74 70 88 50h8Q80 78 76 100 76 122 72 144Z')}
        {line('M48 143H156', 3.6)}
        {at(112, 62, 0.9, ink(giraffe))}
        {at(
          112,
          62,
          0.9,
          <>
            {dot(44, 45, 1.6, true)}
            {dot(52, 49, 1.6, true)}
            {dot(38, 49, 1.6, true)}
            {dot(33, 41, 1.6, true)}
            {dot(25.5, 28, 1.6, true)}
            {dot(18.7, 19, 1.6, true)}
          </>,
        )}
        {dot(36, 100, 11)}
      </g>
      {stampLabel('কেনিয়া', 100, 164, 20)}
    </>
  );
}

const fox =
  'M4 0L32 24H36L64 0 52 36Q51 44 47 48 63 50 70 62 72 66 73 70 80 58 92 60 100 66 94 74 88 80 74 80H26V50L16 38 18 33Z';

const foxEars = 'M12.3 11.3L26.6 23.6 19.5 28.2ZM55.7 11.3L41.4 23.6 48.5 28.2Z';

function Algeria() {
  return (
    <>
      {line('M120 6L234 110 120 214 6 110Z', 5)}
      {stampLabel('SAHARA', 120, 54, 13)}
      {ink('M56 140Q90 126 130 132 160 137 186 126L178 140Q150 150 124 146 90 141 56 140Z')}
      {at(
        71,
        62,
        1,
        <>
          {ink(fox)}
          {cut(foxEars)}
          {dot(27, 39, 2, true)}
          {dot(41, 39, 2, true)}
          {line('M25 49Q33 58 42 52M33.5 80V63M45 80Q43 70 49 63', 2.4, true)}
        </>,
      )}
      {dot(48, 104, 12)}
      {at(196, 100, 1, ink('M0-11l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z'))}
      {dot(182, 80, 2.6)}
      {stampLabel('আলজেরিয়া', 120, 172, 19, 'Condensed')}
    </>
  );
}

function Iraq() {
  return (
    <>
      {ink('M12 142L32 86H64L74 54H96L100 30H140L144 54H166L176 86H208L228 142Z')}
      {repeat(14, (i) => line(`M${106 + i * 0.5} ${137 - i * 6}h${28 - i}`, 2.6, true))}
      {cut('M115 54V40h10v14Z')}
      {repeat(2, (side) => (
        <g transform={side ? 'translate(240 0) scale(-1 1)' : undefined}>
          {line('M48 136L98 92', 3.4, true)}
          {line('M40 96v34M52 96v30M64 96v20M76 96v9M84 62v16M96 62v16', 2.4, true)}
        </g>
      ))}
      {line('M8 149H232', 4)}
      {stampLabel('ইরাক', 82, 182, 27, 'Wide')}
      {stampLabel('UR', 178, 182, 27, 'Wide')}
    </>
  );
}

function PixelHummingbird() {
  return (
    <>
      <path d="M24 2v2h2v2h2v2h2v2h2v2h4v-2h6v2h2v6h-2v2h-4v2h-2v2h-2v4h-2v2h-4v2h-4v2h-4v2h-4v2h-4v2h-6v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h-2v-2h-4v-2h-4v-2h-2v-2h-2v-2h-2v-2h6v2h6v2h8v2h4v-6h-2v-4h-2v-4h-2v-4ZM42 14h20v3H42ZM38 32h24v24H38Z" />
      <rect x="36" y="13" width="3" height="3" fill={paper} />
      {initial('ক', 50, 44, 18, true)}
    </>
  );
}

function PixelTable() {
  return (
    <>
      <path d="M58 4v6h2v8h4v-2h4v2h2v6h2v4h2v6h-72v-6h2v-6h2v-6h2v-4h2v-4h4v4h2v4h2v2h4v-4h2v-10ZM2 38h72v4H2Z" />
      {initial('দ', 41, 19, 20, true)}
    </>
  );
}

function PixelMoose() {
  return (
    <>
      <path d="M14 0v4h4v-4h4v4h4v-4h4v8h-4v6h6v-2h14v2h14v2h2v20h-4v-8h-4v8h-4v-8h-14v8h-4v-8h-4v8h-4v-12h-4v4h-4v-10h-4v2h-2v2h-6v-8h2v-2h4v-2h10v-2h-6v-2h-4v-6ZM2 40h62v22H2Z" />
      {initial('ক', 33, 51, 16, true)}
    </>
  );
}

function PixelSunflower() {
  return (
    <>
      <path d="M30 2v4h2v4h8v-6h8v2h2v6h-2v2h-4v8h4v2h4v4h-4v2h-4v8h4v2h2v6h-2v2h-8v-6h-8v4h-2v14h4v-2h2v-2h4v-2h8v4h-2v2h-4v2h-12v4h-4v-4h-12v-2h-4v-2h-2v-4h8v2h4v2h2v2h4v-14h-2v-4h-8v6h-8v-2h-2v-6h2v-2h4v-8h-4v-2h-4v-4h4v-2h4v-8h-4v-2h-2v-6h2v-2h8v6h8v-4h2v-4Z" />
      {initial('ই', 28, 26, 18, true)}
    </>
  );
}

function PixelCamel() {
  return (
    <>
      <path d="M60 16v2h4v4h-6v12h-2v2h-2v2h-2v4h-2v2h-2v16h-4v-16h-4v16h-4v-16h-14v16h-4v-16h-4v16h-4v-16h-2v-2h-2v-6h2v-2h4v-2h4v-2h2v-2h2v-2h8v2h2v2h2v2h4v2h12v-2h2v-2h2v-12h2v-2Z" />
      {initial('স', 14, 13, 20)}
    </>
  );
}

function PixelTeapot() {
  return (
    <>
      <path d="M35 4v4h4v2h4v2h2v4h-4v2h4v2h4v2h2v2h2v6h2v-2h2v-2h2v-2h2v-2h2v-2h4v4h-2v2h-2v2h-2v4h-2v2h-2v2h-2v2h-2v6h-2v2h-2v2h-4v2h4v4h-32v-4h4v-2h-4v-2h-2v-2h-2v-2h-12v-16h12v-2h2v-2h2v-2h4v-2h4v-2h-4v-4h2v-2h4v-2h4v-4ZM5 28v12h6v-2h2v-8h-2v-2Z" />
      {initial('ম', 33, 34, 18, true)}
    </>
  );
}

function PixelTowers() {
  return (
    <>
      <path d="M10 1v8h2v6h2v8h2v12h24v-12h2v-8h2v-6h2v-8h2v8h2v6h2v8h2v42h2v4h-56v-4h2v-42h2v-8h2v-6h2v-8ZM16 39v26h24v-26Z" />
      {initial('ম', 28, 52, 16)}
    </>
  );
}

function PixelGiraffe() {
  return (
    <>
      <path d="M20 1v4h2v10h2v4h2v4h2v4h2v2h2v2h4v2h6v2h6v32h-6v-22h-12v22h-6v-40h-2v-4h-2v-4h-2v-4h-2v-4h-8v-4h2v-2h6v-4Z" />
      {initial('ক', 11, 52, 18)}
    </>
  );
}

function PixelFennec() {
  return (
    <>
      <path d="M6 2v2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h8v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-2h4v16h-2v34h-4v2h-4v2h-4v2h-4v2h-4v4h-12v-4h-4v-2h-4v-2h-4v-2h-4v-2h-4v-34h-2v-16Z" />
      <path d="M6 10h2v2h2v2h2v2h2v2H6ZM54 10h-2v2h-2v2h-2v2h-2v2h8Z" fill={paper} />
      {initial('আ', 30, 38, 22, true)}
    </>
  );
}

function PixelZiggurat() {
  return (
    <>
      <path d="M50 2v14h8v8h2v8h8v8h2v10h-68v-10h2v-8h8v-8h2v-8h8v-14Z" />
      <path d="M28 36h16v2h-16ZM28 40h16v2h-16ZM28 44h16v2h-16Z" fill={paper} />
      {initial('ই', 36, 17, 22, true)}
    </>
  );
}

export const regular = {
  CO: [224, 172, Colombia],
  ZA: [240, 140, SouthAfrica],
  CA: [180, 230, Canada],
  UA: [200, 206, Ukraine],
  SA: [240, 170, SaudiArabia],
  MA: [180, 235, Morocco],
  MY: [150, 234, Malaysia],
  KE: [200, 200, Kenya],
  DZ: [240, 220, Algeria],
  IQ: [240, 190, Iraq],
} satisfies Record<string, Regular>;

export const small = {
  CO: (
    <>
      <path d="M50 22Q48 4 30 1 30 16 42 30ZM44 26Q26 12 6 16 20 32 40 36ZM68 20Q64 11 54 13 44 16 38 30L20 52 33 47 34 59 48 40Q60 38 66 28 69 24 68 20Z" />
      <path d="M66 21L87 26" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="19" r="2.2" fill={paper} />
      <path d="M110 42Q113 51 106 59" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <g transform="translate(108.5 25) scale(.9)">
        <ellipse cy="-13" rx="5" ry="10" />
        {repeat(2, (i) => (
          <ellipse cy="-11" rx="8" ry="11" transform={`rotate(${i * 136 - 68})`} />
        ))}
        <path d="M0-2Q-12 2-10 13-5 20 0 16 5 20 10 13 12 2 0-2Z" stroke={paper} strokeWidth="4" />
        <path d="M0 4Q-3.5 8 0 13 3.5 8 0 4Z" fill={paper} />
      </g>
    </>
  ),
  ZA: (
    <>
      <path d="M46 50L54 30 62 20 68 28 73 14H106L111 28 116 32 120 24 125 50ZM46 54h79v4H46Z" />
      <path d="M24 46L3 31 13 31 7 12 18 22 24 3 30 22 41 12 35 31 45 31Z" />
      <circle cx="24" cy="27" r="10" fill={paper} />
      <circle cx="24" cy="27" r="6.5" />
      <path d="M24 44V59" fill="none" stroke="currentColor" strokeWidth="4" />
    </>
  ),
  CA: (
    <>
      <path transform="translate(8 2) scale(.6)" d={moose} />
      <path transform="translate(98 29) scale(1.15)" d={mapleLeaf} />
    </>
  ),
  UA: (
    <>
      {repeat(14, (i) => (
        <path d="M0-12Q-6-21 0-29 6-21 0-12Z" transform={`translate(64 31) rotate(${(i * 180) / 7})`} />
      ))}
      <circle cx="64" cy="31" r="15" />
      <circle cx="64" cy="31" r="10.5" fill="none" stroke={paper} strokeWidth="3" />
      {[22, 106].map((x, j) => (
        <g key={x} transform={`translate(${x} 56) rotate(${j ? 14 : -14})`}>
          {repeat(4, (i) => (
            <>
              <ellipse cx="-4" cy={-10 - i * 9} rx="3.4" ry="7" transform={`rotate(-24 -4 ${-10 - i * 9})`} />
              <ellipse cx="4" cy={-10 - i * 9} rx="3.4" ry="7" transform={`rotate(24 4 ${-10 - i * 9})`} />
            </>
          ))}
          <ellipse cy="-46" rx="3.4" ry="7" />
          <path d="M-1.6-8h3.2V4h-3.2Z" />
        </g>
      ))}
    </>
  ),
  SA: {
    art: (
      <>
        <path d="M24 60Q28 40 26 22H32Q34 40 32 60Z" />
        {[-95, -65, -20, 30].map((a) => (
          <path key={a} d={frond} transform={`translate(29 24) rotate(${a}) scale(.68)`} />
        ))}
        {[65, 20, -30].map((a) => (
          <path key={a} d={frond} transform={`translate(29 24) rotate(${a}) scale(-.68 .68)`} />
        ))}
        <path d={camel} transform="translate(52 5) scale(.9)" />
      </>
    ),
    bar: true,
  },
  MA: (
    <g transform="translate(50 35.5) scale(.54)">
      <path d="M-22-20Q-36-2-31 17-26 35-10 37H10Q26 35 31 17 36-2 22-20ZM-15 36h30l5 7h-40ZM-21-27Q-19-49 0-51 19-49 21-27ZM-3-62h6v12h-6Z" />
      <circle cy="-60" r="5" />
      <path
        d="M24 18Q40 14 40-6T52-28M-26-12Q-52-16-51 4-50 22-29 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path d="M0-12l8 10-8 10-8-10Z" fill={paper} />
      <path d="M84-18h42l-8 60H92ZM98-14Q88-36 96-54 110-38 108-14Z" />
      <path d="M92-10h26l-2.4 16H94.4Z" fill={paper} />
    </g>
  ),
  MY: {
    art: (
      <>
        <circle cx="64" cy="20" r="7.5" />
        {[47, 81].map((x) => (
          <path
            key={x}
            d="M-7 0V-30h1.5V-40H-4V-47h1.5V-52h1V-59h3V-52h1V-47H4V-40H5.5V-30H7V0Z"
            transform={`translate(${x} 60)`}
          />
        ))}
        <path d="M52 35h24v4.5H52Z" />
      </>
    ),
    bar: true,
  },
  KE: {
    art: (
      <>
        <path d="M5 17Q5 8 20 8 32 1 46 6 62 5 62 15 62 20 56 20H11Q5 21 5 17ZM26 60Q30 44 28 36L18 16h5L31 28Q34 22 42 16h6Q36 30 35 38 35 48 37 60Z" />
        <path d={giraffe} transform="translate(72 3) scale(.67)" />
      </>
    ),
    bar: true,
  },
  DZ: (
    <>
      <g transform="translate(36 1) scale(.72)">
        <path d={fox} />
        <path d={foxEars} fill={paper} />
        <circle cx="27" cy="39" r="2.6" fill={paper} />
        <circle cx="41" cy="39" r="2.6" fill={paper} />
        <path d="M25 49Q33 58 42 52M33.5 80V64" fill="none" stroke={paper} strokeWidth="4" />
      </g>
      <circle cx="18" cy="18" r="10" />
    </>
  ),
  IQ: (
    <>
      <path d="M4 58L14 34H34L38 20H52L54 6H74L76 20H90L94 34H114L124 58Z" />
      <path d="M57 53h14M58 47h12M59 41h10M60 35h8M60 29h8M60 23h8" fill="none" stroke={paper} strokeWidth="3" />
      <path d="M60 10h8v7h-8Z" fill={paper} />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  CO: [64, 58, PixelHummingbird],
  ZA: [76, 46, PixelTable],
  CA: [66, 64, PixelMoose],
  UA: [56, 68, PixelSunflower],
  SA: [68, 62, PixelCamel],
  MA: [68, 56, PixelTeapot],
  MY: [56, 70, PixelTowers],
  KE: [54, 68, PixelGiraffe],
  DZ: [60, 66, PixelFennec],
  IQ: [72, 52, PixelZiggurat],
} satisfies Record<string, Compact>;
