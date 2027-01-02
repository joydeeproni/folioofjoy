import type { Look } from './figure';

/** One background, and one step deeper for whatever isn't the story: shadows, trees, a town. */
export type Sky = { sky: string; deep: string; orb: string };
export type Palette = { name: string; day: Sky; night: Sky; frame: string; /** The pair of its legs further away, if not a step towards the ground's colour. */ back?: string; /** The rope and the seat, if they're not the frame's colour. */ rope?: string; /** Trees and grass, and what they stand on. */ leaf?: string; trunk?: string; /** The stripes of the swish, from the inside out. */ swish?: readonly [string, string, string]; joy: Look; friend: Look };

/** Flat, and few: a background, a dark, a light, and what the two of them wear. */
type Set = {
  bg: string;
  deep: string;
  orb: string;
  dark: string;
  light: string;
  joy: [top: string, legs: string, shoes: string];
  friend: [top: string, legs: string, shoes: string];
  skin: string;
  night: [sky: string, ground: string, orb: string];
  hair?: string;
  frame?: string;
  rope?: string;
};
const mix = (a: string, b: string, k: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const make = (name: string, s: Set): Palette => {
  const hair = s.hair ?? s.dark;
  return {
    name,
    day: { sky: s.bg, deep: s.deep, orb: s.orb },
    night: { sky: s.night[0], deep: mix(s.night[0], s.night[1], 0.6), orb: s.night[2] },
    frame: s.frame ?? s.dark,
    rope: s.rope,
    joy: { head: 'joy', skin: s.skin, hair, screen: s.dark, hands: s.skin, top: s.joy[0], legs: s.joy[1], shoes: s.joy[2] },
    friend: { head: 'crt', skin: s.light, hair, screen: s.dark, hands: s.skin, top: s.friend[0], legs: s.friend[1], shoes: s.friend[2] },
  };
};

/** The colour of a fold in something: the same, a step darker. */
export const folded = (fill: string) => `oklch(from ${fill} calc(l * 0.84) calc(c * 1.08 + 0.012) h)`;

export const PALETTES = {
  blush: make('Blush', { bg: '#f8d8ce', deep: '#f0b3a6', orb: '#e0573c', dark: '#2b1a30', light: '#fff5e8', skin: '#91492d', joy: ['#f5b335', '#234f8e', '#fff5e8'], friend: ['#1f7654', '#f287a3', '#2b1a30'], night: ['#8a3b57', '#5f2440', '#fff5e8'] }),
  noon: make('Noon', { bg: '#a8d4ee', deep: '#7fb9de', orb: '#ffc93c', dark: '#1a2547', light: '#fff6e3', skin: '#8f4b2e', joy: ['#ffc93c', '#25418c', '#fff6e3'], friend: ['#e84a31', '#fff6e3', '#1a2547'], night: ['#4a72b8', '#1c5a48', '#fff6e3'] }),
  tomato: make('Tomato', { bg: '#e8472f', deep: '#c9301d', orb: '#ffeed9', dark: '#2a1230', light: '#ffeed9', skin: '#7c3a22', joy: ['#ffeed9', '#22356f', '#f7b733'], friend: ['#f7b733', '#f9b9c0', '#2a1230'], night: ['#9c2436', '#6f1428', '#f7b733'] }),
  marigold: make('Marigold', { bg: '#f7b52e', deep: '#ea9a1c', orb: '#fff3dd', dark: '#35172a', light: '#fff3dd', skin: '#85411f', joy: ['#fff3dd', '#25509a', '#d93d2b'], friend: ['#d93d2b', '#f8aebc', '#35172a'], night: ['#d9702a', '#a33a22', '#fff3dd'] }),
  forest: make('Forest', { bg: '#1e5c43', deep: '#164733', orb: '#f4ba3e', dark: '#0c2319', light: '#f8efdb', skin: '#a35c3a', joy: ['#f4ba3e', '#f5bfc4', '#f8efdb'], friend: ['#ea5a3c', '#f8efdb', '#f4ba3e'], night: ['#16404f', '#0e2c38', '#f8efdb'] }),
  cobalt: make('Cobalt', { bg: '#2c5bd0', deep: '#2149b0', orb: '#f9ecd6', dark: '#111f4d', light: '#f9ecd6', skin: '#9a5435', joy: ['#fac53d', '#f9ecd6', '#f2664b'], friend: ['#f2664b', '#f7b6c6', '#111f4d'], night: ['#1f2f78', '#16225a', '#fac53d'] }),
  cream: make('Cream', { bg: '#f6ecd9', deep: '#e6d3b1', orb: '#e5502f', dark: '#221d2b', light: '#ffffff', skin: '#8f4b2e', joy: ['#e5502f', '#234585', '#221d2b'], friend: ['#f2b02e', '#2c7f5c', '#221d2b'], night: ['#234585', '#1a3569', '#f6ecd9'], frame: '#221d2b' }),
  lilac: make('Lilac', { bg: '#cdbdf2', deep: '#ae98ea', orb: '#f7bd40', dark: '#261c4a', light: '#fff2df', skin: '#8d4a35', joy: ['#f7bd40', '#34298a', '#fff2df'], friend: ['#e5542f', '#fff2df', '#261c4a'], night: ['#6a51bd', '#40308c', '#fff2df'] }),
  mint: make('Mint', { bg: '#bce4cf', deep: '#8fcfb0', orb: '#f36f50', dark: '#17304a', light: '#fff6e5', skin: '#91502f', joy: ['#f36f50', '#264a75', '#fff6e5'], friend: ['#f7c447', '#f59fb2', '#17304a'], night: ['#2f7a72', '#205850', '#fff6e5'] }),
  rose: make('Rose', { bg: '#f59db2', deep: '#e9748f', orb: '#fff1de', dark: '#3c1230', light: '#fff1de', skin: '#8a4127', joy: ['#fff1de', '#1d6148', '#3c1230'], friend: ['#1d6148', '#f6b93a', '#3c1230'], night: ['#b53b63', '#862748', '#f6b93a'] }),
  duo: make('Two inks', { bg: '#f3e6d0', deep: '#e0cba8', orb: '#d93c2a', dark: '#1c2a55', light: '#ffffff', skin: '#b5694a', joy: ['#d93c2a', '#1c2a55', '#d93c2a'], friend: ['#1c2a55', '#d93c2a', '#1c2a55'], night: ['#d93c2a', '#1c2a55', '#f3e6d0'] }),
  ink: make('Ink', { bg: '#242428', deep: '#37373d', orb: '#f6ba36', dark: '#242428', light: '#f4ebda', skin: '#a9623f', joy: ['#f6ba36', '#8db8ea', '#f4ebda'], friend: ['#e64b2f', '#f4ebda', '#8db8ea'], night: ['#2c3f6e', '#22325a', '#f4ebda'], hair: '#6c4bd1', frame: '#3aa564', rope: '#f6ba36' }),
  toast: make('Burnt Toast', { bg: '#c5c5ff', deep: '#a4a4f4', orb: '#ffe98a', dark: '#000000', light: '#fff5eb', skin: '#d18c79', joy: ['#ffe98a', '#80b1ff', '#fff5eb'], friend: ['#ffa4d4', '#fff5eb', '#000000'], night: ['#a4a4f4', '#80b1ff', '#ffd2ea'] }),
} satisfies Record<string, Palette>;
export type PaletteId = keyof typeof PALETTES;

/** What the scenes are coloured from: one family, and each scene takes a background and four or five more. */
const OURS = {
  green: '#3aa564',
  leaf: '#2a8a4f',
  sand: '#ffcf56',
  dune: '#f3b536',
  sky: '#7cc0f4',
  town: '#5ba7e6',
  rose: '#ff94b2',
  petal: '#f5739a',
  sea: '#2f7fdb',
  deep: '#2467b8',
  navy: '#24338a',
  red: '#e9452f',
  orange: '#f28a2e',
  yellow: '#ffcb3d',
  cream: '#fff4e2',
  pink: '#ff9fbd',
  purple: '#6a42c6',
  wine: '#a8123c',
  skin: '#8d4a2f',
  tan: '#b76a45',
  dark: '#241b3a',
  hair: '#241b3a',
  screen: '#241b3a',
  eyes: '#4fdc86',
  mouth: '#7a1533',
  tongue: '#ff8fb0',
  lilac: '#cdbdf2',
  dusk: '#ae98ea',
  brick: '#cc3120',
  plum: '#5733ab',
  amber: '#dc7420',
};
/** The same as something else, unless a set of colours says otherwise. */
const ALSO = { shade: 'leaf', block: 'town', glass: 'sky', ball: 'petal', lcd: 'sky', keys: 'dark', cable: 'dark' } as const;
type Name = keyof typeof OURS | keyof typeof ALSO;
/** What the scenes are drawn in. Each one can be swapped from outside, so a scene can be dressed in someone else's colours. */
export const C = Object.fromEntries([
  ...Object.entries(OURS).map(([k, v]) => [k, `var(--sl-${k}, ${v})`]),
  ...Object.entries(ALSO).map(([k, v]) => [k, `var(--sl-${k}, var(--sl-${v}, ${OURS[v]}))`]),
]) as Record<Name, string>;
export type Tint = Partial<Record<Name | 'bg', string>>;
/** As a style for the drawing it's for. */
export const worn = (tint?: Tint) => tint && (Object.fromEntries(Object.entries(tint).map(([k, v]) => [`--sl-${k}`, v])) as React.CSSProperties);

