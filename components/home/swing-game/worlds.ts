import { PALETTES, type Palette } from '@/components/admin/shape-lab/palettes';

// Ways to colour the whole of the swing: the picture, what's written over it, and the score
// page after it. The one in the quote wears the same, as the game grows out of it. Try one
// with ?ui=noon and so on.

export interface Look {
  /** The count and the time, and what's quieter than them. */
  text: string;
  soft: string;
  /** What the hill stands on, before it gets there. */
  track: string;
  hill: string;
  peak: string;
  /** Where it's got to. */
  head: string;
  end: { bg: string; score: string; text: string; faint: string; you: string };
}
export interface World {
  name: string;
  palette: Palette;
  look: Look;
}

type Base = keyof typeof PALETTES;
type Dress = { top?: string; legs?: string };
const world = (name: string, base: Base, { sky, ground, sun, joy, friend, ...rest }: Pick<Palette, 'frame' | 'back' | 'rope' | 'leaf' | 'trunk' | 'swish'> & { sky?: string; ground: string; sun?: string; joy?: Dress; friend?: Dress }, look: Look): World => {
  const from: Palette = PALETTES[base];
  return { name, look, palette: { ...from, ...rest, day: { sky: sky ?? from.day.sky, deep: ground, orb: sun ?? from.day.orb }, joy: { ...from.joy, ...joy }, friend: { ...from.friend, ...friend } } };
};
const faint = (rgb: string) => `rgb(${rgb} / .6)`;

export const WORLDS = {
  lilac: world('Lilac', 'lilac',
    { ground: '#ae98ea', frame: '#6a51bd', rope: '#261c4a', leaf: '#3aa564', trunk: '#8d4a35', swish: ['#ff94b2', '#f1eafc', '#5ba7e6'] },
    { text: '#261c4a', soft: '#5741a8', track: '#ae98ea', hill: '#ff94b2', peak: '#fff2df', head: '#e5542f', end: { bg: '#261c4a', score: '#ff94b2', text: '#fff2df', faint: faint('255 242 223'), you: '#ff94b2' } }),
  noon: world('Noon', 'noon',
    { ground: '#62b877', frame: '#f28a2e', rope: '#1a2547', leaf: '#2c8a50', trunk: '#8f4b2e', back: '#cf6f1c', swish: ['#ff9fbd', '#ffc93c', '#4a86d8'] },
    { text: '#1a2547', soft: '#2b5a93', track: '#7fb9de', hill: '#2c8a50', peak: '#ffc93c', head: '#e84a31', end: { bg: '#25418c', score: '#ffc93c', text: '#fff6e3', faint: faint('255 246 227'), you: '#ffc93c' } }),
  blush: world('Blush', 'blush',
    { ground: '#efab9d', frame: '#c8402a', rope: '#2b1a30', leaf: '#1f7654', trunk: '#91492d', swish: ['#f5b335', '#e0573c', '#5b8fd0'], friend: { top: '#234f8e', legs: '#fff5e8' }, joy: { legs: '#7a2e4f' } },
    { text: '#2b1a30', soft: '#8a3b57', track: '#efab9d', hill: '#e0573c', peak: '#fff5e8', head: '#234f8e', end: { bg: '#8a2f46', score: '#f8d8ce', text: '#fff5e8', faint: faint('255 245 232'), you: '#f5b335' } }),
  marigold: world('Marigold', 'marigold',
    { ground: '#e8951a', frame: '#25509a', rope: '#35172a', leaf: '#1f7a50', trunk: '#85411f', back: '#1b3a73', swish: ['#fff3dd', '#6fa3dc', '#25509a'], joy: { legs: '#1c6b52' } },
    { text: '#35172a', soft: '#7d3a12', track: '#e8951a', hill: '#d93d2b', peak: '#fff3dd', head: '#35172a', end: { bg: '#a82c22', score: '#f7b52e', text: '#fff3dd', faint: faint('255 243 221'), you: '#f7b52e' } }),
  mint: world('Mint', 'mint',
    { ground: '#86c9a8', frame: '#6a51bd', rope: '#17304a', back: '#9583dc', leaf: '#23805a', trunk: '#91502f', swish: ['#f36f50', '#fff6e5', '#5ba7e6'] },
    { text: '#17304a', soft: '#1f6650', track: '#86c9a8', hill: '#f36f50', peak: '#f7c447', head: '#17304a', end: { bg: '#1c5a50', score: '#f7c447', text: '#fff6e5', faint: faint('255 246 229'), you: '#f7c447' } }),
  rose: world('Rose', 'rose',
    { ground: '#e9748f', frame: '#a82753', rope: '#3c1230', leaf: '#1d6b4b', trunk: '#7d3a22', swish: ['#fff1de', '#d95a86', '#a82753'], joy: { legs: '#264a94' }, friend: { top: '#264a94' } },
    { text: '#3c1230', soft: '#8a1f45', track: '#e9748f', hill: '#a82753', peak: '#f6b93a', head: '#fff1de', end: { bg: '#6b1838', score: '#f59db2', text: '#fff1de', faint: faint('255 241 222'), you: '#f6b93a' } }),
  cobalt: world('Cobalt', 'cobalt',
    { ground: '#1f46a8', frame: '#8fb8f5', rope: '#111f4d', leaf: '#35a86a', trunk: '#9a5435', swish: ['#fac53d', '#f9ecd6', '#8fb8f5'] },
    { text: '#f9ecd6', soft: '#bcd3fb', track: '#1f46a8', hill: '#fac53d', peak: '#f9ecd6', head: '#f2664b', end: { bg: '#16285f', score: '#fac53d', text: '#f9ecd6', faint: faint('249 236 214'), you: '#fac53d' } }),
  ink: world('Ink', 'ink',
    { ground: '#37373d', sun: '#f4ebda', frame: '#6c4bd1', rope: '#f6ba36', leaf: '#3aa564', trunk: '#8a4f33', swish: ['#3aa564', '#f4ebda', '#8db8ea'], friend: { legs: '#ff9fbd' } },
    { text: '#f4ebda', soft: '#b3b3bb', track: '#45454d', hill: '#3aa564', peak: '#f6ba36', head: '#e64b2f', end: { bg: '#000000', score: '#f6ba36', text: '#f4ebda', faint: faint('244 235 218'), you: '#f6ba36' } }),
} satisfies Record<string, World>;
export type WorldId = keyof typeof WORLDS;
/** The one asked for, or ink. Only in the browser. */
export const worldNow = (): World => {
  const id = new URLSearchParams(window.location.search).get('ui');
  return id && id in WORLDS ? WORLDS[id as WorldId] : WORLDS.ink;
};
