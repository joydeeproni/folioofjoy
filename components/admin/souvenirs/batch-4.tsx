import type { ReactNode } from 'react';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

// A part laid over another cuts a strip of paper around itself first.
const front = (d: string, halo = 8) => (
  <>
    {line(d, halo, true)}
    {ink(d)}
  </>
);
const mirror = (axis: number, node: ReactNode) => (
  <>
    {node}
    <g transform={`translate(${axis * 2} 0) scale(-1 1)`}>{node}</g>
  </>
);

const llama =
  'M9 13V3q3-4 4 1l1 7h3l1-8q3-4 4 1l1 10Q25 32 27 46Q46 42 66 46l6-6q8 2 6 14v46h-6V78h-5v22h-6V74Q46 78 33 74v26h-6V78h-5v22h-6V66Q12 58 14 33L5 32Q0 31 1 25l4-7Z';

function Peru() {
  return (
    <>
      {/* Stepped corners, after the Inca cross. */}
      <path d="M16 4h168v12h12v168h-12v12H16v-12H4V16h12Z" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('পেরু', 37, 44, 26)}
      {dot(160, 34, 14)}
      {ink('M12 116V102L30 82q6-6 12 2l8 10L70 42Q81 24 92 42l22 56v18Z')}
      {cut('M81 36L70 68l9-6-3 24 12-26 8 30-4-34 8 10Z')}
      {line('M22 106l10-12M40 106l-2-10', 2.6, true)}
      {line('M14 125Q62 117 108 128M14 135Q58 128 96 138M14 145Q52 139 84 147', 5.5)}
      {ink('M12 154h176v5H12Z')}
      {at(
        114,
        62,
        0.93,
        <>
          {ink(llama)}
          {dot(9, 22, 1.8, true)}
          {line('M39 43v18h22V43', 2.6, true)}
          {cut('M50 47l4 5-4 5-4-5Z')}
        </>,
      )}
      {stampLabel('MACHU PICCHU', 100, 184, 22, 'Condensed')}
    </>
  );
}

function PixelPeru() {
  return (
    <>
      <path d="M5 2h3v4h3V2h3v4h2v10h2v12h30v-2h2v8h-2v30h-5V54h-4v10h-5V52H24v12h-5V54h-4v10h-5V52H8V16H2v-6h3Z" />
      <path d="M8 8h2v2H8Z" fill={paper} />
      {initial('প', 28, 40, 16, true)}
    </>
  );
}

function Uzbekistan() {
  return (
    <>
      {line('M10 230V100Q10 44 90 8Q170 44 170 100V230Z', 5)}
      {at(90, 30, 1, repeat(2, (i) => <rect x="-5.5" y="-5.5" width="11" height="11" transform={`rotate(${i * 45})`} />))}
      {dot(90, 30, 2.2, true)}
      {line('M90 58V46', 3)}
      {ink('M90 54q4 8 16 14 16 12 8 32v22h16v60H50v-60h16v-22q-8-20 8-32 12-6 16-14Z')}
      {line('M90 63v34M79 70q-8 13-4 27M101 70q8 13 4 27', 2.3, true)}
      {line('M68 102h44', 2.3, true)}
      {repeat(4, (i) => dot(73.5 + i * 11, 111, 2.2, true))}
      {cut('M76 182v-34q0-12 14-20 14 8 14 20v34Z')}
      {line('M57 176v-48h66v48', 2.3, true)}
      {mirror(
        90,
        <>
          {ink('M30 182V85h-3v-7h5v-8q4-10 8 0v8h5v7h-3v97Z')}
          {repeat(4, (i) => dot(36, 100 + i * 20, 2, true))}
          {cut('M62 172v-12q4-5 8 0v12ZM62 150v-10q4-5 8 0v10Z')}
        </>,
      )}
      {ink('M22 179h136v6H22Z')}
      {stampLabel('UZBEKISTAN', 90, 207, 22, 'Condensed')}
      {stampLabel('SAMARKAND', 90, 223, 15)}
    </>
  );
}

