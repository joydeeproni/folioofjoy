import { at, type Compact, cut, dot, initial, ink, line, paper, type Regular, repeat, type Small, stampLabel, windows } from './kit';

// A lotus-bud tower, 26 wide and 46 tall, standing on the origin.
const bud = 'M-13 0v-10h2v-8h2v-7h2v-6h2v-5h2l3-10 3 10h2v5h2v6h2v7h2v8h2v10Z';
const towers = [
  [118, 70, 1],
  [80, 70, 0.74],
  [156, 70, 0.74],
  [38, 84, 0.62],
  [198, 84, 0.62],
] as const;

function Cambodia() {
  return (
    <>
      <rect x="4" y="4" width="228" height="162" fill="none" stroke="white" strokeWidth="5" />
      {dot(118, 56, 40)}
      {/* The sun stands behind the temple, so the temple first clears a strip of paper. */}
      <g fill="black" stroke="black" strokeLinejoin="round">
        <path d="M22 96V82h38V68h116v14h38v14Z" strokeWidth="6.4" />
        {repeat(5, (i) => at(towers[i][0], towers[i][1], towers[i][2], <path d={bud} strokeWidth={6.4 / towers[i][2]} />))}
      </g>
      {ink('M22 96V82h38V68h116v14h38v14Z')}
      {repeat(5, (i) => at(towers[i][0], towers[i][1], towers[i][2], ink(bud)))}
      {line('M109 60h18M111 52h14M113 45h10M74 62.5h12M75.5 57h9M150 62.5h12M151.5 57h9', 2.2, true)}
      {windows(30, 86, 9, 1, 9, 12, 4, 6)}
      {windows(130, 86, 9, 1, 9, 12, 4, 6)}
      {cut('M112 96V85h12v11ZM66 73h34v3H66ZM136 73h34v3h-34Z')}
      {line(
        'M26 103h184M32 110h12m20 0h108m20 0h12M36 117h4m34 0h12m22 0h20m22 0h12m34 0h4M77 124h6m27 0h16m27 0h6M113 131h10',
        4,
      )}
      {stampLabel('ANGKOR', 46, 32, 13)}
      {stampLabel('WAT', 189, 32, 13)}
      {stampLabel('CAMBODIA', 118, 157, 19, 'Wide')}
    </>
  );
}

function Kyrgyzstan() {
  return (
    <>
      {line('M8 134V100A102 92 0 0 1 212 100V134', 5)}
      {ink('M5.5 130h209v32H5.5Z')}
      <g fill="black">{stampLabel('KYRGYZSTAN', 110, 154.5, 23)}</g>
      {ink('M22 70L44 47 52 54 70 30 83 44 91 38 110 19 129 42 137 35 150 50 162 37 198 70Z')}
      {cut(
        'M70 36l-9 13 6-3 4 6 4-7 6 5ZM110 26L99 41l7-4 4 8 5-9 7 6ZM162 43l-7 10 5-3 4 6 3-6 6 4ZM44 52l-6 8 5-2 4 5 4-6Z',
      )}
      {ink('M34 100Q40 85 62 80v-5h20v5Q104 85 110 100ZM38 104h68v22H38Z')}
      {cut('M64 126V110h16v16ZM46 110l4 5-4 5-4-5ZM56 110l4 5-4 5-4-5ZM88 110l4 5-4 5-4-5ZM98 110l4 5-4 5-4-5Z')}
      {line('M64 84L48 96M72 84v12M80 84l16 12', 2.2, true)}
      {at(
        162,
        126,
        1,
        <>
          {ink(
            'M-33-34L-27-44-24-51-22-45Q-12-45-6-37 4-33 16-37 24-37 25-28L24-18 26-12 24-3 25 0H20V-4L21-12 17-19Q6-23-8-21L-9-11V-3L-8 0H-13V-4L-14-11-16-23Q-18-30-21-34L-26-33-32-30Z',
          )}
          {line('M-4-22L-2-2.25M12-20L13-2.25M23-34Q35-33 33-10', 4.5)}
          {cut('M-2-32h11v7H-2Z')}
        </>,
      )}
    </>
  );
}

