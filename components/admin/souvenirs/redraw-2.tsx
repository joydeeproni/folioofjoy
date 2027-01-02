import { useId } from 'react';
import { stampFaces } from '../bangla-lettering';
import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel } from './kit';

const n = (v: number) => Math.round(v * 10) / 10;

function NewZealand() {
  const id = useId();
  const left = 'M8 60q10-9 20-6 8 2 11 11l5 6q5 6 6 13l5 10';
  const head = 'M212 38q-11 2-16 13l-4 10q-6 7-8 15l-5 18H212Z';
  const koru = [0, 1, 2, 3, 4, 5, 6]
    .map((i) => `M${24 + i * 26} 201.5q-1-9 7-9 6 0 6 4.5 0 3.5-4 3.5M${37 + i * 26} 203.5q-1 9 7 9 6 0 6-4.5 0-3.5-4-3.5`)
    .join('');
  return (
    <>
      <rect x="5" y="5" width="210" height="156" rx="13" fill="none" stroke="white" strokeWidth="4.5" />
      <clipPath id={id}>
        <rect x="11.5" y="11.5" width="197" height="125" rx="7" />
      </clipPath>
      {stampLabel('1690 M', 47, 31, 13)}
      <g clipPath={`url(#${id})`}>
        {line('M132 24h34M146 31.5h28M20 41h18', 2.8)}
        {line('M156 94l5-11q3-10 11-15 9-7 20-4 9 3 16 12M173 67l-5 13M183 62l-4 14M193 63l-3 10', 3)}
        {ink(
          'M46 94L56 77 61 72 66 58 69 55 73 58 79 44 83 41 86 44 92 30 95 31 102 15 106 27 109 31 112 44 118 55 121 60 129 74 137 83 148 94Z',
        )}
        {cut('M102 23l3 6 3 4-3 2-1 6-3-6-3 5 1-8-4 4Z')}
        {line('M98 46l-7 15M106 47l4 13M89 50l-6 12M114 59l6 13M80 59l-2 4M101 53l-1 9', 2.2, true)}
        {cut('M40 65.5h62a3.25 3.25 0 0 1 0 6.5H40Z')}
        {line('M70 77l-6 11M84 77l-4 11M98 77l-1 11M112 77l3 11M125 79l4 8', 2.2, true)}
        <path d={left + 'H8Z'} fill="black" stroke="black" strokeWidth="9.6" />
        {line(left + 'M28 54l-7 14M37 59l-7 15M42 69l-5 11M17 56l-5 11', 3)}
        {ink('M8 95V85q5-4 9 0 5-5 10-1 5-4 10 0 5-3 9 1l9 5 2 5Z')}
        <path d={head} fill="black" stroke="black" strokeWidth="6.4" />
        {ink(head)}
        {line('M196 66q-3 14-1 30', 3.4, true)}
        {line('M203 47l-4 11M187 77l-3 11M204 70l-1 14', 2.2, true)}
        {line('M56 100h36m7 0h41M68 106h24m7 0h31M82 112h14m6 0h16M94 118h16', 3.4)}
        {line('M14 100h20m8 0h6M18 106h10m8 0h24M34 112h30m8 0h2M52 118h22m8 0h6', 2.6)}
        {line('M148 100h2m32 0h26M138 106h8m34 0h10m8 0h10M126 112h18m34 0h22M118 118h12m8 0h26', 2.6)}
        {ink('M152 105h22l-3 6h-16ZM157 99h11v8h-11Z')}
        {cut('M159.5 101.5h6v3h-6Z')}
        {ink(
          'M8 138V125l5-8 2 7 4-11 3 10 4-7 2 8 5-5 3 6q14-3 26 0t30 1q16 2 30-1 12-2 24 1h12l3-7 3 6 4-10 3 10 4-6 2 7h12V138Z',
        )}
        {cut(
          'M46 131q3-4 8-2 3 3-1 5-6 1-7-3ZM62 129q4-3 7 0 1 3-3 3-4 0-4-3ZM78 132q2-4 8-3 4 2 1 5-8 2-9-2ZM97 129q3-3 7-1 2 3-2 4-5 0-5-3ZM114 131q3-4 9-2 3 3-1 5-7 1-8-3ZM134 129q3-3 6-1 2 3-2 4-4 0-4-3ZM150 132q3-4 8-2 3 3-1 4-6 1-7-2Z',
        )}
      </g>
      {stampLabel('MILFORD SOUND', 110, 154, 15)}
      {stampLabel('NEW ZEALAND', 110, 188, 22)}
      {line('M17 202.5' + 'q6.5-3 13 0t13 0'.repeat(7) + koru, 2.8)}
    </>
  );
}

