import {
  arcades,
  at,
  birds,
  bloom,
  cactus,
  cloud,
  crescent,
  cut,
  dome,
  dot,
  gate,
  ground,
  house,
  ink,
  line,
  minaret,
  pair,
  palm,
  peak,
  pine,
  repeat,
  sail,
  spire,
  stars,
  sun,
  tower,
  water,
  windows,
} from './blocks';

export const routes = {
  CN: [
    'Great Wall',
    <>
      {sun(160, 34)}
      {birds(35, 21)}
      {peak(51, 131, 0.82)}
      {peak(172, 131, 0.68)}
      {line('M16 65l73 29 106-14-26 46', 32, true)}
      {line('M16 65l73 29 106-14-26 46', 25)}
      {line('M16 60l73 29 106-14-26 46', 3, true)}
      {tower(89, 101, 0.84)}
      {tower(194, 90, 0.52)}
      {windows(104, 96, 4, 1, 13, 11, 6, 6)}
      {ground}
    </>,
  ],
  MX: [
    'Chichen Itza',
    <>
      {sun(115, 19, 0.57)}
      {birds(25, 27)}
      {repeat(7, (i) => ink(`M${35 + i * 8} ${131 - i * 10}h${160 - i * 16}v-8H${35 + i * 8}Z`))}
      {ink('M90 59V41h50v18ZM85 35h60v6H85Z')}
      {windows(97, 44, 3, 1, 14, 10, 7, 15)}
      {line('M90 130l16-67m34 67-16-67', 5)}
      {cactus(19, 131, 0.65)}
      {cactus(210, 131, 0.79)}
      {ground}
    </>,
  ],
  TR: [
    'Istanbul',
    <>
      {crescent(98, 24)}
      {birds(145, 22, 0.8)}
      {dome(115, 87, 0.95)}
      {ink('M68 100h94v32H68Z')}
      {arcades(75, 132, 5, 17, 26)}
      {pair(
        <>
          {minaret(25, 132, 0.98)}
          {minaret(52, 132, 0.77)}
        </>,
      )}
      {water}
    </>,
  ],
  TH: [
    'Bangkok',
    <>
      {sun(32, 32, 0.77)}
      {birds(171, 16)}
      {repeat(3, (i) =>
        at(
          115,
          69 + i * 16,
          1 + i * 0.16,
          <>
            {ink('M-54-16l12 6 42-32 43 32 12-6-4 16H-51Z')}
            {line('M-36-6L0-33 36-6', 3, true)}
          </>,
        ),
      )}
      {line('M115 35V4', 5)}
      {ink('M53 105h125v27H53Z')}
      {windows(60, 108, 8, 1, 15, 12, 8, 24)}
      {pair(spire(21, 131, 0.51))}
      {water}
    </>,
  ],
  JP: [
    'Mount Fuji',
    <>
      {sun(47, 32, 0.87)}
      {birds(173, 17)}
      {ink('M4 93Q78 69 98 21h31q24 48 97 72Z')}
      {cut('M71 68l31-40h22l29 39-25-20 1 11-16-16-9 19-1-11Z')}
      {repeat(4, (i) =>
        at(
          6 + i * 55,
          98,
          1,
          <>
            {ink('M0 30V0h50v30Z')}
            {windows(4, 5, 4, 1, 11, 10, 8, 11)}
            {line('M4 22h42', 3, true)}
          </>,
        ),
      )}
      {ground}
    </>,
  ],
  SA: [
    'Al Ula',
    <>
      {sun(170, 28, 0.72)}
      {birds(6, 22, 0.86)}
      {ink('M6 130l6-48 21-4 3-30 20-6 7-25 43-6 27 19 3 28 25 8 12 54Z')}
      {cut('M49 130V76h9V62h10V48h39v14h11v14h9v54Z')}
      {ink('M55 86h66v6H55Zm6 11h54v33H61ZM72 55h31v7H72ZM64 69h47v10H64Z')}
      {cut('M78 131v-23l10-6 10 6v23Z')}
      {palm(203, 132, 0.9)}
      {ground}
    </>,
  ],
  VN: [
    'Ha Long Bay',
    <>
      {cloud(61, 26)}
      {birds(125, 29)}
      {ink('M3 131V95l11-12 8-46 21-14 14 29 10 71 9 8ZM160 131l9-65 14-9 10-42 17 10 4 41 13 12v53Z')}
      {line('M32 47l-7 45m22-27 6 43m145-69-9 49m16-13 4 36', 4, true)}
      {at(112, 131, 1.3, sail(0, 0))}
      {line('M82 89h22m-29 12h26m17-12h14m-13 12h20', 2.6, true)}
      {water}
    </>,
  ],
  KR: [
    'Seoul',
    <>
      {sun(176, 23, 0.66)}
      {pine(19, 130, 0.94)}
      {pine(210, 130, 0.88)}
      {repeat(2, (i) =>
        at(
          115,
          62 + i * 37,
          1 + i * 0.32,
          <>
            {ink('M-66-25Q-57-11-14-30l14-10 14 10q41 16 66 5L55 0H-54Z')}
            {line('M-48-9H48M-17-24l-13 10m47-10 13 10', 3, true)}
            {windows(-6, -27, 1, 1, 10, 10, 12, 10)}
          </>,
        ),
      )}
      {ink('M48 104h134v27H48Z')}
      {arcades(55, 131, 5, 25, 24)}
      {ground}
    </>,
  ],
  ZA: [
    'Cape Town',
    <>
      {sun(36, 28, 0.76)}
      {cloud(128, 32)}
      {ink('M2 118l32-39 14 9 17-34h97l17 37 18-21 31 48Z')}
      {line('M70 64h75m-91 35 17-26m-3 32 16-32m38 0h24l12 23m40-10 14 20', 4, true)}
      {cut('M4 118h219v6H4Z')}
      {ink('M4 124h222v7H4Z')}
      {windows(20, 107, 6, 1, 8, 10, 5, 8)}
      {windows(142, 104, 5, 1, 12, 12, 6, 9)}
      {line('M12 80L68 55', 2.5)}
      {ink('M26 73h11V85H26Z')}
      {water}
    </>,
  ],
  MA: [
    'Marrakesh',
    <>
      {crescent(44, 34)}
      {palm(188, 129, 1.3)}
      {palm(26, 131, 0.76)}
      {ink('M86 130V52h52v78ZM94 46V30h36v16Z')}
      {line('M112 29V6', 4)}
      {dot(112, 19, 6)}
      {windows(93, 61, 3, 2, 13, 12, 10, 9)}
      {arcades(103, 131, 1, 23, 36)}
      {line('M81 49h62M49 130V96h31m65 0h20v34', 6)}
      {ground}
    </>,
  ],
  EG: [
    'Giza',
    <>
      {sun(39, 31, 0.82)}
      {birds(157, 27)}
      {ink('M16 131L103 12l71 119ZM141 74l24-27 62 84h-44Z')}
      {cut('M100 28L81 121H35ZM166 58l-9 26-9-10Z')}
      {line('M45 115h44M60 100h29M72 85h19M84 70h10', 4)}
      {palm(21, 129, 0.64)}
      {ground}
    </>,
  ],
  BH: [
    'Manama',
    <>
      {sun(32, 30, 0.7)}
      {sail(190, 131, 0.99)}
      {ink('M45 130L96 9v121ZM114 130V9l47 121Z')}
      {repeat(3, (i) =>
        at(
          105,
          54 + i * 27,
          0.86,
          <>
            {dot(0, 0, 6)}
            {repeat(3, (j) => at(0, 0, 1, ink('M-2 0L0-16 3 0Z'), 120 * j))}
          </>,
        ),
      )}
      {line('M89 47L59 121M121 48l26 73', 4, true)}
      {water}
    </>,
  ],
  TN: [
    'Sidi Bou Said',
    <>
      {sun(47, 31, 0.76)}
      {birds(158, 16)}
      {palm(202, 132, 0.91)}
      {ink('M50 132V61h126v71ZM80 55q36-73 71 0Z')}
      {windows(59, 73, 3, 1, 46, 12, 14, 21)}
      {cut('M91 132V91a22 22 0 0 1 44 0v41Z')}
      {ink('M96 132V92a17 17 0 0 1 34 0v40Z')}
      {line('M113 76v55', 3, true)}
      {dot(105, 105, 4, true)}
      {dot(121, 105, 4, true)}
      {ground}
    </>,
  ],
  IR: [
    'Isfahan',
    <>
      {cloud(10, 31, 0.85)}
      {birds(181, 18)}
      {dome(115, 54, 0.74)}
      {gate(115, 132, 0.93)}
      {pair(
        <>
          {minaret(67, 131, 0.87)}
          {ink('M8 86h50v46H8Z')}
          {arcades(12, 132, 3, 16, 36)}
          {bloom(31, 63, 0.76)}
        </>,
      )}
      {ground}
    </>,
  ],
  KW: [
    'Kuwait City',
    <>
      {stars(38, 36)}
      {stars(184, 28)}
      {ink('M61 132L77 4l11 128ZM117 132l10-109 13 109ZM165 132l7-80 5 80Z')}
      {dot(76, 75, 27)}
      {dot(77, 32, 14)}
      {dot(127, 69, 18)}
      {line('M54 76h43M65 32h24m24 37h28', 4, true)}
      {windows(62, 83, 4, 1, 8, 10, 4, 6)}
      {water}
    </>,
  ],
  KG: [
    'Song Kul',
    <>
      {sun(114, 32, 0.81)}
      {peak(54, 115, 0.65)}
      {peak(171, 115, 0.73)}
      {cut('M35 131V91l68-43h23l68 43v40Z')}
      {ink('M50 130V94l48-33h33l48 33v36Z')}
      {line('M50 96h129M71 85l34-19m52 19-32-19M115 66v25', 4, true)}
      {cut('M99 130v-27h32v27Z')}
      {pair(windows(57, 106, 4, 2, 10, 9, 5, 5))}
      {ground}
    </>,
  ],
  DO: [
    'Punta Cana',
    <>
      {sun(117, 40, 0.93)}
      {birds(151, 46)}
      {at(39, 132, 1.23, palm(0, 0), 9)}
      {at(197, 129, 1.14, palm(0, 0), -10)}
      {sail(118, 126, 0.81)}
      {water}
      {line('M14 120l43-8 21 9m72 5 22-10 48 6', 5)}
    </>,
  ],
  BS: [
    'Nassau',
    <>
      {cloud(34, 22, 0.95)}
      {birds(179, 19)}
      {ink('M82 130l13-87h37l13 87ZM86 40l27-26 28 26Z')}
      {cut('M91 89l47-23v16L88 106ZM91 116l49-23v15l-50 22Z')}
      {windows(100, 47, 3, 1, 10, 12, 6, 12)}
      {line('M82 64h64M113 22V6M45 59l31-6m-31-9 31 4m77 0 33-4m-33 9 33 6', 4)}
      {sail(188, 131, 0.84)}
      {water}
    </>,
  ],
  UZ: [
    'Samarkand',
    <>
      {sun(36, 32, 0.64)}
      {birds(171, 21)}
      {pair(
        <>
          {minaret(22, 131, 0.61)}
          {dome(57, 91, 0.49)}
          {ink('M38 101h38v30H38Z')}
          {arcades(42, 132, 2, 17, 24)}
        </>,
      )}
      {gate(115, 131, 1.24)}
      {line('M83 29h64', 5)}
      {repeat(5, (i) => at(90 + i * 12, 18, 1, ink('M0-6l5 6-5 5-5-5Z')))}
      {ground}
    </>,
  ],
  KH: [
    'Angkor Wat',
    <>
      {sun(39, 29, 0.69)}
      {birds(164, 19)}
      {repeat(5, (i) =>
        at(
          31 + i * 42,
          106,
          [0.52, 0.74, 1, 0.74, 0.52][i],
          <>
            {ink('M-22 0l6-57L0-98l16 41 6 57Z')}
            {repeat(5, (j) => line(`M${-12 - 2 * j} ${-61 + 11 * j}h${24 + 4 * j}`, 4))}
            {line('M0-56v47', 5, true)}
          </>,
        ),
      )}
      {ink('M5 110h220v21H5Z')}
      {arcades(10, 132, 13, 16, 18)}
      {water}
    </>,
  ],
} as const;