function Yemen() {
  return (
    <>
      {ink('M8 80Q10 40 50 20 100-4 150 20 190 40 192 80 150 90 100 90T8 80Z')}
      {line(
        'M100 80V36M100 60L82 32M100 60l18-28M68 78L48 42M132 78l20-36M58 60L34 54M142 60l24-6M84 76L72 50M116 76l12-26',
        2.2,
        true,
      )}
      {line('M100 124V84M97 124Q86 104 64 84M103 124q11-20 33-40M94 126Q64 112 30 80M106 126q30-14 64-46', 5.5)}
      {line('M100 106L88 86M100 106l12-20M60 106Q52 96 48 85M140 106q8-10 12-21', 4)}
      {ink('M89 154Q94 138 92 120h16q-2 18 3 34ZM44 160Q100 146 156 160Z')}
      {dot(32, 130, 11)}
      {ink('M158 138q14-14 28 0-14 4-28 0Z')}
      {line('M172 138v20', 3.5)}
      {ink('M160 160q12-6 24 0Z')}
      {stampLabel('ইয়েমেন', 100, 190, 25, 'Wide')}
      {stampLabel('SOCOTRA', 100, 207, 13, 'Wide')}
    </>
  );
}

const leaf = 'M0 0Q10-15 0-32Q-10-15 0 0Z';

function ElSalvador() {
  return (
    <>
      <path d="M6 170L92 38Q110 48 128 38L214 170Z" stroke="white" strokeWidth="4" strokeLinejoin="round" />
      {ink('M108 34Q98 30 103 22 97 14 107 11 112 2 124 8 134 7 133 16 140 22 131 26 128 34 118 31Z')}
      {dot(149, 12, 4.5)}
      {line('M102 51Q100 60 95 68M110 53v17M118 51q2 9 7 17', 2.6, true)}
      {line('M54 152Q104 136 150 102', 3, true)}
      <g fill="black">
        {repeat(3, (i) => (
          <>
            {at(78 + i * 30, 143 - i * 15.5, 1, <path d={leaf} />, -10)}
            {at(78 + i * 30, 143 - i * 15.5, 0.86, <path d={leaf} />, 120)}
            <circle cx={70.5 + i * 30} cy={141.5 - i * 15.5} r="4.2" />
            <circle cx={75 + i * 30} cy={150.5 - i * 15.5} r="4.2" />
          </>
        ))}
      </g>
      {stampLabel('IZALCO', 46, 34, 13)}
      {stampLabel('EL SALVADOR', 110, 194, 20)}
    </>
  );
}

function Croatia() {
  return (
    <>
      {line('M10 8h180v100q0 70-90 112Q10 178 10 108Z', 5)}
      {stampLabel('CROATIA', 100, 33, 19, 'Wide')}
      {ink(
        'M17 112V90h10V60h-4V50h10V40h18v10h10v10h-4v30h7V78l10-11 10 11v3l9-10 9 10v-9h2a11 11 0 0 1 22 0v12h6V52l7-12 7 12v32h2v-6l9-10 9 10v4h17v30ZM111.5 63V53h7v10Z',
      )}
      {windows(64, 91, 13, 1, 9, 12, 5, 4)}
      {cut(
        'M38 38h3v5h-3ZM43.5 38h3v5h-3ZM27 48h3v5h-3ZM54 48h3v5h-3ZM40 68h4v9h-4ZM108 112v-8q5-6 10 0v8ZM72 80h4v6h-4ZM109 76h3v6h-3ZM118 76h3v6h-3ZM137 56h4v9h-4ZM155 80h4v6h-4ZM172 80h3v5h-3ZM177.5 80h3v5h-3Z',
      )}
      {line('M30 64h24M107 73h16', 2.2, true)}
      {stampLabel('DUBROVNIK', 100, 127, 13)}
      {ink('M74 174q26 6 52 0l-8 12H82ZM102 137v33h26ZM98 143v27H78Z')}
      {line('M100 135v41', 4)}
      {line('M106 152l10 12', 2.2, true)}
      {line('M55 181q4-5 8 0t8 0M129 181q4-5 8 0t8 0M82 195q6-5 12 0t12 0 12 0M91 205q4.5-5 9 0t9 0', 3)}
    </>
  );
}