function PixelNewZealand() {
  return (
    <>
      <path d="M8 44v-2h2v-2h2v-4h2v-2h4v-4h2v-2h2v-4h2v-4h2v-4h4v4h4v-4h2v-4h2V8h2V4h4v4h2v6h2v6h2v6h2v6h2v6h2v4h2v2Z" />
      <path d="M40 10h4v4h-2v4h-2Z" fill={paper} />
      <path d="M4 48h8v2h8v-2h8v2h8v-2h8v2h8v-2h8v4h-8v2h-8v-2h-8v2h-8v-2h-8v2h-8v-2H4ZM14 57h8v2h8v-2h8v2h8v-2h6v4h-6v2h-8v-2h-8v2h-8v-2h-8Z" />
      {initial('ন', 14, 13, 14)}
    </>
  );
}

function Australia() {
  const id = useId();
  const up = (t: number) => 76 - 132 * t * (1 - t);
  const low = (t: number) => 100 - 196 * t * (1 - t);
  const web = Array.from({ length: 25 }, (_, i) => `${n(37 + 5.25 * i)} ${n(i % 2 ? up(i / 24) : low(i / 24))}`).join('L');
  const hangers = Array.from({ length: 11 }, (_, i) => `M${n(61 + i * 7.8)} 76V${n(low((24 + i * 7.8) / 126))}`).join('');
  const ring = Array.from({ length: 60 }, (_, i) => {
    const r = i % 2 ? 93.6 : 85.6;
    return `${n(100 + r * Math.sin((i * Math.PI) / 30))} ${n(100 - r * Math.cos((i * Math.PI) / 30))}`;
  }).join('L');
  return (
    <>
      <circle cx="100" cy="100" r="95.5" fill="none" stroke="white" strokeWidth="3" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="white" strokeWidth="2.6" />
      {line(`M${ring}Z`, 2.4)}
      <path id={id} d="M34 100a66 66 0 0 1 132 0" fill="none" />
      <text textAnchor="middle" style={{ fontFamily: stampFaces.Regular, fontSize: 13, letterSpacing: 2 }}>
        <textPath href={'#' + id} startOffset="50%">
          SYDNEY
        </textPath>
      </text>
      <clipPath id={id + 'c'}>
        <circle cx="100" cy="100" r="79.5" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        {ink('M42 48q0-4 4-4 1-4 6-3 4-2 6 2 3 0 3 5ZM140 51q0-4 4-4 2-4 6-2 5-1 5 3 3 1 3 3Z')}
        {line('M37 76Q100 10 163 76M37 100Q100 2 163 100', 3)}
        {line(`M${web}`, 2.4)}
        {line(hangers, 2.4)}
        {line('M20 76H180', 3.2)}
        {ink('M31 104V63h2v-3h6v3h2v41ZM159 104V63h2v-3h6v3h2v41Z')}
        {cut('M35 82h2.2v14h-2.2ZM163 82h2.2v14h-2.2Z')}
        {line('M22 104h10M168 104h10', 3)}
        {ink('M60 115Q58 106 48 103Q51 109 49 115Z')}
        {ink('M86 115Q82 96 63 90Q68 103 64 115Z')}
        {ink('M89.5 115Q92 92 118 81Q112 99 119 115Z')}
        {ink('M123 115Q126 99 143 91Q139 103 144 115Z')}
        {ink('M145.5 115Q147 106 156 101Q153.5 108 157 115Z')}
        {ink('M38 123v-3h4v-3h4v-3H161v9Z')}
        {line('M68.5 109L79 101M67.5 105L73 96M113 109L100 98M114.5 105L108 91M139.5 109L131 103M140.5 105L136 98M153.5 111L150.5 106', 2, true)}
        {line('M52 118.5h103', 2, true)}
        {ink('M44 137h28l-3 5.5H47ZM48 131.5h20v6H48ZM56 127.5h4v5h-4Z')}
        {cut('M50.5 133.3h3v2.2h-3ZM56.5 133.3h3v2.2h-3ZM62.5 133.3h3v2.2h-3Z')}
        {ink('M140 126.5l-7 10h13ZM129 139.5h22l-3 4h-16Z')}
        {line('M140 135v6', 2.4)}
        {line(
          'M78 131q2.5-2.5 5 0t5 0 5 0M100 131q2.5-2.5 5 0t5 0 5 0M80 140q2.5-2.5 5 0t5 0 5 0M102 140q2.5-2.5 5 0t5 0 5 0 5 0M156 140q2.5-2.5 5 0t5 0M33 139q2.5-2.5 5 0',
          2.6,
        )}
      </g>
      {ink('M30.4 147H169.6A84 84 0 0 1 30.4 147Z')}
      <g fill="black">{stampLabel('অস্ট্রেলিয়া', 100, 167, 18)}</g>
      {line('M84 175q4-3 8 0t8 0 8 0 8 0', 2.2, true)}
    </>
  );
}

