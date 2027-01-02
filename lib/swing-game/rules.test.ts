import { describe, expect, it } from 'vitest';
import {
  MAX_SCORE, RUN_MS, TICKET_MIN_AGE_MS, acceptsRunTap, countsAsKeyTap, countsAsPointerTap, isAssistiveClick, isValidScore,
  ticketSubmitDelay,
} from './rules';

describe('isValidScore', () => {
  it('accepts integers 0..MAX_SCORE', () => {
    expect(isValidScore(0)).toBe(true);
    expect(isValidScore(MAX_SCORE)).toBe(true);
  });
  it('rejects everything else', () => {
    for (const v of [-1, MAX_SCORE + 1, 1.5, NaN, Infinity, '12', null, undefined]) expect(isValidScore(v)).toBe(false);
  });
});

describe('acceptsRunTap', () => {
  it('accepts taps inside the window and rejects at/after the end', () => {
    expect(acceptsRunTap(1000, 1000)).toBe(true);
    expect(acceptsRunTap(1000, 1000 + RUN_MS - 1)).toBe(true);
    expect(acceptsRunTap(1000, 1000 + RUN_MS)).toBe(false);
  });
});

describe('tap filters', () => {
  it('counts touch, pen and left mouse; ignores right and middle mouse buttons', () => {
    expect(countsAsPointerTap({ pointerType: 'touch', button: 0 })).toBe(true);
    expect(countsAsPointerTap({ pointerType: 'mouse', button: 0 })).toBe(true);
    expect(countsAsPointerTap({ pointerType: 'mouse', button: 2 })).toBe(false);
    expect(countsAsPointerTap({ pointerType: 'mouse', button: 1 })).toBe(false);
    expect(countsAsPointerTap({ pointerType: 'pen', button: 0 })).toBe(true);
  });
  it('counts Space/Enter presses but not auto-repeat', () => {
    expect(countsAsKeyTap({ key: ' ', repeat: false })).toBe(true);
    expect(countsAsKeyTap({ key: 'Enter', repeat: false })).toBe(true);
    expect(countsAsKeyTap({ key: ' ', repeat: true })).toBe(false);
    expect(countsAsKeyTap({ key: 'a', repeat: false })).toBe(false);
  });
});

describe('ticketSubmitDelay', () => {
  it('waits until the ticket is at least the minimum age, measured from when it arrived', () => {
    expect(ticketSubmitDelay(1000, 1000 + TICKET_MIN_AGE_MS)).toBe(0);
    expect(ticketSubmitDelay(1000, 1000 + TICKET_MIN_AGE_MS + 500)).toBe(0);
    // ticket came back 2s into the run: at the 10s mark it is only 8s old
    expect(ticketSubmitDelay(2000, 10_000)).toBe(TICKET_MIN_AGE_MS - 8000);
  });
});

describe('isAssistiveClick', () => {
  it('treats a click with no pointer detail (screen reader, voice control) as a tap', () => {
    expect(isAssistiveClick({ detail: 0 })).toBe(true);
    expect(isAssistiveClick({ detail: 1 })).toBe(false);
  });
});
