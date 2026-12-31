import type { CSSProperties } from 'react';

// No two presses of a rubber stamp come out alike. Each mark gets its own ink
// load, a side where the pressure fell off, one dry patch and its own stretch
// of paper grain.
//
// It is all seeded from where the mark sits on the page, so a stamp looks the
// same on every visit, and the optimistic mark matches the stored one that
// replaces it.

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Impression {
  /** Ink load, as a share of a full press. */
  ink: number;
  style: CSSProperties;
}

export function impressionAt(x: number, y: number): Impression {
  const next = random(Math.round(x * 1000) * 7919 + Math.round(y * 1000) * 104729 + 17);
  const between = (lo: number, hi: number) => lo + next() * (hi - lo);

  const ink = between(0.8, 1);
  const lean = Math.round(between(0, 360));
  const firm = Math.round(between(34, 60));
  const weak = between(0.5, 0.88).toFixed(2);
  const patchX = Math.round(between(15, 85));
  const patchY = Math.round(between(15, 85));
  const patchInk = between(0.4, 0.75).toFixed(2);
  const patchSize = Math.round(between(14, 30));
  const grainX = Math.round(between(0, 180));
  const grainY = Math.round(between(0, 180));

  return {
    ink,
    style: {
      maskImage: [
        `linear-gradient(${lean}deg, #000 ${firm}%, rgb(0 0 0 / ${weak}))`,
        `radial-gradient(circle at ${patchX}% ${patchY}%, rgb(0 0 0 / ${patchInk}), #000 ${patchSize}%)`,
        'url(/guestbook/paper.svg)',
      ].join(', '),
      maskComposite: 'intersect',
      maskRepeat: 'no-repeat, no-repeat, repeat',
      maskSize: '100% 100%, 100% 100%, auto',
      maskPosition: `0 0, 0 0, ${grainX}px ${grainY}px`,
    },
  };
}