function PixelAustralia() {
  return (
    <>
      <path d="M22 44V32h2v-6h2v-4h2v-4h2v-2h2v-2h2v-2h2v-2h2v12h-2v16h2v6ZM42 44v-8h2v-6h2v-4h2v-2h2v-2h2v-2h2v10h-2v10h2v4ZM18 44v-8h-2v-6h-2v-4h-2v-2h-2v-2H8v-2H6v10h2v10H6v4Z" />
      <path d="M4 44h54v6H4ZM6 54h8v2h8v-2h8v2h8v-2h8v2h8v-2h2v4h-2v2h-8v-2h-8v2h-8v-2h-8v2h-8v-2H6Z" />
      {initial('অ', 51, 8, 14)}
    </>
  );
}

function Israel() {
  const id = useId();
  const s = (x: number) => (x < 135 ? 1 - 0.26 * ((135 - x) / 87) ** 1.5 : 1 - 0.2 * ((x - 135) / 40) ** 1.5);
  const y = (x: number, yc: number) => n(112 + (yc - 112) * s(x));
  const curve = (yc: number, x0: number, x1: number) =>
    Array.from({ length: 13 }, (_, i) => x0 + ((x1 - x0) * i) / 12)
      .map((x) => `${n(x)} ${y(x, yc)}`)
      .join('L');
  const strip = (top: number, bottom: number, x0: number, x1: number) =>
    `M${curve(top, x0, x1)}L${curve(bottom, x1, x0)}Z`;
  const kiosk = 'M63 123V107h-5v-3.5h5q2-5 6-5t6 5h5v3.5h-5V123Z';
  const crown: [number, number, number][] = [
    [183, 66, 10],
    [176.5, 79, 8.5],
    [191, 78, 9],
    [181, 92, 9],
    [192, 93, 7.5],
  ];
  return (
    <>
      <path d="M5 5H165A40 40 0 0 1 205 45V160H5Z" fill="none" stroke="white" strokeWidth="4.5" strokeLinejoin="round" />
      {line('M19 5V130' + Array.from({ length: 13 }, (_, i) => `M5 ${13 + 9 * i}H19`).join(''), 2.6)}
      {ink('M5 130H205V160H5Z')}
      <g fill="black">{stampLabel('TEL AVIV', 105, 153, 22)}</g>
      <clipPath id={id}>
        <path d="M24 11.5H165A33.5 33.5 0 0 1 198.5 45V125H24Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {dot(66, 26.5, 6)}
        {repeat(10, (i) => at(66, 26.5, 1, line('M0-10.6V-13', 2.6), i * 36))}
        {line(`M${curve(33, 52, 169)}V123M36 123V41h16v82M24 123H200`, 3)}
        {line(
          `M${curve(25, 104, 160)}` + [104, 118, 132, 146, 160].map((x) => `M${x} ${y(x, 25)}V${y(x, 33)}`).join(''),
          2.6,
        )}
        {repeat(8, (i) => ink(`M41.5 ${48 + 7.5 * i}h5v4.5h-5Z`))}
        {[40, 57, 74].map((top) => (
          <g key={top}>
            <path d={strip(top, top + 9, 52, 75) + strip(top, top + 9, 78.4, 164.6)} />
            {[92, 103, 114, 125, 136, 147, 157].map((x) => (
              <path key={x} d={`M${x} ${y(x, top + 2.4)}h3V${y(x, top + 6.6)}h-3Z`} fill="black" />
            ))}
          </g>
        ))}
        {[56.6, 71.4, 87.4, 103.4, 119.4, 135.4, 151.4].map((x, i, all) => (
          <path key={x} d={strip(91, 118, x, (all[i + 1] ?? 168) - 3.4)} />
        ))}
        <path d={kiosk} fill="black" stroke="black" strokeWidth="6.6" />
        {ink(kiosk)}
        {cut('M66 110h6v6h-6Z')}
        {line('M29.5 123V84', 2.6)}
        {dot(29.5, 81, 3.4)}
        {crown.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r + 3.3} fill="black" />
        ))}
        {line('M185 100V118', 10, true)}
        {crown.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
        {line('M185 96V123', 3.4)}
        {line('M178 65q4-4 8 0M172 80q3-3 6 0M187 77q3-3 6 0M177 92q3-3 6 0M189 93q2.5-2.5 5 0M183 73q3-3 6 0', 2, true)}
      </g>
      {stampLabel('ইসরায়েল', 105, 188, 24)}
      {line('M7 174h36M7 182h36M167 174h36M167 182h36', 3)}
    </>
  );
}

