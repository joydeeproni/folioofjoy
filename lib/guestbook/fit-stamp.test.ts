import { describe, expect, it } from 'vitest';
import { extent, fitStamp, type Footprint } from './fit-stamp';

const dies = [extent(200, 160, 0), extent(108, 96, 0), extent(44, 40, 0)];
const ink = { x: 400, y: 320, ...dies[0] };
describe('stamp placement', () => {
  it('chooses the largest free die, including near an edge', () => {
    for (const [x, index] of [
      [700, 0],
      [570, 1],
      [540, 2],
      [75, 1],
      [10, 2],
    ]) {
      expect(fitStamp(x, 320, dies, [ink])?.die).toEqual(dies[index]);
    }
  });
  it('moves a blocked symbol to the nearest opening', () => {
    expect(fitStamp(480, 320, dies, [ink])).toEqual({ x: 528, y: 320, die: dies[2] });
  });
  it('accounts for rotation', () => {
    expect(extent(100, 200, 45)).toEqual({ rx: 107, ry: 107 });
  });
  it('fills a sheet without overlaps or clipping, then signals a page turn', () => {
    const marks: Footprint[] = [];
    for (let i = 0; i < 400; i++) {
      const candidate = fitStamp(500, 320, dies, marks);
      if (!candidate) break;
      const {
        x,
        y,
        die: { rx, ry },
      } = candidate;
      expect(Math.min(x - rx, 1000 - x - rx, y - ry, 640 - y - ry)).toBeGreaterThanOrEqual(6);
      expect(
        marks.every((b) => Math.abs(x - b.x) >= rx + b.rx + 6 || Math.abs(y - b.y) >= ry + b.ry + 6),
      ).toBe(true);
      marks.push({ x, y, rx, ry });
    }
    expect(marks.length).toBeGreaterThan(100);
    expect(fitStamp(1, 1, dies, marks)).toBeNull();
  });
});