function PixelUzbekistan() {
  return (
    <>
      <path d="M30 2h2v6h2v2h2v2h4v2h2v2h2v10h-2v2h-2v4h8v28H14V32h8v-4h-2v-2h-2V16h2v-2h2v-2h4v-2h2V8h2Z" />
      <path d="M4 6h4v4h2v4H8v46H4V14H2v-4h2ZM54 6h4v4h2v4h-2v46h-4V14h-2v-4h2ZM2 58h58v4H2Z" />
      <path d="M24 14h2v12h-2ZM36 14h2v12h-2Z" fill={paper} />
      {initial('উ', 31, 45, 20, true)}
    </>
  );
}

const cloud = 'M0 12q-1-7 7-7 3-7 11-4 7-4 11 3 7 0 7 8Z';

function Venezuela() {
  return (
    <>
      <rect x="4" y="4" width="142" height="224" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('SALTO ANGEL', 75, 30, 16, 'Condensed')}
      {ink('M26 142V58h10l6-10h66l6 8h10v86' + 'q-6.125-8-12.25 0'.repeat(8) + 'Z')}
      {cut('M72 54h6l1.5 78h-9Z')}
      {dot(75, 131, 9, true)}
      {dot(65, 137, 6.5, true)}
      {dot(86, 137, 6.5, true)}
      {line('M40 74v20M54 64v44M97 62v34M110 72v20', 2.4, true)}
      {at(10, 80, 1, front(cloud))}
      {at(104, 106, 1, front(cloud))}
      {ink('M12 186v-30' + 'q3.5-7 7 0'.repeat(18) + 'v30Z')}
      {cut('M70 146q10 10 0 20-8 8-4 22h20q-6-12 2-20 10-12 2-22Z')}
      {stampLabel('ভেনেজুয়েলা', 75, 213, 20)}
    </>
  );
}

function PixelVenezuela() {
  return (
    <>
      <path d="M2 12h12V6h30v4h8v40h-8V40h-2V30h-2V10h-4v20h-2v10h-2v10H2Z" />
      <path d="M2 54h20v4H2ZM26 54h26v4H26ZM2 62h30v4H2ZM36 62h16v4H36Z" />
      {initial('ভ', 17, 30, 18, true)}
    </>
  );
}

const temple = 'M-26 0v-12h5v-8h5v-8h5v-7q1-9 7-13l1-10 3-14 3 14 1 10q6 4 7 13v7h5v8h5v8h5v12Z';
const stupa = 'M-16 0v-6h4v-6q2-12 9-20l1-8 2-14 2 14 1 8q7 8 9 20v6h4v6Z';
const balloon = 'M0-14C10-14 13-6 11 0Q9 7 3 13v7h-6v-7Q-9 7-11 0C-13-6-10-14 0-14Z';

function Myanmar() {
  return (
    <>
      <ellipse cx="118" cy="84" rx="113" ry="79" fill="none" stroke="white" strokeWidth="5" />
      {ink('M76 98a42 42 0 0 1 84 0Z')}
      {line('M70 81h96M70 89.5h96', 3.3, true)}
      {at(118, 104, 0.9, line(temple, 8, true))}
      {ink('M24 102h188v6H24Z')}
      {at(
        118,
        104,
        0.9,
        <>
          {ink(temple)}
          {cut('M-4 0v-9q4-5 8 0v9Z')}
          {line('M-11-23h22M-6-31h12', 2.4, true)}
        </>,
      )}
      {at(58, 104, 0.72, ink(stupa))}
      {at(176, 104, 0.75, ink(stupa))}
      {at(36, 104, 0.45, ink(stupa))}
      {at(201, 104, 0.4, ink(stupa))}
      {at(
        48,
        48,
        1.05,
        <>
          {ink(balloon)}
          {line('M-4-11q-4 10 1 21M4-11q4 10-1 21', 2.2, true)}
        </>,
      )}
      {at(
        188,
        46,
        1,
        <>
          {ink(balloon)}
          {line('M-4-11q-4 10 1 21M4-11q4 10-1 21', 2.2, true)}
        </>,
      )}
      {at(154, 26, 0.7, ink(balloon))}
      {at(86, 24, 0.6, ink(balloon))}
      {stampLabel('মিয়ানমার', 118, 132, 20, 'Wide')}
      {stampLabel('BAGAN', 118, 153, 14)}
    </>
  );
}

