'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { CircleButton } from '@/components/circle-button';
import { SwingStage } from '@/components/home/swing-game/swing-stage';
import { useSwingGame } from '@/components/home/swing-game/use-swing-game';
import { EASE, OPENING, type SwingSetHandle } from '@/components/home/swing-set';
import { LeanLabel } from '@/components/lean-text';
import { PageStrip, StripTab } from '@/components/page-strip';
import { SiteLink } from '@/components/site-link';
import { useSiteRevealed } from '@/components/site-loader';
import { beats, isKit } from './drums';
import { AS_IS, timesAt, tube, tweaks, weightAt } from './tweaks';
import { isRiser, isScene, isWidget, UI_WIDGETS, type WidgetId } from './ui-widgets';

import './stretch.css';

// Left to right, the quote goes from small and centred to flush on both sides.
// The letters are only ever used as drawn: never stretched, never bolder than
// WEIGHT. Lines get to the edge by growing (size) or by opening their word
// spaces (space, at ?v=space). Top to bottom sets the leading. The bars at the
// sides show the same two values and can be dragged. Joy's introduction stands on
// top of the quote and the way out to the rest of the site is in the strip above. life, service and joy open
// into chips with something small to play with; the quote holds still meanwhile.
// This is the homepage. joy's chip is the way into the swing game.

const INSTAGRAM = 'https://www.instagram.com/joyingntravelling/';

type Mode = 'size' | 'space';
type Slot = 'life' | 'service' | 'service2' | 'joy';
type Word = { t: string; href: string; slot: Slot };
type Part = string | Word;
const LIFE: Word = { t: 'life', href: '/about', slot: 'life' };
const SERVICE: Word = { t: 'service', href: '/preview', slot: 'service' };
const SERVICE_2: Word = { ...SERVICE, slot: 'service2' };
/** Which widget each word opens; ?life=metro and so on tries others, from /admin/quote-lab/widgets. */
const PICKS: Record<Slot, WidgetId> = { life: 'beats', service: 'signup', service2: 'desk', joy: 'swing' };
const JOY: Word = { t: 'joy', href: '/about', slot: 'joy' };
// Set by hand, so stretching a line can never re-wrap the quote.
const LINES: Record<'wide' | 'tall', Part[][]> = {
  wide: [['I awoke and saw'], ['that ', LIFE, ' was ', SERVICE, '.'], ['I acted and behold,'], [SERVICE_2, ' was ', JOY, '.']],
  tall: [['I awoke and'], ['saw that ', LIFE], ['was ', SERVICE, '.'], ['I acted and'], ['behold, ', SERVICE_2], ['was ', JOY, '.']],
};

const words = (line: Part[]) => line.map((p) => (typeof p === 'string' ? p : p.t)).join('').split(' ');

const WEIGHT = 600;
const LIGHTEST = 440; // big lines ease off a little, so their strokes match the small ones
const WEIGHTS = [300, 400, 500, 600, 700, 800, 900];
const TIGHT = 0.86;
const OPEN = 1.3;
const TRACK = -0.025;
// An open chip, in ems of its line: the word at half size, its widget to the left.
const SMALL = 0.5;
const CHIP_END = 0.2;
const WIDGET = 2.28; // its start, the widget and the gap after it
const SCENE = 2.7; // a scene is the whole chip
const HEADROOM = 1.16; // from a scene's line up to the one above it
const chipWidth = (word: number, scene: boolean) => (scene ? SCENE : WIDGET + word * SMALL + CHIP_END);

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Reads a value off a table measured at each of WEIGHTS. */
const read = (table: number[], w: number) => {
  const f = clamp((w - 300) / 100, 0, WEIGHTS.length - 1.001);
  const i = Math.floor(f);
  return lerp(table[i], table[i + 1], f - i);
};

type Axis = 'x' | 'y';
type Measure = {
  lines: number[][];
  shift: number[][];
  stem: number[];
  /** Where each word of the last line starts, from the line's own left edge. */
  words: number[][];
  /** From a baseline down to the end of the tail on a j. */
  tail: number;
  /** From the bottom of a line's box up to its baseline. */
  base: number;
  /** From the start of its line to each chip word, by where it is. */
  before: Record<string, number[]>;
  /** How far along the line each chip word takes you, by word. */
  long: Record<string, number[]>;
};