function PixelIsrael() {
  return (
    <>
      <path
        fillRule="evenodd"
        d="M4 4h14v60H4ZM8 8v4h6V8ZM8 16v4h6v-4ZM8 24v4h6v-4ZM8 32v4h6v-4ZM8 40v4h6v-4ZM8 48v4h6v-4ZM8 56v4h6v-4Z"
      />
      <path d="M22 6h30v2h2v2h2v2H22ZM22 18h30v2h2v2h2v2H22ZM22 30h30v2h2v2h2v2H22Z" />
      <path d="M22 42h24v22H22ZM50 42h4v22h-4ZM2 64h58v2H2Z" />
      {initial('ই', 34, 53, 16, true)}
    </>
  );
}

const minaret =
  'M-5.5 0V-24h-2v-3h3V-50h-2v-3h2.75V-66h-1.75v-2.5h2.5V-74q-2-3.5 3-7.5 5 4 3 7.5v5.5h2.5v2.5h-1.75v13h2.75v3h-2v23h3v3h-2V0Z';

function Emirates() {
  const id = useId();
  const zig = (x: number) => `M${x} 17` + 'l6-8 6 8'.repeat(4);
  return (
    <>
      {ink('M5 5H66V21H5ZM174 5H235V21H174ZM5 168H235V188H5Z')}
      {line(zig(11) + zig(181), 3.2, true)}
      {stampLabel('ABU DHABI', 120, 17.5, 13)}
      {repeat(12, (i) => (
        <path d={`M${15.5 + i * 19} 172.5l5.5 5.5-5.5 5.5-5.5-5.5Z`} fill="none" stroke="black" strokeWidth="3.2" />
      ))}
      {line('M6.3 21V168M233.7 21V168', 2.6)}
      <clipPath id={id}>
        <rect x="11" y="24.5" width="218" height="118" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {line('M52 44h14M55 51h9M174 44h14M176 51h9', 2.6)}
        {at(40, 112, 1, ink(minaret))}
        {at(200, 112, 1, ink(minaret))}
        {line('M40 32v-6M200 32v-6', 2.4)}
        {[40, 200].map((x) => (
          <path key={x} d={`M${x - 1} 92h2v12h-2ZM${x - 1} 66h2v14h-2ZM${x - 1} 49h2v7h-2Z`} fill="black" />
        ))}
        {line('M45 86H195M70 86V74H170V86', 3)}
        {line('M11 112H229', 3.4)}
        {repeat(9, (i) => ink(`M${51.5 + 16 * i} 107v-9q0-4 5-7 5 3 5 7v9Z`))}
        {[52, 61, 78, 90, 102, 114, 126, 138, 150, 162, 179, 188].map((x) => (
          <path key={x} d={`M${x - 3} 86v-2q-1.5-2.5 3-5.5 4.5 3 3 5.5v2Z`} />
        ))}
        {ink('M106 74V64C97 57 100 48 109 44C115 41 119 41 120 37C121 41 125 41 131 44C140 48 143 57 134 64V74Z')}
        {[82, 158].map((x) => (
          <path
            key={x}
            transform={`translate(${x} 74) scale(1.25)`}
            d="M-6 0V-5C-10.5-9-9-14-4.5-16C-2-17.5-0.5-18.5 0-21C0.5-18.5 2-17.5 4.5-16C9-14 10.5-9 6-5V0Z"
          />
        ))}
        {line('M120 38v-7M117.6 29.5a2.4 2.4 0 0 0 4.8 0M82 49v-7M158 49v-7', 2.4)}
        {line('M112 61q-5-7 3-13M120 61V47M128 61q5-7-3-13M82 67v-9M158 67v-9', 2, true)}
        {[18.5, 221.5].map((x, i) => (
          <g key={x} transform={`translate(${x} 0) scale(${i ? -1 : 1} 1)`}>
            {line('M0 112V88', 3.2)}
            {line('M0 88q-4-5-7 1M0 88q-2-8-7-7M0 88q1-8 5-9M0 88q4-5 8-1M0 88q-6 1-6 8M0 88q5 1 6 8', 2.6)}
          </g>
        ))}
        {repeat(9, (i) => ink(`M${51.5 + 16 * i} 117v5q0 3 5 5.5 5-2.5 5-5.5v-5Z`))}
        {line('M36 117.5h8M37 123.5h6M38 129.5h4M196 117.5h8M197 123.5h6M198 129.5h4', 2.6)}
        {line('M30 135.5h14m8 0h30m8 0h40m8 0h26m8 0h30', 2.6)}
      </g>
      {stampLabel('EMIRATES', 120, 161, 20, 'Wide')}
    </>
  );
}