function PixelMyanmar() {
  return (
    <>
      <path d="M18 4h4v8h2v4h2v8h4v6h4v6h4v24h18v4H2V36h4v-6h4v-6h4v-8h2v-4h2Z" />
      <path d="M46 8h6v2h2v2h2v8h-2v2h-2v2h-6v-2h-2v-2h-2v-8h2v-2h2ZM47 28h4v4h-4ZM47 40h4v6h2v6h2v8H43v-8h2v-6h2Z" />
      {initial('ম', 20, 48, 18, true)}
    </>
  );
}

const elephant =
  'M20 6Q30 0 44 4Q64 0 78 12Q86 20 84 34V60H74V46h-4v14H60V42H48v18H38V46h-4v14H24V40q-6 0-7-6-1 12-4 18-3 6-9 6l-3-5q6 0 5-9Q4 26 10 12q4-6 10-6Z';

function Tanzania() {
  return (
    <>
      {dot(32, 26, 13)}
      {ink('M6 90Q52 76 86 36q8-10 20-10l44-2q12 0 20 12 28 40 64 54Z')}
      {cut('M90 39l10-8 52-2 12 10-6 8-8-9-6 14-9-12-7 15-9-14-8 11-6-9-7 6Z')}
      {at(116, 71, 1.15, line(elephant, 8, true))}
      {ink('M8 136h224v5H8Z')}
      {at(
        116,
        71,
        1.15,
        <>
          {ink(elephant)}
          {line('M84 20q5 8 2 18', 3.4)}
          {line('M24 12q-7 12 3 24 12-6 12-18', 2.4, true)}
          {line('M17 33q-4 8-10 6', 2.4, true)}
          {dot(13, 19, 1.5, true)}
        </>,
      )}
      {at(
        50,
        138,
        1,
        <>
          {line('M0 0v-16l-13-13M0-16l12-14M0-18l1-13', 4)}
          {ink('M-30-30q10-12 30-10 22-4 32 8-12 6-32 4-18 4-30-2Z')}
        </>,
      )}
      {stampLabel('তানজানিয়া', 120, 168, 26, 'Wide')}
      {stampLabel('KILIMANJARO', 120, 188, 16, 'Wide')}
    </>
  );
}

function PixelTanzania() {
  return (
    <>
      <path d="M2 22V16h4v-2h4v-2h4v-2h4V8h4V6h4V4h4V2h24v2h4v2h4v2h4v2h4v2h4v2h4v2h4v6Z" />
      <path d="M32 4h20v4h-2v2h-4V8h-4v2h-4V8h-4v2h-2Z" fill={paper} />
      <path d="M40 28h10v-2h30v2h2v8h-2v12h-6v-8H58v8h-6v-8h-8v8h-6V32h2Z" />
      <path d="M44 31h2v2h-2Z" fill={paper} />
      {initial('ত', 16, 37, 20)}
    </>
  );
}

const sankofa =
  'M58 84Q84 96 112 86Q128 80 130 64Q130 48 116 48L100 52 78 62 92 40Q98 30 114 30Q146 30 146 66Q148 104 126 118Q98 130 68 120L40 120 54 106 28 94 52 88 36 58Z';