function CostaRica() {
  const frond = (
    <>
      {ink(leaf)}
      {line('M0-7v-16', 2.2, true)}
    </>
  );
  return (
    <>
      {line('M34 28Q120 12 206 24', 10)}
      {at(36, 27, 1, frond, -72)}
      {at(38, 29, 0.9, frond, -128)}
      {at(204, 24, 1, frond, 72)}
      {at(202, 26, 0.9, frond, 126)}
      {at(196, 27, 0.9, frond, 174)}
      {line('M98 82Q84 52 86 22M104 80q12-28 16-60', 14)}
      {line('M166 82q-2-32 4-61', 19)}
      {line(
        'M80 23q-2-9 2-13M86 22q-1-9 2-13M92 21q0-8 3-11M114 21q-1-9 2-13M120 20q0-9 3-13M126 20q1-8 4-11M163 22q-1-9 2-13M170 21q0-9 3-13M177 21q1-8 4-11',
        3.6,
      )}
      {line('M100 86Q134 106 168 86', 38)}
      {dot(72, 92, 23)}
      <ellipse cx="72" cy="94" rx="16" ry="14.5" fill="black" />
      {line('M64 90L53 99M80 90L91 99', 5.5)}
      {dot(72, 96.5, 3)}
      {line('M72 97v5M66 100.5q6 5 12 0', 2.6)}
      {line('M112 104l9 4M130 110h10M150 107l9-4M124 92l8 2M144 94l8-2', 2.2, true)}
      {stampLabel('COSTA RICA', 120, 145, 22)}
      {stampLabel('PURA VIDA', 120, 165, 14, 'Wide')}
    </>
  );
}

function Georgia() {
  return (
    <>
      <ellipse cx="88" cy="113" rx="82" ry="107" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('KAKHETI', 88, 40, 14)}
      {line('M134 60Q104 48 70 60 56 62 52 54 50 47 58 46M68 60v14M122 56v14', 3.6)}
      {at(
        122,
        80,
        0.85,
        <>
          {ink('M0-14Q-6-24-14-18-24-12-17-2-27 6-17 14-10 20-4 13L0 25 4 13Q10 20 17 14 27 6 17-2 24-12 14-18 6-24 0-14Z')}
          {line('M0-8V16M0-5L-12 6M0-5L12 6', 2.5, true)}
        </>,
      )}
      {repeat(4, (j) => repeat(4 - j, (i) => dot(68 + (i - (3 - j) / 2) * 9.5, 76 + j * 8.5, 5.8)))}
      {repeat(4, (j) => repeat(4 - j, (i) => dot(66.2 + (i - (3 - j) / 2) * 9.5, 74.2 + j * 8.5, 1.5, true)))}
      {ink('M144 128Q122 172 62 160 38 154 30 130 46 146 74 146 110 146 126 108Z')}
      <ellipse cx="135" cy="118" rx="15" ry="5.5" transform="rotate(48 135 118)" />
      <ellipse cx="135" cy="118" rx="10.5" ry="2.3" transform="rotate(48 135 118)" fill="black" />
      {line('M113 110l27 30M56 136L45 162', 3.4, true)}
      {dot(30, 129, 4.2)}
      {stampLabel('GEORGIA', 88, 184, 19)}
      {line('M64 200h14M98 200h14', 3)}
      {dot(88, 200, 3.4)}
    </>
  );
}