/** Line widths, how far off centre each one sits, and stem thickness, in ems, at every weight. */
function measure(lines: Part[][]): Measure {
  const c = document.createElement('canvas').getContext('2d')!;
  const at = (w: number) => (c.font = `${w} 200px 'Type of Joy Display'`);
  const texts = lines.map((l) => l.map((p) => (typeof p === 'string' ? p : p.t)).join(''));
  // Ink, not letter boxes: an I and a t have to end on the same edge.
  const ink = (t: string, w: number) => {
    at(w);
    const m = c.measureText(t);
    const left = -m.actualBoundingBoxLeft / 200;
    const width = (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 200 + TRACK * (t.length - 1);
    return { width, shift: (m.width / 200 + TRACK * t.length) / 2 - (left + width / 2) };
  };
  return {
    lines: texts.map((t) => WEIGHTS.map((w) => ink(t, w).width)),
    shift: texts.map((t) => WEIGHTS.map((w) => ink(t, w).shift)),
    words: words(lines.at(-1)!).map((word, j, all) =>
      WEIGHTS.map((w) => {
        at(w);
        const before = all.slice(0, j).map((t) => `${t} `).join('');
        const left = (t: string) => -c.measureText(t).actualBoundingBoxLeft / 200;
        return c.measureText(before).width / 200 + TRACK * before.length + left(word) - left(texts.at(-1)!);
      }),
    ),
    tail: (at(WEIGHT), c.measureText('j').actualBoundingBoxDescent / 200),
    base: (() => {
      at(WEIGHT);
      const m = c.measureText('k');
      return 0.5 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 400;
    })(),
    before: Object.fromEntries(
      lines.flatMap((l, i) => l.flatMap((p, j) => {
        if (typeof p === 'string') return [];
        const t = l.slice(0, j).map((q) => (typeof q === 'string' ? q : q.t)).join('');
        return [[`${i}-${j}`, WEIGHTS.map((w) => (at(w), c.measureText(t).width / 200 + TRACK * t.length))]];
      })),
    ),
    long: Object.fromEntries(
      lines.flatMap((l) => l.flatMap((p) => (typeof p === 'string' ? [] : [[p.t, WEIGHTS.map((w) => (at(w), c.measureText(p.t).width / 200 + TRACK * p.t.length))]]))),
    ),
    stem: WEIGHTS.map((w) => {
      at(w);
      const m = c.measureText('l');
      return (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 200;
    }),
  };
}

/** The weight that keeps a line drawn k times bigger from looking bolder. */
function weightFor(stem: number[], k: number) {
  const want = read(stem, WEIGHT) / k;
  let [lo, hi] = [LIGHTEST, WEIGHT];
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (read(stem, mid) < want) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Up is wider; down is looser, like the mouse. Works both ways round. */
const thumbAt = (axis: Axis, v: number) => (axis === 'x' ? 1 - v : v);

/** The loader's tube, left to right and back. */
const wash = (hue?: number) => `linear-gradient(90deg, ${tube(hue).map(([at, c]) => `${c} ${(at * 100).toFixed(2)}%`).join(', ')})`;
const TUBE = { '--tube': wash() } as CSSProperties;

// The bars, in px: a ladder of ticks. The one at the value is lit and widest, and
// its neighbours step down to the rest.
const TICKS = 35;
const TICK = 2;
const STEP = 6;
const ROOM = (TICKS - 1) * STEP;
/** Lights the ladder around `at`, touching only the ticks that change. */
function light(bar: HTMLElement, at: number) {
  const on = Math.round(clamp(at) * (TICKS - 1));
  if (bar.dataset.on === `${on}`) return;
  bar.dataset.on = `${on}`;
  bar.querySelectorAll<HTMLElement>('.st-tick').forEach((t, i) => {
    const far = Math.abs(i - on);
    t.dataset.near = `${Math.min(3, far)}`;
    t.style.setProperty('--far', `${far}`);
  });
}

/** A ladder of ticks to drag along. `at` runs 0 at the top to 1 at the bottom. */
function Bar({ name, side, refs, at, onMove, onRelease }: { name: string; side: 'left' | 'right'; refs: (el: HTMLDivElement | null) => void; at: () => number; onMove: (at: number) => void; onRelease: () => void }) {
  /** How far from the lit tick it was picked up, and whether it has gone anywhere since. */
  const grab = useRef<{ y: number; off: number; moved: boolean } | null>(null);
  const along = (el: HTMLElement, y: number) => y - el.firstElementChild!.getBoundingClientRect().top - TICK / 2;
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (grab.current && !grab.current.moved && e.type === 'pointerup') onRelease();
    grab.current = null;
  };
  return (
    <div
      ref={refs}
      className="st-bar"
      data-side={side}
      role="slider"
      tabIndex={0}
      aria-label={name}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const y = along(e.currentTarget, e.clientY);
        const off = y - at() * ROOM;
        const on = Math.abs(off) <= STEP * 2.5;
        // Anywhere else, the light comes to the pointer.
        grab.current = { y: e.clientY, off: on ? off : 0, moved: !on };
        if (!on) onMove(y / ROOM);
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (!g || (!g.moved && Math.abs(e.clientY - g.y) < 3)) return;
        g.moved = true;
        onMove((along(e.currentTarget, e.clientY) - g.off) / ROOM);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e: KeyboardEvent) => {
        const d = { ArrowUp: -0.04, ArrowDown: 0.04 }[e.key];
        if (!d) return;
        e.preventDefault();
        onMove(at() + d);
      }}
    >
      <div className="st-track" style={{ height: ROOM + TICK }}>
        {Array.from({ length: TICKS }, (_, i) => (
          <i key={i} className="st-tick" style={{ top: i * STEP, height: TICK }} />
        ))}
      </div>
    </div>
  );
}