function Ghana() {
  return (
    <>
      {ink('M4 4h192v192H4Z')}
      {cut('M21 21h158v158H21Z')}
      {repeat(4, (side) =>
        at(
          100,
          100,
          1,
          <>
            {repeat(8, (i) =>
              line(
                i % 2
                  ? `M${-72 + i * 19}-90.5h11m-11 6h11`
                  : `M${-72 + i * 19}-91.5v8m5.5-8v8m5.5-8v8`,
                2.6,
                true,
              ),
            )}
            {cut('M-87.5-93l5.5 5.5-5.5 5.5-5.5-5.5Z')}
          </>,
          side * 90,
        ),
      )}
      {at(
        0,
        -4,
        1,
        <>
          {ink(sankofa)}
          {line('M92 122v15h13M114 121v16h13', 5.5)}
          {dot(111, 40, 2.8, true)}
          {line('M80 104q24 10 42-10', 2.8, true)}
          <ellipse cx="71" cy="74.5" rx="6.5" ry="8" />
        </>,
      )}
      {stampLabel('GHANA', 100, 159, 24, 'Wide')}
      {stampLabel('SANKOFA', 100, 174.5, 14)}
    </>
  );
}

function PixelGhana() {
  return (
    <>
      <path d="M28 6h20v24h2v22h-2v2h-8v4h4v4h-8v-8H26v4h4v4h-8v-8h-8v-2h-2V36H8v-4H4v-8h6v4h4v2h24V16H28v4h-6V10h6Z" />
      <path d="M23 23h4v4h-4Z" />
      <path d="M31 9h3v3h-3Z" fill={paper} />
      {initial('ঘ', 31, 42, 18, true)}
    </>
  );
}

const horseBody =
  'M13 20a15 7.5 0 1 0 30 0a15 7.5 0 1 0-30 0ZM31 14Q40 10 47 1l2-3 2 4 10 9-2 4.5-8-4Q49 18 44 25ZM20 14Q6 7-4 16 6 13 18 20Z';
const horseLegs = 'M41 22l11 3 6-4M38 25l6 9 7 2M17 25l-5 9-8 2M14 22L3 27l-3 6';
const horse = (
  <>
    {ink(horseBody)}
    {line(horseLegs, 3.3)}
  </>
);

function Kazakhstan() {
  return (
    <>
      {dot(80, 42, 20)}
      {line('M69 31q-6 11 0 22', 2.6, true)}
      {repeat(7, (i) => at(80, 42, 1, line('M26 0h8', 3.2), -180 + i * 30))}
      {ink('M51 48h6q3 20 23 20t23-20h6Q108 78 90 100l-2 72 8 16H64l8-16-2-72Q52 78 51 48Z')}
      {line('M80 74v94M66 66q2 20 9 36M94 66q-2 20-9 36', 2.2, true)}
      {ink('M8 186h144v5H8Z')}
      {at(8, 145, 0.95, horse)}
      {at(99, 145, 0.95, horse)}
      {stampLabel('KAZAKHSTAN', 80, 212, 23, 'Condensed')}
      {stampLabel('ASTANA', 80, 230, 15)}
    </>
  );
}

function PixelKazakhstan() {
  return (
    <>
      <path d="M20 2h10v2h4v2h2v2h2v14h-2v2h-2v2h-4v2H20v-2h-4v-2h-2v-2h-2V8h2V6h2V4h4Z" />
      <path d="M4 14h4v18h34V14h4v22h-6v4h-6v4h-4v18h6v4H14v-4h6V44h-4v-4h-6v-4H4Z" />
      <path d="M24 36h2v24h-2Z" fill={paper} />
      {initial('ক', 25, 15, 18, true)}
    </>
  );
}

const lantern = 'M-8-6q0-8 8-8t8 8l-3 16h-10Z';
const flame = 'M0-1q4 5 0 7-4-2 0-7Z';

