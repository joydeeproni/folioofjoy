import type { PaletteId, Tint } from './palettes';

// Burnt Toast Creative's colours, off the sheet they give away. They ask to be credited
// wherever it's used. Only what's on the sheet, and the black of their lines.

const T = {
  blush: '#ffd2ea',
  rose: '#ffc2df',
  pink: '#ffa4d4',
  peach: '#ffcc99',
  yellow: '#ffe98a',
  green: '#79e8b3',
  mint: '#b3ffc7',
  ice: '#bbefff',
  sky: '#99e2ff',
  blue: '#80b1ff',
  lilac: '#c5c5ff',
  violet: '#a4a4f4',
  cream: '#fff5eb',
  tan: '#e1a175',
  brown: '#d18c79',
  black: '#000000',
};

const TOAST: Tint = {
  green: T.mint,
  leaf: T.green,
  sand: T.yellow,
  dune: T.peach,
  sky: T.ice,
  town: T.sky,
  rose: T.blush,
  petal: T.rose,
  sea: T.blue,
  deep: T.blue,
  navy: T.violet,
  red: T.pink,
  orange: T.peach,
  yellow: T.yellow,
  cream: T.cream,
  pink: T.pink,
  purple: T.violet,
  wine: T.pink,
  skin: T.brown,
  tan: T.tan,
  dark: T.black,
  hair: T.black,
  screen: T.black,
  eyes: T.mint,
  mouth: T.black,
  tongue: T.pink,
  lilac: T.lilac,
  dusk: T.violet,
  brick: T.pink,
  plum: T.violet,
  amber: T.tan,
};
/** Where a scene needs something else to keep its people off its background. */
const TOAST_OWN: Record<string, Tint> = {
  'Three boys in the grass with a tape player': { navy: T.blue },
  'A couple on the beach and a hungry gull': { purple: T.lilac, pink: T.green },
  'Cycling across the city with a dog in the basket': { pink: T.peach },
  'You are here': { green: T.green, leaf: T.mint },
  Headwind: { sea: T.sky, sky: T.cream },
  Art: { purple: T.lilac, sky: T.blue },
  Coffee: { red: T.rose },
  'Ultimate frisbee': { navy: T.blue },
  'Working out': { navy: T.blue },
  Yoga: { red: T.rose, navy: T.blue, sea: T.violet },
  Ziplining: { navy: T.blue },
};

// Ink: a dark night, with all the colour on the people and their things. Shadows stay
// grey; grass, trees and lit windows get their own colours, only quieter.

const BG = '#242428';
const DIM = '#37373d';
const GRASS = '#2a8a4f';
const TREES = '#22683f';
const I = { cream: '#f4ebda', yellow: '#f6ba36', red: '#e64b2f', blue: '#8db8ea', sea: '#2f7fdb', purple: '#7553db', pink: '#ff9fbd', green: '#3aa564', orange: '#f28a2e', grey: '#50505a' };
const INK: Tint = {
  leaf: GRASS,
  shade: DIM,
  dune: DIM,
  town: DIM,
  petal: DIM,
  deep: DIM,
  brick: DIM,
  plum: DIM,
  dusk: DIM,
  green: I.green,
  sky: I.blue,
  sea: I.sea,
  navy: I.blue,
  red: I.red,
  orange: I.orange,
  yellow: I.yellow,
  cream: I.cream,
  pink: I.pink,
  purple: I.purple,
  skin: '#a9623f',
  tan: '#c98058',
  dark: I.purple,
  hair: I.purple,
  screen: BG,
};
const INK_OWN: Record<string, Tint> = {
  'Three boys in the grass with a tape player': { green: BG },
  'A couple on the beach and a hungry gull': { sand: BG },
  'Cycling across the city with a dog in the basket': { sky: BG, block: '#34407c', glass: '#f6ba36' },
  'Dancing with a glass of wine': { rose: BG, ball: I.pink },
  'You are here': { sand: BG },
  Headwind: { sea: BG, sky: '#3d5a86' },
  Art: { purple: BG },
  Coffee: { bg: BG },
  Design: { sky: BG, dark: I.grey },
  'Making beats': { sand: BG, keys: '#3d3d46', cable: I.orange },
  'Record collecting': { rose: BG, purple: I.pink },
  'Ultimate frisbee': { green: BG, leaf: TREES },
  'Working out': { bg: BG },
  'Extreme sports': { bg: BG, amber: TREES },
  Yoga: { sand: BG, town: '#6a9ad4', brick: '#bd3620' },
  Ziplining: { lilac: BG, dusk: TREES },
};

/** The colours the whole lab can change into. */
export const DRESSES: Record<'ours' | 'ink' | 'toast', { name: string; palette: PaletteId; credit?: string; tint: (scene: string) => Tint | undefined }> = {
  ours: { name: 'Ours', palette: 'lilac', tint: () => undefined },
  ink: { name: 'Ink', palette: 'ink', tint: (scene) => ({ ...INK, ...INK_OWN[scene] }) },
  toast: { name: 'Burnt Toast', palette: 'toast', credit: 'Colours by Burnt Toast Creative', tint: (scene) => ({ ...TOAST, ...TOAST_OWN[scene] }) },
};
export type Dress = keyof typeof DRESSES;