/**
 * A word in the quote that opens into a chip. The link stays where it is in the
 * line; the chip hangs off a point on its baseline and a copy of the word shrinks
 * into it. Everything that moves is set from the quote's own frame loop.
 */
function ChipWord({ word, widget, refs, open, byHand, still, onOpen, onClose, onPlay }: { word: Word; widget: WidgetId; refs: (el: HTMLSpanElement | null) => void; open: boolean; byHand: () => boolean; still: boolean; onOpen: () => void; onClose: () => void; /** What a scene's button starts. */ onPlay: () => void }) {
  const { View } = UI_WIDGETS[widget];
  const scene = isScene(widget);
  /** Whichever is coming next: opening or closing. */
  const soon = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Where the pointer was when the wait to open last started. */
  const from = useRef([0, 0]);
  /** On a touch screen the first tap opens the chip and the second follows the link. */
  const ready = useRef(false);
  useEffect(() => () => clearTimeout(soon.current), []);
  const click = (e: MouseEvent) => {
    if (e.detail === 0 || ready.current) return;
    e.preventDefault();
    onOpen();
  };
  const tap = (e: MouseEvent) => {
    if (e.detail === 0 || open) onPlay();
    else onOpen();
  };
  return (
    <span
      ref={refs}
      className="st-word"
      data-open={open || undefined}
      onPointerDown={() => {
        ready.current = open && byHand();
        // One the quote opened by itself is theirs once they touch it.
        if (open) onOpen();
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(soon.current);
        from.current = [e.clientX, e.clientY];
        if (open) onOpen();
        else soon.current = setTimeout(onOpen, 90);
      }}
      onPointerMove={(e) => {
        // Only once the pointer slows down, so crossing the quote still sets its width.
        if (e.pointerType !== 'mouse' || open) return;
        const [x, y] = from.current;
        if (Math.hypot(e.clientX - x, e.clientY - y) < 8) return;
        from.current = [e.clientX, e.clientY];
        clearTimeout(soon.current);
        soon.current = setTimeout(onOpen, 90);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(soon.current);
        soon.current = setTimeout(onClose, 160);
      }}
      onFocus={(e) => e.target.matches(':focus-visible') && onOpen()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) onClose();
      }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <span className="st-foothold">
        <span className="st-chip" data-scene={scene || undefined}>
          {scene ? (
            <>
              <span className="st-scene" onClick={tap}>
                <View on={open} still={still} />
              </span>
              <span className="st-go" inert={!open} aria-hidden>
                <CircleButton label="SWING" arcText="PUSH THE SWING" tone="yellow" onClick={onPlay} />
              </span>
            </>
          ) : (
            <span className={isRiser(widget) ? 'st-slot' : undefined}>
              <span className="st-widget" inert={!open}>
                <View on={open} still={still} />
              </span>
            </span>
          )}
          {scene ? (
            <span aria-hidden className="st-label">
              {word.t}
            </span>
          ) : (
            <SiteLink href={word.href} draggable={false} tabIndex={-1} aria-hidden className="st-label" onClick={click}>
              {word.t}
            </SiteLink>
          )}
        </span>
      </span>
      {scene ? (
        <button type="button" className="st-link" aria-label={`${word.t}: play the swing game`} onClick={tap}>
          {word.t}
        </button>
      ) : (
        <SiteLink href={word.href} draggable={false} className="st-link" onClick={click}>
          {word.t}
        </SiteLink>
      )}
    </span>
  );
}