function PixelEmirates() {
  return (
    <>
      <path d="M28 2h2v2h4V2h2v4h-2v6h2v2h2v2h4v2h4v2h2v18h-2v2h-2v2h-2v6H22v-6h-2v-2h-2v-2h-2V20h2v-2h4v-2h4v-2h2v-2h2V6h-2Z" />
      <path d="M4 10h4v8h2v2H8v12h2v2H8v14H4V34H2v-2h2V20H2v-2h2ZM56 10h4v8h2v2h-2v12h2v2h-2v14h-4V34h-2v-2h2V20h-2v-2h2ZM2 48h60v4H2Z" />
      {initial('স', 32, 30, 14, true)}
    </>
  );
}

const churchSolid =
  'M-11-47L0-68 11-47H8.5V-27.5L16-21V-15H27L23-21H13V-23.2L0-33-13-23.2V-21H-23L-27-15H-16V-21L-8.5-27.5V-47Z';

function Georgia() {
  const id = useId();
  const hill = 'M10 142q16-8 30-14h100q14 4 30 12';
  const ridges = 'M10 120V94l8-6 7 7 9-11 8 9 7 3 5 14ZM170 118V90l-9-8-8 10-8-6-9 12-6 14Z';
  const church = (
    <>
      {ink('M-11-47L0-68 11-47ZM-8.5-48h17v22h-17ZM-16-21L0-33 16-21ZM-27-15l4-6h11v6ZM27-15l-4-6h-11v6ZM33-24L40-36 47-24Z')}
      {line('M0-67v-9M-3-71.5h6', 2.4)}
      {line('M-13-21V0M13-21V0M-25-15V0M25-15V0M35.3-24V0M44.7-24V0M34-14h12', 2.6)}
    </>
  );
  return (
    <>
      <path d="M8 192V88A82 82 0 0 1 172 88V192Z" fill="none" stroke="white" strokeWidth="4.5" strokeLinejoin="round" />
      <clipPath id={id}>
        <path d="M14 153V88A76 76 0 0 1 166 88V153Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {dot(49, 42, 3.6)}
        {repeat(7, (i) => at(49, 42, 1, line('M0 0Q6.5 0 7-7.5', 3), (i * 360) / 7))}
        {line('M30 77L40 70 52 66 70 46 80 40 90 28q8-6 16 0l10 10 8 4 14 18 12 6 12 12', 3.2)}
        {ink('M104 27l12 11 8 4 14 18 12 6 12 12-10-2-6-6-6 4-6-10-6 2-6-14-6 2-4-10-4 2Z')}
        {line('M95 27l-3 11-8 9M99 28l1 14-4 9M62 56l4 7M45 68l5 6', 2.6)}
        {cut('M22 75h56a4.5 4.5 0 0 1 0 9H22Z')}
        {line('M26 79.5h46', 2.4)}
        <path d={ridges} fill="black" stroke="black" strokeWidth="6.4" />
        {ink(ridges)}
        {line('M18 94l-2 12M34 90l-3 14M42 100l-1 10M161 88l2 14M145 92l2 14M153 98l1 12', 2.2, true)}
        <path d={hill + 'V160H10Z'} fill="black" stroke="black" strokeWidth="9.6" />
        <g transform="translate(80 128)">
          <path
            d="M-11-47L0-68 11-47H8.5V-27L16-21H27V0H-27V-21H-16L-8.5-27V-47ZM33-24L40-36 47-24V0H33ZM-1-66h2v-10h-2Z"
            fill="black"
            stroke="black"
            strokeWidth="6.6"
            strokeLinejoin="round"
          />
          {church}
          {line('M-5.2-44v9M0-44v9M5.2-44v9', 2, true)}
          {ink('M-2.5 0v-7q2.5-3.5 5 0v7Z')}
          {line('M-19-10.5v3M19-10.5v3', 2.6)}
        </g>
        {line(hill, 3)}
        {line('M40 134.5h100M48 128v6.5M58 128v6.5M70 128v6.5M82 128v6.5M94 128v6.5M106 128v6.5M118 128v6.5M130 128v6.5', 2.6)}
        {line('M46 151L62 146 38 141 62 134.5', 2.6)}
        {ink('M16 153v-5l4-4 4 4v5ZM28 153v-6l4-4 4 4v6Z')}
        {line('M84 143h9M100 149h7M116 142h8M132 148h9M72 150h8M148 143h6', 2.6)}
      </g>
      {line('M16 163' + 'q5-9 10 0t10 0'.repeat(7) + 'q5-9 10 0M16 163' + 'q5 9 10 0t10 0'.repeat(7) + 'q5 9 10 0', 2.6)}
      {stampLabel('GERGETI 2170 M', 90, 183.5, 13)}
      {stampLabel('GEORGIA', 90, 222, 24, 'Wide')}
    </>
  );
}