function Taiwan() {
  return (
    <>
      {line('M19 5h112l14 14v196l-14 14H19L5 215V19Z', 4.5)}
      {line('M75 16v30', 3.4)}
      {ink('M72 30h6v16h-6ZM67 44h16v14H67ZM59 148h32l6 30h10v8H43v-8h10Z')}
      {repeat(8, (i) => (
        <>
          {ink(`M56 ${56 + i * 11.5}h38l-5 12.5H61Z`)}
          {line(`M64 ${60.5 + i * 11.5}h22`, 2.2, true)}
        </>
      ))}
      {cut('M71 186v-14q4-5 8 0v14Z')}
      {[
        [30, 46, 1.3, -8],
        [38, 96, 0.9, 6],
        [27, 142, 1.1, -5],
        [119, 34, 1, 8],
        [114, 84, 1.4, -6],
        [124, 136, 0.9, 7],
      ].map(([x, y, scale, turn]) => (
        <g key={y}>
          {at(
            x,
            y,
            scale,
            <>
              {ink(lantern)}
              {cut(flame)}
            </>,
            turn,
          )}
        </g>
      ))}
      {stampLabel('TAIWAN', 75, 206, 20, 'Wide')}
      {stampLabel('TAIPEI 101', 75, 222, 15, 'Condensed')}
    </>
  );
}

function PixelTaiwan() {
  return (
    <>
      <path d={`M35 2h2v8h3v4h6${'v2h-2v4h2'.repeat(6)}v8h4v4H22v-4h4v-8${'h2v-4h-2v-2'.repeat(6)}h6v-4h3Z`} />
      <path d="M6 6h12v10h-2v6H8v-6H6Z" />
      <path d="M11 14h2v4h-2Z" fill={paper} />
      {initial('ত', 12, 44, 18)}
    </>
  );
}

function Afghanistan() {
  return (
    <>
      {at(
        104,
        44,
        1,
        <>
          {ink('M0-20L18-3 0 24-18-3Z')}
          {line('M0-13v28M-10-3h20', 2.2, true)}
        </>,
        15,
      )}
      {line('M98 67q-7 5-3 11t-1 8', 2.6)}
      {ink('M95 78l-7-4v8ZM95 78l7-3.5v8Z')}
      {ink('M18 110L40 94l8 5L66 76l14 16 6-4 12 14 10-10L132 68l18 22 8-6 24 26Z')}
      {cut('M66 83l-7 10 5-2 2 7 5-9 5 3ZM132 76l-10 13 7-3 3 10 5-11 7 4Z')}
      {stampLabel('AFGHANISTAN', 100, 134, 20, 'Condensed')}
      {stampLabel('HINDU KUSH', 100, 153, 15, 'Condensed')}
      {ink('M56 163h88l-44 54Z')}
      {line('M50 176h100M50 189h100M50 202h100', 3.4, true)}
      {line('M100 5L195 112 100 229 5 112Z', 5)}
    </>
  );
}

function PixelAfghanistan() {
  return (
    <>
      <path
        d={`M27 2h4${'v2h2'.repeat(11)}v4${'h-2v2'.repeat(11)}h-4${'v-2h-2'.repeat(11)}v-4${'h2v-2'.repeat(11)}Z`}
      />
      <path d="M28 48h2v6h6v4h-6v4h4v4H24v-4h4v-4h-6v-4h6Z" />
      {initial('আ', 29, 26, 16, true)}
    </>
  );
}

const pyramid = (cx: number, half: number, height: number, top = 1.5, base = 100) =>
  `M${cx - half} ${base}L${cx - top} ${base - height}h${top * 2}L${cx + half} ${base}Z`;