export function StretchQuote() {
  const swing = useRef<SwingSetHandle>(null);
  const game = useSwingGame(swing);
  const away = game.mode !== 'idle';
  /** It starts breathing once there's someone to see it. */
  const seen = useRef(false);
  seen.current = useSiteRevealed();
  const [mode, setMode] = useState<Mode>('size');
  const [picks, setPicks] = useState(PICKS);
  /** How the words that open stand out: lit by the loader's tube, or plain green
      (?mark=green), or underlined (?mark=line). */
  const [mark, setMark] = useState<'tube' | 'green' | 'line'>('tube');
  /** A thin line tried under the bars. */
  const [barLine, setBarLine] = useState(false);
  const reduced = useReducedMotion();
  const [shape, setShape] = useState<'wide' | 'tall' | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const bars = useRef<Record<Axis, HTMLDivElement | null>>({ x: null, y: null });
  const s = useRef({
    to: { x: 0.5, y: 0.45 },
    /** Set by hand, so the cursor leaves it alone. */
    pin: { x: false, y: false },
    /** Nobody has moved yet: it breathes to show what it does. */
    idle: true,
    t: 0,
    /** The open chip, as line-part, and whether somebody opened it themselves. */
    open: null as string | null,
    byHand: false,
  });
  const chips = useRef<Record<string, HTMLSpanElement | null>>({});
  const [open, setOpen] = useState<string | null>(null);
  const show = (id: string | null, byHand: boolean) => {
    const k = s.current;
    if (byHand) k.idle = false;
    k.byHand = byHand;
    k.open = id;
    setOpen(id);
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('v') === 'space') setMode('space');
    const as = q.get('mark');
    if (as === 'line' || as === 'green') setMark(as);
    setBarLine(q.get('bars') === 'line');
    const asked = Object.entries({ life: q.get('life'), service: q.get('service'), service2: q.get('service2'), joy: q.get('joy') }).filter(([, id]) => isWidget(id));
    setPicks({ ...PICKS, ...Object.fromEntries(asked) });
    const kit = q.get('kit');
    if (isKit(kit)) beats.use(kit);
  }, []);
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const update = () => setShape(mq.matches ? 'tall' : 'wide');
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!shape) return;
    let raf = 0;
    let gone = false;
    const lines = LINES[shape];
    void Promise.all([300, 400, 900].map((w) => document.fonts.load(`${w} 40px 'Type of Joy Display'`, 'Iawoke'))).then(() => {
      if (gone) return;
      const m = measure(lines);
      const gaps = lines.map((l) => l.map((q) => (typeof q === 'string' ? q : q.t)).join('').split(' ').length - 1);
      // Each line follows a touch later than the one above it.
      const now = lines.map(() => ({ x: 0, y: s.current.to.y }));
      const words = lines.flatMap((l, line) => l.flatMap((p, j) => (typeof p === 'string' ? [] : [{ ...p, line, id: `${line}-${j}`, scene: isScene(picks[p.slot]), nth: l.slice(0, j).map((q) => (typeof q === 'string' ? q : q.t)).join('').split(' ').length - 1, o: 0, v: 0 }])));
      let held: string | null = null;
      box.current?.style.setProperty('--base', `${m.base}em`);
      /** What the desk has done to it, and the plain words with how lit each one is. */
      const set = { hue: AS_IS.hue, spread: AS_IS.spread, weight: AS_IS.weight };
      let dyed: number = AS_IS.hue;
      const plain = [...(box.current?.querySelectorAll<HTMLElement>('.st-plain') ?? [])].map((pane) => ({ pane, lit: 0 }));
      let last = performance.now();
      const frame = (ms: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (ms - last) / 1000);
        last = ms;
        const el = box.current;
        if (!el) return;
        const k = s.current;
        if (k.idle && !reduced && seen.current) {
          k.t += dt;
          if (!k.pin.x) k.to.x = 0.5 - 0.5 * Math.cos(k.t * 0.85);
          if (!k.pin.y) k.to.y = 0.45 - 0.35 * Math.sin(k.t * 0.6);
          // And opens one word after another, to show that they do.
          const turn = (k.t - 1.4) / 3.6;
          const id = turn > 0 && turn % 1 < 0.78 ? words[Math.floor(turn) % words.length].id : null;
          if (id !== k.open) show(id, false);
        }
        if (held !== k.open) {
          held = k.open;
          // Opened by hand, the line stops where it is, under the pointer.
          const line = k.byHand && words.find((w) => w.id === held)?.line;
          if (typeof line === 'number') for (const d of ['x', 'y'] as const) if (!k.pin[d]) k.to[d] = now[line][d];
        }
        for (const w of words) {
          const to = w.id === k.open ? 1 : 0;
          if (reduced) w.o = to;
          else {
            w.v += ((to - w.o) * 300 - w.v * 28) * dt;
            w.o += w.v * dt;
            if (!to && w.o < 0.002 && Math.abs(w.v) < 0.05) w.o = w.v = 0;
          }
        }
        /** How much longer its open chip makes a line, in ems, or the line up to its nth word. */
        const more = (i: number, weight: number, nth = Infinity) =>
          words.reduce((sum, w) => {
            if (w.line !== i || !w.o || w.nth >= nth) return sum;
            const word = read(m.long[w.t], weight);
            return sum + w.o * (chipWidth(word, w.scene) - word);
          }, 0);
        const [W, H] = [el.clientWidth, el.clientHeight];
        const n = lines.length;
        now.forEach((p, i) => {
          const f = reduced ? 1 : 1 - Math.exp(-dt * (11 - i * (4.5 / n)));
          p.x += (k.to.x - p.x) * f;
          p.y += (k.to.y - p.y) * f;
        });
        const lead = now.map((p) => lerp(TIGHT, OPEN, p.y));
        const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / n;
        const em = m.lines.map((l) => read(l, WEIGHT));
        const ways = now.map((p, i) => {
          if (mode === 'space') {
            // One size throughout; only the gaps between words open.
            const size = Math.min(W / Math.max(...em) / 1.06, H / n / OPEN);
            const long = em[i] + more(i, WEIGHT);
            const fit = Math.min(size, W / long);
            return { size: fit, w: WEIGHT, gap: (p.x * (W / fit - long)) / gaps[i], tall: size };
          }
          // Each line grows until it's as wide as the page, or as the height allows
          // with room under it for the tail of the j.
          const wide = Math.min(W, (H * 0.95) / em.reduce((sum, e) => sum + avg(lead) / e, 0));
          const base = wide / Math.max(...em);
          let full = wide / em[i];
          let w = WEIGHT;
          for (let j = 0; j < 4; j++) {
            w = weightFor(m.stem, full / base);
            full = wide / read(m.lines[i], w);
          }
          const size = lerp(base * 0.62, full, p.x);
          w = lerp(WEIGHT, w, p.x);
          // A chip makes its line longer, and smaller only if there's no room left.
          return { size: Math.min(size, W / (read(m.lines[i], w) + more(i, w))), w, gap: 0, tall: size };
        });
        const tall = ways.map((q, i) => q.tall * lead[i]);
        // The desk makes the letters heavier or lighter at the size they are. The chip it's in
        // stays put meanwhile, or it would slide out from under the hand on the dial.
        const asked = tweaks.get();
        const glide = reduced ? 1 : 1 - Math.exp(-dt * 16);
        for (const key of ['hue', 'spread', 'weight'] as const) set[key] += (asked[key] - set[key]) * glide;
        const heavier = weightAt(set.weight) - weightAt(AS_IS.weight);
        const hold = ways.map((q, i) => {
          const was = q.w;
          q.w = clamp(was + heavier, WEIGHTS[0], WEIGHTS[WEIGHTS.length - 1]);
          const chip = words.find((w) => w.line === i && w.o > 0);
          if (!chip) return 0;
          const at = (w: number) => read(m.before[chip.id], w) - (read(m.lines[i], w) + more(i, w)) / 2 + read(m.shift[i], w);
          return chip.o * q.size * (at(was) - at(q.w));
        });
        // The one on the swing sits up out of their scene, so its line moves down until
        // their head is clear of the line above.
        const clear = ways.map((q, i) => {
          const out = Math.max(0, ...words.filter((w) => w.scene && w.line === i).map((w) => w.o));
          if (!i || !out) return 0;
          const above = ways[i - 1];
          return out * Math.max(0, HEADROOM * q.size - (tall[i - 1] + tall[i]) / 2 - (0.5 - m.base) * (q.size - above.size));
        });
        let y = -[...tall, ...clear].reduce((a, b) => a + b, 0) / 2;
        ways.forEach((q, i) => {
          y += clear[i] + tall[i] / 2;
          const row = rows.current[i];
          if (row) {
            // Drawn at 100px and scaled, so growing is smooth.
            row.style.fontWeight = q.w.toFixed(1);
            row.style.wordSpacing = `${q.gap.toFixed(4)}em`;
            row.style.setProperty('--un', (100 / q.size).toFixed(4));
            row.style.transform = `translate(-50%, -50%) translate(${(read(m.shift[i], q.w) * q.size + hold[i]).toFixed(2)}px, ${y.toFixed(2)}px) scale(${(q.size / 100).toFixed(4)})`;
          }
          y += tall[i] / 2;
        });
        // A mark under each word of the last line, reading how far it is to the next
        // one, in hundredths of the page.
        const end = ways[n - 1];
        const long = end.size * (read(m.lines[n - 1], end.w) + more(n - 1, end.w) + end.gap * gaps[n - 1]);
        const starts = m.words.map((q, j) => end.size * (read(q, end.w) + more(n - 1, end.w, j) + end.gap * j));
        const under = H / 2 + y - tall[n - 1] / 2 + (0.5 - m.base + m.tail) * end.size;
        starts.forEach((x, j) => {
          const mark = marks.current[j];
          if (!mark) return;
          mark.style.transform = `translate(${((W - long) / 2 + x).toFixed(2)}px, ${under.toFixed(2)}px)`;
          const text = String(Math.round((((starts[j + 1] ?? long) - x) / window.innerWidth) * 100));
          if (mark.textContent !== text) mark.textContent = text;
        });
        for (const w of words) {
          const el = chips.current[w.id];
          if (!el) continue;
          el.toggleAttribute('data-on', w.o > 0);
          if (w.o <= 0) {
            el.style.margin = '';
            continue;
          }
          const word = read(m.long[w.t], ways[w.line].w);
          const full = chipWidth(word, w.scene);
          const wide = lerp(word, full, w.o);
          const left = (word - wide) / 2;
          const set = (name: string, v: number, unit = 'em') => el.style.setProperty(name, `${v.toFixed(4)}${unit}`);
          el.style.margin = `0 ${((wide - word) / 2).toFixed(4)}em`;
          set('--left', left);
          set('--wide', wide);
          set('--o', clamp(w.o), '');
          // The word's own place in the chip, from the chip's left edge.
          // In a scene it stays put and lets the picture through.
          set('--word', w.scene ? -left : lerp(0, WIDGET, w.o));
          set('--small', w.scene ? 1 : lerp(1, SMALL, w.o), '');
        }
        // One wash of colour lies across the whole quote, and each of these words is a
        // window onto its own stretch of it, wherever the word happens to be.
        const edge = el.getBoundingClientRect().left;
        const windows = words.flatMap((w) => {
          const chip = chips.current[w.id];
          const pane = chip?.querySelector<HTMLElement>(w.o > 0 ? '.st-label' : '.st-link');
          if (!pane) return [];
          const r = pane.getBoundingClientRect();
          return [{ pane, k: r.width / pane.offsetWidth || 1, x: r.left - edge }];
        });
        // Switched on, the light runs out from the desk to the rest of the words.
        if (asked.all || plain.some((q) => q.lit > 0)) {
          const desk = words.find((w) => w.id === k.open);
          const o = (desk && chips.current[desk.id])?.getBoundingClientRect();
          for (const q of plain) {
            const r = q.pane.getBoundingClientRect();
            const far = o ? Math.hypot(r.left + r.width / 2 - o.left, (r.top + r.height / 2 - o.top) * 1.6) / W : 0;
            // Below nothing is how long it still has to wait.
            if (asked.all && !q.lit) q.lit = -far * 1.6;
            q.lit = reduced ? +asked.all : asked.all ? Math.min(1, q.lit + dt / 0.28) : clamp(q.lit - dt / 0.28);
            const on = q.lit > 0;
            q.pane.toggleAttribute('data-lit', on);
            q.pane.style.setProperty('--white', `rgb(255 255 255 / ${(1 - clamp(q.lit)).toFixed(3)})`);
            if (on) windows.push({ pane: q.pane, k: r.width / q.pane.offsetWidth || 1, x: r.left - edge });
          }
        }
        if (Math.abs(set.hue - dyed) > 0.0005 || (dyed !== AS_IS.hue && set.hue === AS_IS.hue)) el.style.setProperty('--tube', wash((dyed = set.hue)));
        // There and back is one tile of it; the middle of the quote stays the same colour as more or less of it fits.
        const tile = W / timesAt(set.spread);
        for (const { pane, k, x } of windows) {
          pane.style.setProperty('--wash', `${((tile * 2) / k).toFixed(2)}px`);
          pane.style.setProperty('--from', `${(((W - tile) / 2 - x) / k).toFixed(2)}px`);
        }
        const across = avg(ways.map((q, i) => (q.size * (read(m.lines[i], q.w) + q.gap * gaps[i])) / W));
        const report = (axis: Axis, v: number, value: number) => {
          const g = bars.current[axis];
          if (!g) return;
          light(g, thumbAt(axis, v));
          g.setAttribute('aria-valuenow', String(Math.round(k.to[axis] * 100)));
          g.setAttribute('aria-valuetext', `${Math.round(value * 100)}%`);
          g.toggleAttribute('data-pin', k.pin[axis]);
        };
        report('x', now[0].x, across);
        report('y', now[0].y, lead[0]);
        el.setAttribute('data-ready', '');
      };
      raf = requestAnimationFrame(frame);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, [shape, reduced, mode, picks]);

  const asleep = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(asleep.current), []);
  // Into the game: the whole quote comes closer with the picture, and the words go out past the edges.
  const small = useCallback(() => box.current?.querySelector<SVGSVGElement>('.st-word[data-open] .sl-game[data-strip]') ?? null, []);
  const diving = useRef(false);
  const play = () => {
    const [el, r] = [box.current, small()?.getBoundingClientRect()];
    game.open();
    if (!el || !r || reduced) return show(null, true);
    diving.current = true;
    const b = el.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    const dive = el.animate([{ transform: 'none' }, { transform: `translate(${window.innerWidth / 2 - x}px, ${window.innerHeight / 2 - y}px) scale(${window.innerWidth / r.width})` }], { duration: OPENING, easing: EASE });
    el.style.transformOrigin = `${x - b.left}px ${y - b.top}px`;
    dive.onfinish = dive.oncancel = () => {
      diving.current = false;
      el.style.transformOrigin = '';
      show(null, true);
    };
  };
  // And back: it fades up out of the dark.
  const went = useRef(false);
  useEffect(() => {
    if (went.current && !away) box.current?.parentElement?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease' });
    went.current = away;
  }, [away]);

  const follow = (e: PointerEvent) => {
    const k = s.current;
    // The bars show their ticks for as long as something's moving.
    if (!k.open) {
      const stage = e.currentTarget as HTMLElement;
      stage.toggleAttribute('data-awake', true);
      clearTimeout(asleep.current);
      asleep.current = setTimeout(() => stage.removeAttribute('data-awake'), 700);
    }
    // At a bar the quote holds still.
    if ((e.target as Element).closest('.st-bar')) return;
    k.idle = false;
    // Nor while a chip is open; a press anywhere else closes it.
    if (k.open && k.byHand && (e.target as Element).closest('.st-word')) return;
    if (k.open && (!k.byHand || e.type === 'pointerdown')) show(null, false);
    if (k.open) return;
    const r = box.current!.getBoundingClientRect();
    if (!k.pin.x) k.to.x = clamp((e.clientX / window.innerWidth - 0.08) / 0.84);
    if (!k.pin.y) k.to.y = clamp((e.clientY - r.top) / r.height);
  };
  const move = (axis: Axis) => (at: number) => {
    const k = s.current;
    k.idle = false;
    k.pin[axis] = true;
    k.to[axis] = thumbAt(axis, clamp(at));
  };
  const at = (axis: Axis) => () => thumbAt(axis, s.current.to[axis]);
  const release = (axis: Axis) => () => {
    s.current.pin[axis] = false;
  };

  return (
    <>
    <main className="st-stage" inert={away} data-away={away || undefined} data-bars={barLine ? 'line' : undefined} onPointerMove={follow} onPointerDown={follow}>
      <nav>
        <PageStrip
          left={<StripTab href={INSTAGRAM}>photography</StripTab>}
          right={
            <>
              <StripTab href="/preview">work</StripTab>
              <StripTab href="/writings?tab=cases">cases</StripTab>
              <StripTab href="/about">about</StripTab>
            </>
          }
        />
      </nav>
      <header className="st-intro">
        <p className="st-name">
          <SiteLink href="/about" className="transition-colors hover:text-[#2CA152]">
            <LeanLabel>joy s</LeanLabel>
          </SiteLink>
          <span>designer</span>
        </p>
        <p className="st-bio">
          copenhagen based, currently
          <br />
          building creative tools for
          <br />
          video games at tactile games.
        </p>
      </header>
      <div ref={box} className="st-quote" data-mark={mark} style={TUBE}>
        {shape &&
          words(LINES[shape].at(-1)!).map((w, i) => (
            <span
              key={`${shape}-${w}-${i}`}
              ref={(el) => {
                marks.current[i] = el;
              }}
              className="st-mark"
              aria-hidden
            />
          ))}
        {shape &&
          LINES[shape].map((line, i) => (
            <div
              key={`${shape}-${i}`}
              ref={(el) => {
                rows.current[i] = el;
              }}
              className="st-line"
              data-open={open?.startsWith(`${i}-`) || undefined}
            >
              {line.map((p, j) =>
                p === '.' ? (
                  <span key={j} className="st-dot st-plain">
                    .
                  </span>
                ) : typeof p === 'string' ? (
                  <span key={j} className="st-plain">
                    {p}
                  </span>
                ) : (
                  <ChipWord
                    key={j}
                    word={p}
                    widget={picks[p.slot]}
                    refs={(el) => {
                      chips.current[`${i}-${j}`] = el;
                    }}
                    open={open === `${i}-${j}`}
                    byHand={() => s.current.byHand}
                    still={!!reduced}
                    onOpen={() => show(`${i}-${j}`, true)}
                    onPlay={play}
                    onClose={() => !diving.current && s.current.open === `${i}-${j}` && show(null, true)}
                  />
                ),
              )}
            </div>
          ))}
      </div>
      <Bar name="Width" side="left" refs={(el) => void (bars.current.x = el)} at={at('x')} onMove={move('x')} onRelease={release('x')} />
      <Bar name="Line height" side="right" refs={(el) => void (bars.current.y = el)} at={at('y')} onMove={move('y')} onRelease={release('y')} />
    </main>
    {away && <SwingStage game={game} swing={swing} from={small} />}
    </>
  );
}
