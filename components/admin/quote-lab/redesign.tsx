'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useFrame, useMachine } from './machine';
import './redesign.css';

// saw: an old admin page, wiped into its redesign. The wipe handle then docks
// between the two groups and becomes the control for the traffic split. A
// cursor called Joy does all of it on a loop until somebody takes over.
// Everything is placed in units of 1/360 of the card's width (--u in the css).

const W = 360;
const REST = 0.085; // how much of the redesign peeks out before anyone drags
const TILES = { x: 12, y: 56, w: 336, h: 112 };
const SPLIT = 0.5;
const [MIN, MAX] = [0.24, 0.76];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c ** 3 : 1 - (-2 * c + 2) ** 3 / 2;
};
class Spring {
  v = 0;
  constructor(public x: number, private k: number, private c: number) {}
  step(to: number, dt: number) {
    for (let i = 0; i < 2; i++) {
      this.v += (this.k * (to - this.x) - this.c * this.v) * (dt / 2);
      this.x += this.v * (dt / 2);
    }
    return this.x;
  }
}
const seam = (s: number) => TILES.x + TILES.w * s;

/** The page as it was found. Invented, but every sin in it is a real one. */
function Before() {
  return (
    <div className="rd-old" aria-hidden>
      <div className="o-nav">
        <i />
        {['AA', 'AB', 'ABC', 'BB', 'BBX', 'CC', 'CD', 'CDX', 'DD', 'EF', 'EFG', 'GG', 'HX', 'HXL', 'JJ', 'KL'].map((t) => (
          <span key={t} data-on={t === 'CD' || undefined}>
            {t} ▾
          </span>
        ))}
      </div>
      <div className="o-bar">
        <b>Edit AB Test</b>
        {['Back', '⟳', '🖫', '🗑', 'Publish ☁', '❚❚', '▶', '■ End test'].map((t, i) => (
          <span key={t} data-off={(i > 1 && i < 5) || undefined}>
            {t}
          </span>
        ))}
      </div>
      <div className="o-warn">This AB Test is published and running. Edit with care.</div>
      <div className="o-form">
        <b>Environment</b>
        <span>
          <em>Production</em>
        </span>
        <b>Display Name</b>
        <span className="o-input" data-off>
          CD - Non Buyers - Button Test v2 FINAL (copy)
        </span>
        <b>Server resource</b>
        <span>ConfigModules.buttonRange</span>
        <b>Publish ID</b>
        <span className="o-mono">7be0c1d2-41aa-4c07-9e55-0d1f22a90b13</span>
        <b>Randomization seed</b>
        <span>
          <span className="o-input o-short">9c41e07b</span> <span className="o-btn">Reshuffle</span> <a>Links ▾</a>
        </span>
        <b>Description</b>
        <span className="o-area">
          Main objective: Test the button and increase Overall Button Frequency. Targeted users &amp; Platform: Non Buyers. KPI Affected: Buttons.
          <br />
          Control - 50% - Usual Button
          <br />
          Treatment 1 - 50% - Usual Button + New Button
        </span>
      </div>
      <div className="o-toast">
        <b>Failed to load tests</b>
        Unknown error fetching /ab-tests/production/calculate-buckets?cacheBuster=-6rbk
        <s>×</s>
      </div>
    </div>
  );
}

const GAP = 9;
const DOTS = Array.from({ length: 37 * 12 }, (_, i) => ({ x: 6 + (i % 37) * GAP, y: 6.5 + Math.floor(i / 37) * GAP, heat: 0 }));