function Sudan() {
  return (
    <>
      <rect x="4" y="4" width="232" height="132" fill="none" stroke="white" strokeWidth="5" />
      {ink(pyramid(62, 26, 74))}
      {ink(pyramid(114, 22, 62, 5))}
      {front(pyramid(30, 17, 48))}
      {front(pyramid(89, 15, 42))}
      {front(pyramid(142, 17, 48) + 'M151 100l2-15h10l2 15Z')}
      {cut('M156.5 100v-8h3v8Z')}
      {line('M64 38l14 50M116 48l12 42M32 62l9 28M91 68l8 22M144 62l7 16', 2.4, true)}
      {ink('M12 98h216v5H12Z')}
      {line('M12 113q6-5 12 0' + 't12 0'.repeat(17), 3.4)}
      {line('M18 124.5q6-5 12 0' + 't12 0'.repeat(16), 3.4)}
      {dot(200, 26, 10)}
      {stampLabel('সুদান', 198, 66, 24)}
      {stampLabel('MEROE', 198, 88, 14)}
    </>
  );
}

function PixelSudan() {
  return (
    <>
      <path d="M42 16h4v6h2v6h2v6h2v6h2v6h4v-6h2v-8h8v8h2v10H2v-4h32v-6h2v-6h2v-6h2v-6h2Z" />
      <path d="M2 54h24v4H2ZM30 54h16v4H30ZM50 54h18v4H50Z" />
      {initial('স', 16, 29, 22)}
    </>
  );
}

export const regular = {
  PE: [200, 200, Peru],
  UZ: [180, 235, Uzbekistan],
  VE: [150, 232, Venezuela],
  MM: [236, 168, Myanmar],
  TZ: [240, 192, Tanzania],
  GH: [200, 200, Ghana],
  KZ: [160, 234, Kazakhstan],
  TW: [150, 234, Taiwan],
  AF: [200, 234, Afghanistan],
  SD: [240, 140, Sudan],
} satisfies Record<string, Regular>;