function Lithuania() {
  return (
    <>
      {line('M6 6H171a9 9 0 0 0 18 0H234V154H189a9 9 0 0 0-18 0H6Z', 5)}
      <path d="M180 22V138" fill="none" stroke="white" strokeWidth="2.8" strokeDasharray="6 5" />
      {at(206.5, 80, 1, stampLabel('TRAKAI', 0, 5.6, 16, 'Wide'), -90)}
      {dot(206.5, 19, 2.8)}
      {dot(206.5, 141, 2.8)}
      {ink(
        'M22 104V62h-3L33 38 47 62h-3v14h14V54h-2L69 34 82 54h-2v22h16V44h-3L110 18l17 26h-3v20l9.5-11 9.5 11v-2L157 38l14 24h-3v42Z',
      )}
      {line('M16 104h154', 6)}
      {windows(102, 54, 2, 2, 11, 14, 5, 8)}
      {cut(
        'M64 101V90q5-7 10 0v11ZM66.5 62h5v8h-5ZM31 70h4v10h-4ZM155 70h4v10h-4ZM127 72h4v8h-4ZM136 72h4v8h-4ZM49 84h4v7h-4ZM86 84h4v7h-4Z',
      )}
      {line('M20 115q6-4 12 0' + 't12 0'.repeat(11) + 'M44 126q6-4 12 0' + 't12 0'.repeat(7), 3)}
      {stampLabel('LITHUANIA', 94, 145.5, 17)}
    </>
  );
}

function Panama() {
  return (
    <>
      <rect x="4" y="4" width="228" height="160" rx="22" fill="none" stroke="white" strokeWidth="5" />
      {stampLabel('পানামা', 136, 54, 24, 'Wide')}
      {ink('M22 76h14v44h164V76h14v60H22Z')}
      {line('M26.5 87h5M26.5 98h5M26.5 109h5M204.5 87h5M204.5 98h5M204.5 109h5', 2.4, true)}
      {ink('M46 88H178L192 84 182 108H52ZM52 90V62h-2v-6h8V44h10v12h12v6h-4v28Z')}
      {windows(55, 66, 3, 1, 7, 12, 4, 5)}
      {line('M60 100h108', 2.2, true)}
      {dot(60, 34, 5)}
      {dot(49, 26, 3.5)}
      {repeat(6, (i) =>
        repeat(i < 5 ? 2 : 1, (j) => <rect x={82 + i * 15} y={77 - j * 11} width="12" height="8" />),
      )}
      {line('M44 114h30m8 0h44m8 0h20m8 0h26M40 150h30M166 150h30', 2.8)}
      {stampLabel('CANAL', 118, 155, 15, 'Wide')}
    </>
  );
}

// A weathervane cock facing left, standing on the origin.
const cock =
  'M0 0Q-9 0-10-9L-10-16-15-18-11-21-10-25-8-22-6-25-5-20Q-5-14-1-12L4-12Q5-22 12-26 20-24 20-12 16-19 11-18 9-12 10-6 8 0 0 0Z';

function Latvia() {
  return (
    <>
      {line('M10 229V84Q10 30 80 6 150 30 150 84V229Z', 5)}
      {at(80, 44, 1, ink(cock))}
      {line('M80 42v8', 3.4)}
      {dot(80, 50.5, 3.4)}
      {ink(
        'M78.5 51h3L85 94H75ZM73 92h14v12H73ZM73 102h14q1 10 7 17H66q6-7 7-17ZM69 117h22v14H69ZM69 130h22l5 9v41H64v-41Z',
      )}
      {ink('M24 180V126h-2v-4h4Q24 110 36 104 48 110 46 122h4v4h-2v54ZM32 108V94h8v14ZM30 96L36 78l6 18Z')}
      {ink('M112 180V134h-2L124 82l14 52h-2v46Z')}
      {ink('M16 180V166l9-9v23ZM47 180V161l9-10 9 10v19ZM95 180V161l9-10 9 10v19ZM135 180V157l9 9v14Z')}
      {dot(80, 150, 4.5, true)}
      {cut(
        'M77 160h6v12h-6ZM77.5 95h5v6h-5ZM73 121h5v7h-5ZM82 121h5v7h-5ZM33 134h6v12h-6ZM33 154h6v12h-6ZM34.5 97h3v7h-3ZM121 142h6v12h-6ZM121 160h6v10h-6ZM122 112h4v8h-4ZM54 165h4v6h-4ZM102 165h4v6h-4Z',
      )}
      {stampLabel('লাতভিয়া', 80, 207, 20, 'Wide')}
      {stampLabel('RIGA', 80, 221.5, 12, 'Wide')}
    </>
  );
}