function PixelGeorgia() {
  return (
    <>
      <path d="M34 52V40h2V26h2v-8h2v-4h2v-4h2V6h2V2h4v4h2v4h2v4h2v4h2v4h2v4h2v8h2v6h2v12Z" />
      <path d="M46 10h4v2h2v2h-2v-2h-4v2h-2v-2h2Z" fill={paper} />
      <path
        fillRule="evenodd"
        d="M18 8h4v4h2v4h2v4h2v4h-2v10h-2v2h4v2h4v2h-2v12H10V40H8v-2h4v-2h4v-2h-2V24h-2v-4h2v-4h2v-4h2ZM19 26v6h2v-6ZM18 46v6h4v-6Z"
      />
      <path d="M2 52h66v4H2Z" />
      {initial('জ', 50, 40, 14, true)}
    </>
  );
}

export const regular = {
  NZ: [220, 218, NewZealand],
  AU: [200, 200, Australia],
  IL: [210, 198, Israel],
  AE: [240, 193, Emirates],
  GE: [180, 233, Georgia],
} satisfies Record<string, Regular>;
export const small = {
  NZ: (
    <>
      <path d="M27 45L35 33 39 30 43 20 46 18 49 20 54 10 57 8 60 10 66 1 70 10 73 13 76 22 81 29 88 38 95 45Z" />
      <path d="M66 7l2 5 2 2-2 1-1 4-2-4-2 3 0-5ZM38 25h48a2.5 2.5 0 0 1 0 5H38Z" fill={paper} />
      <path d="M3 45V31q9-5 14 3l6 11ZM125 45V24q-10 0-15 10l-8 11Z" />
      <path d="M6 50h116M38 56h20m6 0h24" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  AU: (
    <>
      <path d="M26 44Q24 32 12 28Q15 36 13 44ZM29 44Q31 24 51 14Q46 30 52 44ZM55 44Q57 32 69 26Q66 36 70 44ZM73 44Q74 37 82 33Q80 39 83 44ZM6 44h82v6H6ZM117 50V28h7v22Z" />
      <path
        d="M73.5 19.75Q99.75-6.5 126 46M88 36H125M92 36V12.5M102 36V15.5M112 36V25"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M3 55H125" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  IL: (
    <>
      <path
        d="M34 17Q89-5 120 14V58M20 58V10h14v48M3 58H125M52 58V49M68 58V49M84 58V49M100 58V49"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M42 24.5Q87 8.4 112.5 22.8M42 33.5Q87 23 112.5 32.4M42 42.5Q87 37.8 112.5 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path d="M25 16h4v4h-4ZM25 23h4v4h-4ZM25 30h4v4h-4ZM25 37h4v4h-4ZM25 44h4v4h-4Z" />
    </>
  ),
  AE: (
    <>
      <path d="M19 58V30h-2v-3h2V14h-1.5v-2.5H19V8l3-5 3 5v3.5h1.5V14H25v13h2v3h-2v28ZM103 58V30h-2v-3h2V14h-1.5v-2.5H103V8l3-5 3 5v3.5h1.5V14H109v13h2v3h-2v28Z" />
      <path d="M52 36V28C45 21 48 13 55 10C60 8 63 6 64 2C65 6 68 8 73 10C80 13 83 21 76 28V36ZM32 36v-5q-2-5 5-10 7 5 5 10v5ZM86 36v-5q-2-5 5-10 7 5 5 10v5Z" />
      <path d="M22 35.5H106M3 58H125" fill="none" stroke="currentColor" strokeWidth="3" />
      {[34, 47, 60, 73, 86].map((x) => (
        <path key={x} d={`M${x} 53v-8q0-3 4-5 4 2 4 5v8Z`} />
      ))}
    </>
  ),
  GE: (
    <>
      <path d="M31 24L42 4 53 24H50V34.2L60 44H57V56H27V44H24L34 34.2V24Z" />
      <path d="M38 27h2.5v6H38ZM43.5 27H46v6h-2.5ZM40 56v-6q2-3 4 0v6Z" fill={paper} />
      <path d="M66 56V42h-2l6-9 6 9h-2v14Z" />
      <path d="M68.5 45h3v5h-3Z" fill={paper} />
      <path
        d="M76 25L84 12q8-7 16 0l24 33M80.3 18l3.7 7 7-4 4 8 5-8 9.8 9M3 57.5H125"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </>
  ),
} satisfies Record<string, Small>;
export const compact = {
  NZ: [64, 64, PixelNewZealand],
  AU: [62, 62, PixelAustralia],
  IL: [62, 68, PixelIsrael],
  AE: [64, 54, PixelEmirates],
  GE: [70, 58, PixelGeorgia],
} satisfies Record<string, Compact>;