export const small = {
  PE: (
    <>
      <path d="M5 45 17 31 23 36 38 7Q43 0 48 7L63 45Z" />
      <path fill={paper} d="M43 8 38 24 43 21 42 34 48 22 53 36 51 20Z" />
      <path d="M5 49H67V53H5ZM5 57H67V60H5Z" />
      <path transform="translate(73 1) scale(.59)" d={llama} />
    </>
  ),
  UZ: (
    <>
      <path d="M64 1Q67 7 76 11 88 19 82 32V36H98V60H30V36H46V32Q40 19 52 11 61 7 64 1Z" />
      <path fill={paper} d="M57 60V48Q57 42 64 38 71 42 71 48V60Z" />
      <path d="M64 10V30M56 14Q51 22 53 30M72 14Q77 22 75 30" fill="none" stroke={paper} strokeWidth="3" />
      <path d="M9 60V20H7V15H10V11Q14 2 18 11V15H21V20H19V60ZM109 60V20H107V15H110V11Q114 2 118 11V15H121V20H119V60Z" />
    </>
  ),
  VE: (
    <>
      <path d="M26 46V13H44L48 5H94L98 11H110V46Z" />
      <path fill={paper} d="M75 10H81L82 36H74Z" />
      <path fill={paper} d="M65 47a5.5 5.5 0 0 1 6-8 7 7 0 0 1 14 0 5.5 5.5 0 0 1 6 8Z" />
      <path d="M56 14V34M97 19V34" fill="none" stroke={paper} strokeWidth="3" />
      <path transform="translate(5 21)" d={cloud} stroke={paper} strokeWidth="6" paintOrder="stroke" />
      <path d="M5 56q7-4.5 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  MM: (
    <>
      <path d="M34 51a30 30 0 0 1 60 0Z" />
      <path d="M34 37H94M34 44H94" fill="none" stroke={paper} strokeWidth="3" />
      <path transform="translate(64 60) scale(.78)" d={temple} stroke={paper} strokeWidth="9" paintOrder="stroke" />
      <path d="M8 55H120V60H8Z" />
      <path transform="translate(20 21) scale(1.25)" d={balloon} />
      <path transform="translate(106 26) scale(1.05)" d={balloon} />
    </>
  ),
  TZ: (
    <>
      <path d="M3 40Q27 32 44 11Q48 5 55 5L80 4Q87 4 91 10Q107 32 125 40Z" />
      <path fill={paper} d="M47 13 53 9 81 8 88 13 84 18 79 12 75 21 70 13 65 22 60 14 55 19 52 14Z" />
      <path transform="translate(58 21) scale(.64)" d={elephant} stroke={paper} strokeWidth="10" paintOrder="stroke" />
      <path d="M5 57H123V60H5Z" />
    </>
  ),
  GH: (
    <>
      <path transform="translate(15 -15) scale(.55)" d={sankofa} />
      <ellipse cx="54" cy="26" rx="3.6" ry="4.4" />
      <path d="M66 51V58H73M78 50V58H85" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M5 8H9V54H5ZM13 8H17V54H13ZM21 8H25V54H21ZM103 8H123V13H103ZM103 21.7H123V26.7H103ZM103 35.3H123V40.3H103ZM103 49H123V54H103Z" />
    </>
  ),
  KZ: {
    art: (
      <>
        <circle cx="64" cy="11" r="9.5" />
        <path d="M47 15h4q2 11 13 11t13-11h4q0 15-10 25l-1 20H58l-1-20Q47 30 47 15Z" />
        {[4, 81].map((x) => (
          <g key={x} transform={`translate(${x} 31) scale(.73)`}>
            <path d={horseBody} />
            <path d={horseLegs} fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </>
    ),
    bar: true,
  },
  TW: {
    art: (
      <>
        <path d={'M62.3 1h3.4v9H69v4h5' + 'l-3 6.5h3'.repeat(5) + 'l-3 6.5h2l5 10H50l5-10h2l-3-6.5' + 'h3l-3-6.5'.repeat(5) + 'h5v-4h3.3Z'} />
        {[
          [24, 17, 1.2],
          [40, 43, 0.9],
          [101, 14, 0.95],
          [93, 40, 1.25],
        ].map(([x, y, scale]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path d={lantern} />
            <path d={flame} fill={paper} />
          </g>
        ))}
      </>
    ),
    bar: true,
  },
  AF: (
    <>
      <path d="M3 60 24 34 32 41 50 16 64 36 72 30 94 60Z" />
      <path fill={paper} d="M50 24 43 36 48 34 50 42 55 33 60 36Z" />
      <g transform="translate(101 22) rotate(20)">
        <path d="M0-19 16-3 0 22-16-3Z" />
        <path d="M0-12V14M-9-3H9" fill="none" stroke={paper} strokeWidth="3" />
      </g>
      <path d="M93.5 43q-6 5-1 10t0 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M92.5 53l-7-3.5v8ZM92.5 53l7-3v8Z" />
    </>
  ),
  SD: (
    <>
      <circle cx="112" cy="14" r="9" />
      <path d="M8 52 17.5 18h3L30 52ZM34 52 46 4h4L62 52ZM66 52 73 16h8L88 52ZM92 52 98.5 28h3L108 52ZM5 50H123V55H5Z" />
      <path d="M49 13 56 45M78 23 82 45" fill="none" stroke={paper} strokeWidth="3" />
    </>
  ),
} satisfies Record<string, Small>;

export const compact = {
  PE: [52, 66, PixelPeru],
  UZ: [62, 64, PixelUzbekistan],
  VE: [54, 70, PixelVenezuela],
  MM: [58, 66, PixelMyanmar],
  TZ: [84, 50, PixelTanzania],
  GH: [54, 66, PixelGhana],
  KZ: [50, 68, PixelKazakhstan],
  TW: [52, 66, PixelTaiwan],
  AF: [58, 70, PixelAfghanistan],
  SD: [70, 60, PixelSudan],
} satisfies Record<string, Compact>;