function PixelAngkor() {
  return (
    <>
      <path d="M23 28V18h2v-6h2V7h2V2h4v5h2v5h2v6h2v10ZM5 28v-8h2v-5h2v-5h4v5h2v5h2v8ZM45 28v-8h2v-5h2v-5h4v5h2v5h2v8ZM2 26h58v7H2ZM2 36h58v24H2Z" />
      {initial('ক', 31, 48, 18, true)}
    </>
  );
}

function PixelYurt() {
  return (
    <>
      <path d="M4 24v-6h2v-4h4v-4h4V8h8V6h4V2h12v4h4v2h8v2h4v4h4v4h2v6ZM6 27h52v24H6ZM2 54h60v4H2Z" />
      {initial('ক', 32, 39, 18, true)}
    </>
  );
}

function PixelDragonTree() {
  return (
    <>
      <path d="M2 26V14h2v-4h4V6h6V2h34v4h6v4h4v4h2v12ZM29 58V44h4v14ZM20 58h22v3H20Z" />
      <path d="M8 29h4v4h4v4h4v4h4v4h5v3h-9v-4h-4v-4h-4v-4H8ZM54 29h-4v4h-4v4h-4v4h-4v4h-5v3h9v-4h4v-4h4v-4h4ZM29 29h4v16h-4Z" />
      {initial('ই', 31, 14, 17, true)}
    </>
  );
}

function PixelVolcano() {
  return (
    <>
      <path d="M28 13h14v5h3v5h3v5h3v5h3v5h3v5h4v5h4v5h4v5H1v-5h4v-5h4v-5h4v-5h3v-5h3v-5h3v-5h3v-5h3ZM29 5h4V3h4V1h6v2h4v4h-2v2H29Z" />
      <path fill={paper} d="M32 13h6v3h-6ZM29 19h2v7h-2ZM39 19h2v7h-2ZM34 19h2v9h-2Z" />
      {initial('এ', 35, 42, 18, true)}
    </>
  );
}

function PixelWalls() {
  return (
    <>
      <path d="M2 32V2h8v6h4V2h8v6h4V2h8v6h4V2h8v6h4V2h8v30ZM29 36h3v16h-3ZM31 38h3v2h2v2h2v2h2v2h2v2H31ZM27 42h3v6h-7v-2h2v-2h2ZM16 50h28v2h-2v2h-2v2H20v-2h-2v-2h-2ZM8 60h12v3H8ZM24 60h12v3H24ZM40 60h12v3H40Z" />
      {initial('ক', 30, 20, 18, true)}
    </>
  );
}

function PixelSloth() {
  return (
    <>
      <path d="M2 2h56v5H2ZM8 6h6v26H8ZM46 6h6v26h-6ZM20 11h20v2h2v16h-2v2H20v-2h-2V13h2ZM8 30h44v14h-2v4h-2v4h-4v2H16v-2h-4v-4h-2v-4H8Z" />
      <path fill={paper} d="M21 17h18v10H21Z" />
      <path d="M25 20h3v3h-3ZM32 20h3v3h-3Z" />
      {initial('ক', 30, 42, 18, true)}
    </>
  );
}

function PixelGrapes() {
  return (
    <>
      <path d="M24 2h4v4h12V4h8v2h7v6h-4V9H12V6h12Z" />
      {repeat(3, (j) =>
        repeat(3 - j, (i) => (
          <path
            fillRule="evenodd"
            transform={`translate(${2 + 8 * j + 16 * i} ${12 + 15 * j})`}
            d="M2 0h8v2h2v8h-2v2H2v-2H0V2h2ZM3 3v3h3V3Z"
          />
        )),
      )}
      {initial('জ', 56, 46, 18)}
    </>
  );
}

function PixelCastle() {
  return (
    <>
      <path d="M19 50V16h3v-4h3V8h3V4h6v4h3v4h3v4h3v34ZM2 50V24h2v-5h3v-5h4v5h3v5h2v26ZM46 50V24h2v-5h3v-5h4v5h3v5h2v26ZM2 53h58v5H2Z" />
      <path fill={paper} d="M7 30h4v7H7ZM51 30h4v7h-4Z" />
      {initial('ল', 31, 36, 18, true)}
    </>
  );
}

