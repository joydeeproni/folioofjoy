export const fonts = { 'Padma Pixel': 'Padma Pixel Proof', 'Padma Box': 'Padma Box' } as const;
export type Face = keyof typeof fonts;
export function proofFont(style?: Proof) {
  return style === 'Padma Pixel' || style === 'Padma Box' ? fonts[style] : undefined;
}
export const stampFaces = {
  Condensed: 'Padma Stamp Condensed',
  Regular: 'Padma Stamp',
  Wide: 'Padma Stamp Wide',
} as const;
export type StampWidth = keyof typeof stampFaces;

export function stampFont(style?: Proof) {
  return style === 'Padma Pixel' ? 'Padma Stamp Pixel' : stampFaces.Regular;
}
export const proofs = ['Padma Pixel', 'Loop', 'Woodcut'] as const;
export type Proof = (typeof proofs)[number] | Face;
export const names = { BD: 'বাংলাদেশ', JP: 'জাপান', IN: 'ভারত' } as const;
export type Sample = keyof typeof names;

// Display order for the drawn signs. Text in the actual font stays in Unicode order.
const runs = { BD: 'বাংলে' + 'দশ', JP: 'জাপান', IN: 'ভারত' };
const letters: Record<string, [number, string, string]> = {
  // Advance, round centreline, woodcut outline. The headline is shared across joins.
  ব: [
    44,
    'M34 4V55Q21 39 5 35Q13 18 34 15',
    'M25 1H39V61Q23 43 2 38L7 28Q19 17 26 15ZM26 21Q14 25 11 31L26 40Z',
  ],
  'া': [20, 'M10 4V55', 'M1 0H17V54L5 61V11Z'],
  'ং': [
    48,
    'M19 5a10 10 0 1 0 .1 0ZM8 35Q28 39 40 54',
    'M20 0L34 13 20 26 6 13ZM20 7L14 13 20 19 26 13ZM9 29Q30 34 45 51L38 60Q26 47 4 41Z',
  ],
  ল: [
    57,
    'M47 4V55M47 30C47 17 29 17 29 33C24 14 5 21 5 33Q5 42 13 42',
    'M39 2H51V55L40 61V30Q33 19 28 37H23Q14 20 7 32Q18 32 17 43L9 47Q-2 42 3 28T25 24Q31 14 40 20Z',
  ],
  'ে': [31, 'M22 4C-3 17 2 56 21 55L24 52', 'M17 3H28Q4 19 16 48L23 40 30 47 22 60Q2 59 2 35Q2 16 17 3Z'],
  দ: [
    45,
    'M8 5V38Q19 23 35 23Q24 40 36 55',
    'M1 0H16L13 29Q25 18 38 20L40 26Q28 31 44 53L32 60Q21 44 32 26Q18 28 10 42L4 39Z',
  ],
  শ: [
    60,
    'M0 4Q20 4 20 18Q20 28 11 21M49 4V55M49 21C40 1 24 1 26 17Q27 26 35 23',
    'M0 0H11Q20 0 23 10Q29-1 43 10V1H56V54L43 61V20Q32 5 29 14Q27 22 39 17L35 29Q26 31 22 21Q14 35 5 21L11 14Q17 23 15 13Q14 7 0 7Z',
  ],
  জ: [
    69,
    'M6 22C6 66 40 60 39 32C24 45 14 23 32 5Q33 22 57 23Q48 38 57 55',
    'M22 4H39Q42 18 62 20L65 25Q49 34 66 53L54 61Q41 44 56 25Q37 26 29 11Q16 34 35 25L42 30C45 70 0 68 0 23L10 15C9 55 36 59 36 34Q7 46 22 4Z',
  ],
  প: [
    59,
    'M49 4V55M49 25Q24-13 6 18Q21 20 19 34L43 17',
    'M0 19Q20-13 41 16V0H54V55L41 61V24L18 39 12 35Q17 25 0 19ZM10 15Q22 17 22 27L34 16Q20 5 10 15Z',
  ],
  ন: [
    50,
    'M41 4V55M41 39C26 12 5 23 7 37Q8 42 13 40',
    'M33 1H45V56L33 61V40Q24 24 11 32L19 37 15 47Q1 47 2 36Q5 15 33 26Z',
  ],
  ভ: [
    62,
    'M5 18C7 64 59 65 54 18C46 35 24 34 24 20Q24 14 31 15',
    'M0 20L11 13C14 52 49 58 51 24Q30 47 20 24Q18 10 34 12L37 21Q27 30 45 21L54 12 59 17C66 72 5 76 0 20Z',
  ],
  র: [
    44,
    'M34 4V55Q21 39 5 35Q13 18 34 15M10 52h1',
    'M25 1H39V61Q23 43 2 38L7 28Q19 17 26 15ZM26 21Q14 25 11 31L26 40ZM11 45L18 52 11 59 4 52Z',
  ],
  ত: [
    61,
    'M6 20C8 58 54 63 54 34C54 13 25 14 24 29Q24 34 30 32',
    'M0 20L10 13Q12 43 35 45C58 46 59 21 38 23Q27 25 39 30L32 38Q21 38 20 29C19 9 59 6 59 33S6 77 0 20Z',
  ],
};

export function BanglaWord({
  code,
  style,
  stamped = false,
}: {
  code: Sample;
  style: Proof;
  stamped?: boolean;
}) {
  const font = proofFont(style);
  if (font) {
    // Shaped advances at 100px, including half-width dependent vowels.
    const width = (style === 'Padma Box' ? { BD: 470, JP: 300, IN: 270 } : { BD: 395, JP: 265, IN: 235 })[
      code
    ];
    return (
      <svg
        viewBox={`-2 -3 ${width + 4} 76`}
        width="100%"
        height="100%"
        preserveAspectRatio={stamped ? 'xMidYMid meet' : 'none'}
      >
        <text
          lang="bn"
          y="70"
          style={{ fontFamily: stamped ? stampFont(style) : font, fontSize: 100, fontWeight: 400 }}
        >
          {names[code]}
        </text>
      </svg>
    );
  }
  const round = style === 'Loop';
  const signs = Array.from(runs[code]);
  const width = signs.reduce((sum, c) => sum + letters[c][0], 0);
  let x = 0;
  return (
    <svg
      viewBox={`-2 -2 ${width + 4} 65`}
      width="100%"
      height="100%"
      preserveAspectRatio={stamped ? 'xMidYMid meet' : 'none'}
    >
      {signs.map((sign, i) => {
        const [advance, curve, outline] = letters[sign];
        const start = x;
        x += advance;
        const head = sign === 'ং' ? 0 : sign === 'প' ? 45 : sign === 'শ' ? 44 : 0;
        return (
          <g key={i} transform={`translate(${start} 0)`}>
            {!stamped && sign !== 'ং' && (
              <rect x={head} y="0" width={advance - head + 0.5} height={round ? 7 : 8} />
            )}
            {round ? (
              <path
                d={curve}
                stroke="currentColor"
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <path d={outline} fillRule="evenodd" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function WordOnStamp({
  code,
  style,
  x,
  y,
  w,
  h,
}: {
  code: Sample;
  style: Proof;
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <svg x={x} y={y} width={w} height={h} fill="white" color="white">
      <BanglaWord code={code} style={style} stamped />
    </svg>
  );
}
