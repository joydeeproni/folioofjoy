// One hand-cut alphabet for both the station inscription and the country.
const alphabet: Record<string, string> = {
  A: 'M0 22L8 0 17 22M4 16H13',
  B: 'M0 0V22H8C20 22 18 11 10 11 18 7 15 0 7 0ZM0 11H9',
  C: 'M16 4C10-4 0 0 0 11S10 26 16 18',
  D: 'M0 0V22C22 23 22-2 0 0Z',
  E: 'M15 0H0V22H15M0 11H12',
  F: 'M15 0H0V22M0 11H12',
  G: 'M16 4C8-5-1 3 0 13S13 26 16 20V12H10',
  H: 'M0 0V22M0 11H16M16 0V22',
  I: 'M8 0V22M2 0h12M2 22h12',
  J: 'M15 0v15Q15 23 7 22 1 22 0 16',
  K: 'M0 0V22M15 0L1 12M6 9L16 22',
  L: 'M1 0V22H15',
  M: 'M0 22V0L8 12 17 0V22',
  N: 'M0 22V0L16 22V0',
  O: 'M8 0C-3 0-3 22 8 22S20 0 8 0Z',
  P: 'M0 22V0H8C19 0 19 13 8 13H1',
  Q: 'M8 0C-3 0-3 22 8 22S20 0 8 0ZM10 15l8 8',
  R: 'M0 22V0H8C19 0 19 12 8 12H1M8 12l9 10',
  S: 'M15 3C10-3-2 0 1 7S19 9 15 18Q10 26 0 20',
  T: 'M0 0h17M8 1V22',
  U: 'M0 0V14Q0 22 8 22T16 14V0',
  V: 'M0 0L8 22 17 0',
  W: 'M0 0L2 22 9 10 16 22 19 0',
  X: 'M0 0L16 22M16 0L0 22',
  Y: 'M0 0L8 12 17 0M8 12V22',
  Z: 'M0 0H16L0 22H16',
};
export function Caption({ label, small = false }: { label: string; small?: boolean }) {
  const letters = Array.from(label.toUpperCase().normalize('NFD').replace(/\p{M}/gu, ''));
  const step = small ? 27 : 30.8;
  const length = (letters.length - 1) * step + 17;
  const sx = small ? Math.min(0.58, 204 / length) : Math.min(1.25, 294 / length);
  return (
    <g
      transform={`translate(160 ${small ? 199 : 246}) scale(${sx} ${small ? 0.61 : 1}) translate(${-length / 2} 0)`}
      fill="none"
      stroke="white"
      strokeWidth={small ? 5 : 5.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {letters.map((letter, i) =>
        letter === ' ' ? null : (
          <path
            key={i}
            d={alphabet[letter]}
            transform={`translate(${i * step} ${i % 2}) rotate(${(i % 3) - 1})`}
          />
        ),
      )}
    </g>
  );
}