function PixelLock() {
  return (
    <>
      <path d="M2 26h6v20h58V26h6v26H2ZM14 32h48v3h-3v3h-3v4H17v-7h-3ZM18 16h10v17H18ZM21 10h4v7h-4ZM32 22h10v7H32ZM45 22h10v7H45Z" />
      {initial('প', 54, 10, 16)}
    </>
  );
}

function PixelCock() {
  return (
    <>
      <path d="M20 6h2v2h2v6h2v-4h2V4h2V2h6v2h2v4h-2v2h-2v6h-2v2h-2v2h-2v6h-4v-4h-2v-2h-2v-2h-2v-6h-4v-2h4V8h2ZM22 26h8v6h-8ZM24 32h4v8h-4ZM20 40h12v4H20ZM12 44h28v24H12Z" />
      {initial('ল', 26, 56, 18, true)}
    </>
  );
}

export const regular = {
  KH: [236, 170, Cambodia],
  KG: [220, 168, Kyrgyzstan],
  YE: [200, 212, Yemen],
  SV: [220, 200, ElSalvador],
  HR: [200, 228, Croatia],
  CR: [240, 171, CostaRica],
  GE: [176, 226, Georgia],
  LT: [240, 160, Lithuania],
  PA: [236, 168, Panama],
  LV: [160, 235, Latvia],
} satisfies Record<string, Regular>;

