'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { bpmOf, DRUMS, KNOB_IDS, KNOBS, MOOD_IDS, NOTES, ROWS, STEPS, surprise, type Band, type Song } from '@/lib/lofi';
import { Knob } from './knob';

/** What you press on a keyboard for each row, top to bottom. */
const LETTERS = ['h', 'g', 'f', 'd', 's', 'a', 'l', 'k', 'j'];
const COLOURS = ['#f6c644', '#eb4f27', '#f6c4e5', '#8a6bff', '#7ffad1', '#ddf254', '#b2b2b2', '#dcdcdc', '#ffffff'];
const NAMES = [...NOTES.map((n, i) => `${i < 1 ? 'high ' : i === NOTES.length - 1 ? 'low ' : ''}${n.name}`), ...DRUMS];

export function Synth({ song, band, onChange, onPlay, children }: {
  song: Song;
  /** The band, if it's been set up yet. */
  band: () => Band | null;
  onChange: (song: Song) => void;
  /** Plays one row now. */
  onPlay: (row: number) => void;
  /** The play button. */
  children: ReactNode;
}) {
  const grid = useRef<HTMLDivElement>(null);
  /** While a finger's down, every dot it crosses gets this. */
  const paint = useRef<boolean | null>(null);
  const latest = useRef(song);
  latest.current = song;
  /** The one dot the tab key stops at; arrows go from there. */
  const [at, setAt] = useState([0, 0]);

  const put = (row: number, step: number, on: boolean) => {
    const now = latest.current;
    if (now.grid[row][step] === on) return;
    if (on && !band()?.playing) onPlay(row);
    latest.current = { ...now, grid: now.grid.map((r, i) => (i === row ? r.map((v, j) => (j === step ? on : v)) : r)) };
    onChange(latest.current);
  };
  const place = (el: Element | null) => {
    const dot = el?.closest<HTMLElement>('[data-dot]');
    return dot && grid.current?.contains(dot) ? dot.dataset.dot!.split('-').map(Number) : null;
  };
  const press = (e: PointerEvent) => {
    const spot = !e.button && place(e.target as Element);
    if (!spot) return;
    const [row, step] = spot;
    paint.current = !latest.current.grid[row][step];
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    put(row, step, paint.current);
    setAt(spot);
  };
  const drag = (e: PointerEvent) => {
    if (paint.current === null) return;
    const spot = place(document.elementFromPoint(e.clientX, e.clientY));
    if (spot) put(spot[0], spot[1], paint.current);
  };
  useEffect(() => {
    const up = () => (paint.current = null);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = [(at[0] + by[0] + ROWS) % ROWS, (at[1] + by[1] + STEPS) % STEPS];
    setAt(to);
    grid.current?.querySelector<HTMLElement>(`[data-dot="${to.join('-')}"]`)?.focus();
  };

  const struck = (row: number) => {
    onPlay(row);
    grid.current?.querySelector(`[data-key="${row}"]`)?.animate([{ scale: 0.8 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
  };
  const hit = useRef(struck);
  hit.current = struck;
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const row = LETTERS.indexOf(e.key.toLowerCase());
      if (row >= 0) hit.current(row);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // The column that's playing, straight onto the page.
  useEffect(() => {
    let shown = -1;
    let raf = requestAnimationFrame(function frame() {
      raf = requestAnimationFrame(frame);
      const where = band()?.where() ?? null;
      const step = where === null ? -1 : Math.floor(where) % STEPS;
      if (step === shown) return;
      for (const [s, on] of [[shown, false], [step, true]] as const) grid.current?.querySelectorAll(`[data-dot$="-${s}"]`).forEach((d) => d.toggleAttribute('data-now', on));
      shown = step;
    });
    return () => cancelAnimationFrame(raf);
  }, [band]);

  return (
    <section className="lg-synth" aria-label="Make your own">
      <div className="lg-row">
        <div role="group" aria-label="Chords" className="lg-words">
          {MOOD_IDS.map((m) => (
            <button key={m} type="button" aria-pressed={song.mood === m} onClick={() => onChange({ ...song, mood: m })}>
              {m}
            </button>
          ))}
        </div>
        <div className="lg-words">
          <button type="button" onClick={() => onChange(surprise(song.knobs, song.mood))}>
            surprise me
          </button>
          <button type="button" onClick={() => onChange({ ...song, grid: song.grid.map((r) => r.map(() => false)) })}>
            clear
          </button>
        </div>
      </div>

      <div ref={grid} className="lg-grid" role="group" aria-label="Notes and drums" onPointerDown={press} onPointerMove={drag} onKeyDown={keys}>
        {song.grid.map((r, row) => (
          <div key={row} className="lg-line" style={{ '--c': COLOURS[row] } as React.CSSProperties}>
            <button type="button" className="lg-key" data-key={row} aria-label={`Play ${NAMES[row]}`} aria-keyshortcuts={LETTERS[row]} onPointerDown={(e) => !e.button && struck(row)} onClick={(e) => e.detail === 0 && struck(row)}>
              {LETTERS[row]}
            </button>
            {r.map((on, step) => (
              <button
                key={step}
                type="button"
                className="lg-dot"
                data-dot={`${row}-${step}`}
                tabIndex={at[0] === row && at[1] === step ? 0 : -1}
                aria-pressed={on}
                aria-label={`${NAMES[row]}, step ${step + 1}`}
                // A press has already been dealt with; this is for keys and screen readers.
                onClick={(e) => e.detail === 0 && put(row, step, !on)}
                onFocus={() => setAt([row, step])}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="lg-row lg-desk">
        {children}
        <div className="lg-knobs">
          {KNOB_IDS.map((k) => (
            <Knob key={k} label={k} value={song.knobs[k]} usual={KNOBS[k]} says={k === 'tempo' ? `${bpmOf(song.knobs.tempo)} bpm` : undefined} onChange={(v) => onChange({ ...song, knobs: { ...song.knobs, [k]: v } })} />
          ))}
        </div>
      </div>
    </section>
  );
}
