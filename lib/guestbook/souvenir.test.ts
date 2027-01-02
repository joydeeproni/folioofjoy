import { describe, expect, it } from 'vitest';
import { souvenirCodes, souvenirRatio, type Souvenir } from '@/components/admin/souvenir-prints';
import { hundred } from '@/components/admin/souvenirs/countries';
import { pixels } from '@/components/admin/stamp-scenes';
import { extent } from './fit-stamp';
import { SPREAD, dieOf, diesOf, hasSouvenir, placeSouvenir } from './souvenir';
import { souvenirDies } from './souvenir-dies';
import type { Stamp } from './types';

const stamp = (over: Partial<Stamp>): Stamp => ({
  id: `s${Math.random()}`,
  page: 1,
  x: 0.5,
  y: 0.5,
  rot: 0,
  color: 'green',
  country: 'JP',
  hello: '',
  place: '',
  line: '',
  font: 'pixel',
  style: 'souvenir',
  at: '2026-12-31T00:00:00.000Z',
  ...over,
});

// The paper a placed stamp covers, in spread units.
function box(s: Stamp) {
  const die = dieOf(s)!;
  const { rx, ry } = extent(die.width, die.height, s.rot);
  const x = s.x * SPREAD.width;
  const y = s.y * SPREAD.height;
  return { l: x - rx, r: x + rx, t: y - ry, b: y + ry };
}
const overlap = (a: ReturnType<typeof box>, b: ReturnType<typeof box>) =>
  a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

describe('souvenir die table', () => {
  it('lists exactly the hundred drawn countries', () => {
    expect(Object.keys(souvenirDies).sort()).toEqual([...hundred].sort());
    expect([...new Set(souvenirCodes)].sort()).toEqual([...hundred].sort());
  });
  it('repeats the sizes of the drawings', () => {
    for (const code of hundred) {
      const [rw, rh, cw, ch] = souvenirDies[code];
      expect(rh / rw, code).toBeCloseTo(souvenirRatio(code as Souvenir), 6);
      expect([cw, ch], code).toEqual(pixels[code as keyof typeof pixels].slice(0, 2));
    }
  });
  it('knows which countries have a souvenir', () => {
    expect(hasSouvenir('JP')).toBe(true);
    expect(hasSouvenir('ZZ')).toBe(false);
    expect(hasSouvenir('')).toBe(false);
    expect(hasSouvenir('constructor')).toBe(false);
  });
});

describe('souvenir placement', () => {
  it('presses the regular die on open paper, where it was pressed', () => {
    expect(placeSouvenir('JP', 0.5, 0.5, 4, [])).toEqual({ x: 0.5, y: 0.5, size: 'regular' });
  });
  it('takes a smaller die near the edge and keeps it on the paper', () => {
    for (const [x, y] of [[0, 0], [1, 1], [0.02, 0.5], [0.5, 0.99]]) {
      const placed = stamp({ ...placeSouvenir('JP', x, y, 8, []), rot: 8 });
      expect(placed.size).not.toBe('regular');
      const b = box(placed);
      expect(b.l >= 0 && b.t >= 0 && b.r <= SPREAD.width && b.b <= SPREAD.height).toBe(true);
    }
  });
  it('treats a bad position as the middle of the spread', () => {
    expect(placeSouvenir('JP', NaN, Infinity, 0, [])).toEqual({ x: 0.5, y: 0.5, size: 'regular' });
  });
  it('fills a page without stacking ink', () => {
    const page: Stamp[] = [];
    // A fixed scatter of presses, some of them on the same spot.
    for (let i = 0; i < 24; i++) {
      const country = hundred[(i * 7) % hundred.length];
      const rot = ((i * 5) % 17) - 8;
      const x = ((i * 37) % 100) / 100;
      const y = ((i * 61) % 100) / 100;
      page.push(stamp({ country, rot, ...placeSouvenir(country, i % 5 ? x : 0.5, i % 5 ? y : 0.5, rot, page) }));
    }
    const boxes = page.map(box);
    for (let a = 0; a < boxes.length; a++) {
      const b = boxes[a];
      expect(b.l >= 0 && b.t >= 0 && b.r <= SPREAD.width && b.b <= SPREAD.height, `on paper ${a}`).toBe(true);
      for (let c = a + 1; c < boxes.length; c++) expect(overlap(b, boxes[c]), `${a} over ${c}`).toBe(false);
    }
    expect(new Set(page.map((s) => s.size)).size).toBe(3);
  });
  it('prints over the older square stamps, as they print over each other', () => {
    const old = stamp({ style: 'bengali', country: 'ZZ', x: 0.5, y: 0.5, rot: 10 });
    expect(placeSouvenir('JP', 0.5, 0.5, 0, [old])).toEqual({ x: 0.5, y: 0.5, size: 'regular' });
    // A souvenir record whose artwork is gone holds no paper either.
    const gone = stamp({ country: 'ZZ' });
    expect(placeSouvenir('JP', 0.5, 0.5, 0, [gone])).toEqual({ x: 0.5, y: 0.5, size: 'regular' });
  });
  it('presses the compact die over the ink when no paper is free', () => {
    // A grid of regular stamps closer together than the compact die is wide.
    const page: Stamp[] = [];
    for (let x = 0.05; x < 1; x += 0.1) for (let y = 0.05; y < 1; y += 0.1) page.push(stamp({ x, y }));
    const placed = placeSouvenir('JP', 0.5, 0.5, 0, page);
    expect(placed).toEqual({ x: 0.5, y: 0.5, size: 'compact' });
    const edge = stamp({ ...placeSouvenir('JP', 1, 0, 0, page) });
    const b = box(edge);
    expect(b.r).toBeLessThanOrEqual(SPREAD.width + 1e-6);
    expect(b.t).toBeGreaterThanOrEqual(-1e-6);
  });
  it('gives every country three dies, largest first', () => {
    for (const code of hundred) {
      const [regular, small, compact] = diesOf(code);
      expect(regular.width * regular.height, code).toBeGreaterThan(small.width * small.height);
      expect(small.width * small.height, code).toBeGreaterThan(compact.width * compact.height);
    }
  });
});
