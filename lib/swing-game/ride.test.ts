import { describe, expect, it } from 'vitest';
import { advance, newRide, tap, widthOf, ready } from './ride';

/** Ten seconds of tapping this many times a second. */
function play(perSecond: number) {
  const r = newRide();
  const wide: number[] = [];
  let next = 0;
  for (let t = 0; t < 10; t += 1 / 60) {
    if (perSecond && t >= next) { tap(r); next += 1 / perSecond; }
    advance(r, 1 / 60);
    wide.push(widthOf(r));
  }
  const late = wide.slice(-120);
  return { ...r, wide: late.reduce((a, b) => a + b, 0) / late.length * 180 / Math.PI };
}

describe('the ride', () => {
  it('keeps swinging gently when left alone', () => {
    const { wide, loops } = play(0);
    expect(wide).toBeGreaterThan(8);
    expect(wide).toBeLessThan(20);
    expect(loops).toBe(0);
  });
  it('goes wider and faster the faster you tap', () => {
    const [slow, steady, quick] = [3, 5, 7].map(play);
    expect(steady.wide).toBeGreaterThan(slow.wide + 15);
    expect(quick.wide).toBeGreaterThan(steady.wide + 15);
    expect(quick.heat).toBeGreaterThan(slow.heat);
  });
  it('goes over the top for quick tapping and not for slow', () => {
    expect(play(4).loops).toBe(0);
    expect(play(9).loops).toBeGreaterThan(2);
    expect(play(12).loops).toBeGreaterThan(play(9).loops);
  });
  it('calms down again afterwards', () => {
    const r = newRide();
    for (let t = 0; t < 5; t += 0.1) { tap(r); advance(r, 0.1); }
    for (let t = 0; t < 8; t += 0.1) advance(r, 0.1);
    expect(widthOf(r)).toBeLessThan(0.5);
  });
});

describe('letting go', () => {
  // However hard they were going, they're off within a couple of seconds, on their way up and out.
  it.each([0, 3, 8, 12])('comes soon after %i taps a second', (rate) => {
    const r = newRide();
    for (let i = 0; i < 600; i++) {
      if (rate && i % Math.round(60 / rate) === 0) tap(r);
      advance(r, 1 / 60);
    }
    let frames = 0;
    while (!ready(r, 1 / 60) && frames < 600) {
      advance(r, 1 / 60);
      frames++;
    }
    expect(frames).toBeLessThan(150);
    expect(r.a * r.v).toBeGreaterThan(0);
  });
});