export const small = {
  KH: (
    <>
      <path d="M53 40v-9h2v-7h2v-6h2v-5h2l3-10 3 10h2v5h2v6h2v7h2v9ZM29 40v-8h2v-5h2v-5h2l3-8 3 8h2v5h2v5h2v8ZM81 40v-8h2v-5h2v-5h2l3-8 3 8h2v5h2v5h2v8ZM9 40v-6h2v-4h2v-4h1l2-6 2 6h1v4h2v4h2v6ZM105 40v-6h2v-4h2v-4h1l2-6 2 6h1v4h2v4h2v6ZM6 38h116v9H6Z" />
      <path fill={paper} d="M60 47v-6h8v6Z" />
      <path d="M12 52h104M36 58.5h56" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  KG: (
    <>
      <path d="M48 58L78 6 92 26 102 14 125 58Z" />
      <path fill={paper} d="M78 16L69 32l6-3 4 7 4-8 6 5Z" />
      <path
        d="M5 36Q8 22 26 18v-5h14v5Q58 22 61 36ZM9 40h48v18H9Z"
        fill={paper}
        stroke={paper}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path d="M5 36Q8 22 26 18v-5h14v5Q58 22 61 36ZM9 40h48v18H9Z" />
      <path fill={paper} d="M27 58V46h12v12Z" />
    </>
  ),
  YE: (
    <>
      <path d="M8 30Q10 4 64 3q54 1 56 27Q64 38 8 30ZM57 60q4-6 2-13h10q-2 7 2 13Z" />
      <path
        d="M64 50V30M61 50Q52 38 40 30M67 50q9-12 21-20M59 51Q38 44 20 28M69 51q21-7 39-23"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  SV: (
    <>
      <path d="M10 60L54 16q10 6 20 0l44 44ZM59 12Q54 9 58 5 60 1 66 2 72 2 71 7 75 10 69 12Z" />
      <path
        d="M59 23l-2 6M64 24v6M69 23l2 6M36 51Q62 47 88 37"
        fill="none"
        stroke={paper}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g fill={paper}>
        {at(50, 49, 1, <path d="M0 0Q9-8 0-17Q-9-8 0 0Z" />, -20)}
        {at(70, 44, 1, <path d="M0 0Q9-8 0-17Q-9-8 0 0Z" />, -15)}
        <circle cx="60" cy="52.5" r="3.4" />
        <circle cx="81" cy="44.5" r="3.4" />
      </g>
    </>
  ),
  HR: (
    <>
      <path d="M4 49V30h8V14H9V7h8V2h16v5h8v7h-3v16h6v-5h6v5h6v-5h6v5h6v-5h6v24Z" />
      <path fill={paper} d="M22 17h6v9h-6ZM20 49v-8q5-5 10 0v8Z" />
      <path d="M82 42q21 5 42 0l-6 7H88ZM104 9l18 29h-18ZM102 15v23H86ZM101 7h4v40h-4Z" />
      <path
        d="M6 57.5q5-4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  CR: {
    art: (
      <>
        <path
          d="M6 9Q64 2 122 8M50 40Q44 24 46 7M54 39q8-15 10-33"
          fill="none"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path d="M92 40q-2-16 2-33" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />
        <path d="M52 42q20 12 40 0" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
        <circle cx="34" cy="43" r="14" />
        <ellipse cx="34" cy="44.5" rx="9.5" ry="9" fill={paper} />
        <path d="M29.5 42L23 48M38.5 42L45 48" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="34" cy="48" r="2" />
        {at(116, 8, 0.5, <path d={leaf} />, 150)}
        {at(10, 9, 0.5, <path d={leaf} />, -150)}
      </>
    ),
    bar: true,
  },
  GE: (
    <>
      {repeat(4, (j) => repeat(4 - j, (i) => <circle cx={12 + 5 * j + 10 * i} cy={17 + 9 * j} r="6" />))}
      {repeat(4, (j) =>
        repeat(4 - j, (i) => <circle cx={10 + 5 * j + 10 * i} cy={15 + 9 * j} r="1.6" fill={paper} />),
      )}
      <path d="M27 17V4h16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M42 4q8-6 15 0-7 6-15 0ZM124 16Q114 54 76 52 60 50 54 36 64 44 78 42 102 40 108 8Z" />
      <path d="M101 15l24 11M69 37l-5 16" fill="none" stroke={paper} strokeWidth="3.5" />
    </>
  ),
  LT: (
    <>
      <path d="M14 52V26h-3L20 8l9 18h-3v10h24V20h-3L64 2l17 18h-3v16h20V26h-3l9-18 9 18h-3v26ZM6 50h116v4H6Z" />
      <path fill={paper} d="M61 24h6v8h-6ZM59 50v-8q5-5 10 0v8ZM18 31h4v8h-4ZM102 31h4v8h-4Z" />
      <path d="M14 58.5h28m8 0h40m8 0h16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  PA: (
    <>
      <path d="M6 30h8v21h100V30h8v30H6ZM22 34h74l10-3-8 15H28ZM26 35V14h14v21ZM29 15V6h7v9Z" />
      {repeat(3, (i) => (
        <rect x={46 + 17 * i} y="22" width="14" height="9" />
      ))}
      {repeat(2, (i) => (
        <rect x={46 + 17 * i} y="10" width="14" height="9" />
      ))}
      <path fill={paper} d="M30 19h6v5h-6Z" />
    </>
  ),
  LV: {
    art: (
      <>
        {at(64, 16, 0.56, <path d={cock} />)}
        <circle cx="64" cy="18" r="2.4" />
        <path d="M62.5 18h3l3 21h-9ZM55 38h18v5h-3v17H58V43h-3ZM24 60V40h-2v-3h3q-2-9 7-13 9 4 7 13h3v3h-2v20ZM28 26l4-12 4 12ZM88 60V40h-2l10-28 10 28h-2v20ZM12 54h104v6H12Z" />
        <path fill={paper} d="M62 46h4v7h-4ZM30 43h4v7h-4ZM94 43h4v7h-4Z" />
      </>
    ),
    bar: true,
  },
} satisfies Record<string, Small>;

export const compact = {
  KH: [62, 62, PixelAngkor],
  KG: [64, 60, PixelYurt],
  YE: [62, 63, PixelDragonTree],
  SV: [70, 59, PixelVolcano],
  HR: [60, 64, PixelWalls],
  CR: [60, 56, PixelSloth],
  GE: [68, 56, PixelGrapes],
  LT: [62, 60, PixelCastle],
  PA: [74, 54, PixelLock],
  LV: [52, 70, PixelCock],
} satisfies Record<string, Compact>;
