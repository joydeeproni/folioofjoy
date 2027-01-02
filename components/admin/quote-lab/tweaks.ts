import { FIGMA_TUBE_STOPS } from '@/components/loader-lab/neon-tube';

// What the second service's desk sets, and the quote it sits in follows: which colours
// the gradient runs through, how many of them fit across it, whether all of it is lit,
// and how heavy the letters are. Lasts until the page is loaded again.

export type Dial = 'hue' | 'spread' | 'weight';
export type Tweaks = Record<Dial, number> & { /** The whole quote is lit, not only the words that open. */ all: boolean };
export const AS_IS: Tweaks = { hue: 0.5, spread: 0.5, weight: 0.6, all: false };

let set = AS_IS;
/** Somebody has been at it, so it's theirs and it stays. */
let own = false;
export const tweaks = {
  get: () => set,
  owned: () => own,
  /** Just showing what it does. */
  show: (to: Partial<Tweaks>) => {
    if (!own) set = { ...AS_IS, ...to };
  },
  put: (to: Partial<Tweaks>) => {
    set = { ...(own ? set : AS_IS), ...to };
    own = true;
  },
};

export const weightAt = (v: number) => 300 + v * 500;
/** How many times over the gradient goes across the quote. */
export const timesAt = (v: number) => 2 ** ((v - AS_IS.spread) * 4.4);
/** How far round the colours have been turned, in degrees. */
export const turnAt = (v: number) => (v - AS_IS.hue) * 360;
const turned = (colour: string, turn: number) => (Math.abs(turn) < 0.5 ? colour : `oklch(from ${colour} l c calc(h + ${turn.toFixed(1)}))`);
/** The loader's tube, there and back again, so it can go on for as long as it has to: [0 to 1, colour]. */
export const tube = (hue = AS_IS.hue): [number, string][] => {
  const there = FIGMA_TUBE_STOPS.map(([at, c]): [number, string] => [at / 2, turned(c, turnAt(hue))]);
  return [...there, ...there.map(([at, c]): [number, string] => [1 - at, c]).reverse()];
};
/** One colour of it, for the handle that turns them. */
export const inkAt = (hue: number) => turned('#ffc400', turnAt(hue));
