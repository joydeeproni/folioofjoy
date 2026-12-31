import { NOTEBOOK_DEFAULTS } from './design';
import { extent, fitStamp, type Footprint } from './fit-stamp';
import { souvenirDies } from './souvenir-dies';
import type { SouvenirSize, Stamp } from './types';

// The souvenir stamps come in three dies per country. A press takes the
// largest one that fits the free paper under the pointer, so a crowded page
// fills its gaps with the small and compact dies instead of stacking ink.
//
// Placement works on the open spread in fixed units, 1000 wide, whatever the
// size on screen. The server decides where a stamp lands; the page runs the
// same function for the ghost under the cursor.
export const SPREAD = { width: 1000, height: Math.round(1000 / (NOTEBOOK_DEFAULTS.leafAspect * 2)) };

export const hasSouvenir = (country: string) => Object.hasOwn(souvenirDies, country);

export interface Die {
  size: SouvenirSize;
  /** Width and height on the spread, before rotation. */
  width: number;
  height: number;
}

/** The three dies of a country, largest first. */
export function diesOf(country: string): Die[] {
  const [rw, rh, cw, ch] = souvenirDies[country];
  // Every regular die covers about the same area, whatever its proportions.
  const regular = Math.round(Math.sqrt((36000 * rw) / rh));
  const compact = Math.round(58 / Math.sqrt(ch / cw));
  return [
    { size: 'regular', width: regular, height: (regular * rh) / rw },
    { size: 'small', width: 119, height: (119 * 106) / 128 },
    { size: 'compact', width: compact, height: (compact * ch) / cw },
  ];
}

export function dieOf(stamp: Pick<Stamp, 'country' | 'size'>): Die | null {
  if (!hasSouvenir(stamp.country)) return null;
  const dies = diesOf(stamp.country);
  return dies.find((die) => die.size === stamp.size) ?? dies[0];
}

// The paper a souvenir already on the page covers. The older square stamps
// were made to overlap and their pages are thick with ink, so they don't hold
// paper: a souvenir prints over them, as they print over each other.
function footprint(stamp: Stamp): Footprint[] {
  const die = stamp.style === 'souvenir' ? dieOf(stamp) : null;
  if (!die) return [];
  return [
    {
      x: stamp.x * SPREAD.width,
      y: stamp.y * SPREAD.height,
      ...extent(die.width, die.height, stamp.rot),
    },
  ];
}

/**
 * Where a press at (x, y), as fractions of the spread, lands and with which
 * die. When the souvenirs on the page leave no free paper even for the compact
 * die, it goes down where it was pressed, over the ink that is already there.
 */
export function placeSouvenir(
  country: string,
  x: number,
  y: number,
  rot: number,
  onPage: readonly Stamp[],
): { x: number; y: number; size: SouvenirSize } {
  const dies = diesOf(country).map((die) => ({ ...die, ...extent(die.width, die.height, rot) }));
  const px = (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0.5) * SPREAD.width;
  const py = (Number.isFinite(y) ? Math.min(1, Math.max(0, y)) : 0.5) * SPREAD.height;
  const fit = fitStamp(Math.round(px), Math.round(py), dies, onPage.flatMap(footprint), SPREAD);
  if (fit) return { x: fit.x / SPREAD.width, y: fit.y / SPREAD.height, size: fit.die.size };

  const compact = dies[dies.length - 1];
  const inside = (v: number, half: number, length: number) => Math.min(length - half, Math.max(half, v));
  return {
    x: inside(px, compact.rx, SPREAD.width) / SPREAD.width,
    y: inside(py, compact.ry, SPREAD.height) / SPREAD.height,
    size: 'compact',
  };
}