export function Redesign() {
  const m = useMachine();
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [a, b, people] = [useRef<HTMLElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null)];
  const [done, setDone] = useState(false);
  const s = useRef({
    mode: 'wipe' as 'wipe' | 'split' | 'rewind',
    auto: !m.reduced,
    t: 0,
    idle: 0,
    drag: false,
    wipe: new Spring(REST, 420, 36),
    wipeTo: REST,
    split: new Spring(SPLIT, 260, 19),
    splitTo: SPLIT,
    handle: new Spring(REST * W, 420, 32),
    dock: new Spring(0, 260, 22),
    cursor: { x: 300, y: 210 },
    from: { x: 300, y: 210 },
    press: false,
    count: 2481,
    due: 0,
  });

  const go = (mode: 'wipe' | 'split' | 'rewind') => {
    const k = s.current;
    k.mode = mode;
    k.t = 0;
    k.idle = 0;
    k.from = { ...k.cursor };
    if (mode === 'split') {
      k.wipeTo = 1;
      k.drag = false;
    }
    setDone(mode === 'split');
  };

  useFrame((dt) => {
    const el = root.current;
    if (!el) return;
    const k = s.current;
    const d = Math.min(dt, 0.033);
    if (m.reduced && k.auto) {
      // Asked for less motion: hold still, half and half, and wait to be dragged.
      k.auto = false;
      k.wipeTo = 0.5;
    }

    // Left alone, it goes back to showing itself.
    if (!k.auto && !k.drag && !m.reduced) {
      k.idle += dt;
      if (k.idle > (k.mode === 'split' ? 4.5 : 2.5)) {
        k.auto = true;
        k.cursor = { x: 300, y: 210 };
        go(k.mode === 'split' ? 'rewind' : 'wipe');
      }
    }
    if (k.auto) {
      k.t += dt;
      const t = k.t;
      const glide = (x: number, y: number, t0: number, t1: number) => {
        const e = ease((t - t0) / (t1 - t0));
        k.cursor = { x: lerp(k.from.x, x, e), y: lerp(k.from.y, y, e) };
      };
      k.press = false;
      if (k.mode === 'wipe') {
        k.wipeTo = REST;
        k.splitTo = SPLIT;
        if (t < 1) glide(REST * W, 96, 0.15, 0.9);
        else {
          k.press = true;
          k.wipeTo = lerp(REST, 1, ease((t - 1.05) / 1.9));
          k.cursor = { x: k.wipe.x * W, y: 96 + Math.sin(k.wipe.x * 3) * 6 };
          if (t > 2.95) go('split');
        }
      } else if (k.mode === 'split') {
        const grab = seam(SPLIT);
        if (t < 1.3) glide(grab, 128, 0.45, 1.15);
        else if (t < 2.7) {
          k.press = true;
          k.splitTo = lerp(SPLIT, 0.3, ease((t - 1.35) / 1.2));
          k.cursor = { x: seam(k.split.x), y: 128 };
          k.from = { ...k.cursor };
        } else glide(300, 210, 3, 3.9);
        if (t > 5.4) go('rewind');
      } else {
        k.wipeTo = lerp(1, REST, ease((t - 0.35) / 0.95));
        if (t > 1.4) go('wipe');
      }
    }

    const x = k.auto ? (k.wipe.x = k.wipeTo) : k.wipe.step(k.wipeTo, d);
    const split = k.split.step(k.splitTo, d);
    const docked = k.mode === 'split';
    const dock = k.dock.step(docked ? 1 : 0, d);
    // Held or undocked it sits exactly on the edge; docking is the only leap.
    const h = !docked && dock < 0.05 ? (k.handle.x = x * W) : k.handle.step(docked ? seam(split) : x * W, d);
    const css = el.style;
    css.setProperty('--x', x.toFixed(4));
    css.setProperty('--h', h.toFixed(2));
    css.setProperty('--dock', clamp(dock).toFixed(3));
    css.setProperty('--s', split.toFixed(4));
    css.setProperty('--cx', k.cursor.x.toFixed(2));
    css.setProperty('--cy', k.cursor.y.toFixed(2));
    el.toggleAttribute('data-auto', k.auto);
    el.toggleAttribute('data-press', k.press || k.drag);
    const pct = Math.round(split * 100);
    if (a.current) a.current.textContent = String(pct);
    if (b.current) b.current.textContent = String(100 - pct);

    // Everyone in the test. A lit dot is somebody pressing the button.
    const c = cv.current;
    if (!c || !c.clientWidth) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const [w, ht] = [Math.round(c.clientWidth * dpr), Math.round(c.clientHeight * dpr)];
    if (c.width !== w || c.height !== ht) [c.width, c.height] = [w, ht];
    const g = c.getContext('2d')!;
    g.setTransform(w / TILES.w, 0, 0, ht / TILES.h, 0, 0);
    g.clearRect(0, 0, TILES.w, TILES.h);
    const cut = TILES.w * split;
    if (!m.reduced) k.due -= dt;
    if (k.due <= 0) {
      k.due = 0.07;
      const dot = DOTS[Math.floor(Math.random() * DOTS.length)];
      // B's button really is better.
      if (dot.x > cut || Math.random() < 0.35) dot.heat = 1;
      k.count += Math.random() < 0.3 ? 1 : 0;
      if (people.current) people.current.textContent = k.count.toLocaleString('en-US');
    }
    g.fillStyle = '#fff';
    for (const dot of DOTS) {
      dot.heat *= Math.exp(-dt * 1.7);
      if (Math.abs(dot.x - cut) < 8) continue;
      g.globalAlpha = 0.17 + dot.heat * 0.83;
      g.beginPath();
      g.arc(dot.x, dot.y, 1.05 + dot.heat * 1.75, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (e.clientX - r.left) / r.width;
  };
  const pull = (x: number) => {
    const k = s.current;
    if (k.mode === 'split') {
      k.splitTo = clamp((x * W - TILES.x) / TILES.w, MIN, MAX);
      return;
    }
    k.wipeTo = clamp(x, 0.02, 1);
    if (x > 0.94) go('split');
  };
  const takeOver = () => {
    const k = s.current;
    k.auto = k.press = false;
    k.idle = 0;
    if (k.mode === 'rewind') go('wipe');
  };
  const release = () => {
    const k = s.current;
    if (!k.drag) return;
    k.drag = false;
    k.idle = 0;
    if (k.mode !== 'wipe') return;
    if (k.wipeTo > 0.55) go('split');
    else k.wipeTo = m.reduced ? 0.5 : REST;
  };
  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const enter = e.key === 'Enter' || e.key === ' ';
    if (!dir && !enter) return;
    e.preventDefault();
    takeOver();
    const k = s.current;
    if (k.mode === 'split') {
      if (dir) k.splitTo = clamp(k.splitTo + dir * 0.05, MIN, MAX);
    } else if (enter || k.wipeTo + dir * 0.2 > 0.94) go('split');
    else k.wipeTo = clamp(k.wipeTo + dir * 0.2, REST, 1);
  };

  return (
    <div
      ref={root}
      className="rd"
      data-done={done || undefined}
      style={{ '--x': REST, '--h': REST * W, '--s': SPLIT, '--dock': 0 } as CSSProperties}
      role="group"
      aria-label={done ? 'The redesigned test page. Use the arrow keys to share people between the two buttons.' : 'An old test page. Press Enter, or drag the handle, to redesign it.'}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        takeOver();
        s.current.drag = true;
        pull(at(e));
      }}
      onPointerMove={(e) => s.current.drag && pull(at(e))}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKey}
    >
      <div className="rd-new" aria-hidden>
        <header>
          <div>
            <b>Which button sells more?</b>
            <small>
              Day 4, <span ref={people}>2,481</span> people so far
            </small>
          </div>
          <div className="rd-lead">
            <b>B is ahead</b>
            <small>12% more sales</small>
          </div>
        </header>
        <div className="rd-tile" data-k="a">
          <span>Buy</span>
          <b ref={a}>50</b>
        </div>
        <div className="rd-tile" data-k="b">
          <span>Buy now</span>
          <b ref={b}>50</b>
        </div>
        <canvas ref={cv} />
      </div>
      <Before />
      <div className="rd-handle" aria-hidden>
        <i />
      </div>
      <div className="rd-cursor" aria-hidden>
        <svg viewBox="0 0 16 16">
          <path d="M1.6 1.6 14 6.2 8.4 8.4 6.2 14Z" />
        </svg>
        <span>Joy</span>
      </div>
    </div>
  );
}
