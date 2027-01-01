'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type ComponentType, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';
import { LeanLabel } from '@/components/lean-text';
import { SiteLink } from '@/components/site-link';
import { Machine, MachineContext, useMachine, useSnapshot, useStep } from './machine';
import { Celebrate, hopWords, JoyRide } from './fixes';
import { DesignCanvas, Metro, Thermostat } from './pieces';
import { Redesign } from './redesign';
import { SCREENS, type ScreenKey } from './screens';
import './quote-lab.css';

type Token = string | { word: ScreenKey; after?: string };
/** fixes: a problem solved per word (current). screens: the OP-1 set, at ?v=screens. */
type SetId = 'fixes' | 'screens';
type Def = { Screen: ComponentType; ratio: number };
const SETS: Record<SetId, Partial<Record<ScreenKey, Def>>> = {
  // awoke stays plain until it has an idea of its own.
  fixes: {
    saw: { Screen: Redesign, ratio: 2 },
    life: { Screen: Metro, ratio: 2 },
    service: { Screen: Thermostat, ratio: 2 },
    acted: { Screen: DesignCanvas, ratio: 2 },
    joy: { Screen: JoyRide, ratio: 2 },
  },
  screens: SCREENS,
};

const LINKS: Partial<Record<ScreenKey, { href: string; label: string }>> = {
  life: { href: '/about', label: 'About' },
  service: { href: '/preview', label: 'Work' },
  joy: { href: '/about', label: 'About' },
};

// Lines are set by hand so an opening screen can never re-wrap the quote.
const LINES: Record<'wide' | 'tall', Token[][]> = {
  wide: [
    ['I', { word: 'awoke' }, 'and', { word: 'saw' }],
    ['that', { word: 'life' }, 'was', { word: 'service', after: '.' }],
    ['I', { word: 'acted' }, 'and', 'behold,'],
    [{ word: 'service' }, 'was', { word: 'joy', after: '.' }],
  ],
  tall: [
    ['I', { word: 'awoke' }],
    ['and', { word: 'saw' }],
    ['that', { word: 'life' }],
    ['was', { word: 'service', after: '.' }],
    ['I', { word: 'acted' }],
    ['and', 'behold,'],
    [{ word: 'service' }],
    ['was', { word: 'joy', after: '.' }],
  ],
};

/**
 * A word that opens into its screen. The line grows and its neighbours slide
 * out; because the quote is centred, the line's own middle never moves, so the
 * screen opens under the cursor and stays there.
 */
function OpenWord({ k, after, set, open, setOpen }: { k: ScreenKey; after?: string; set: SetId; open: boolean; setOpen: (open: boolean) => void }) {
  const { Screen, ratio } = SETS[set][k]!;
  const link = set === 'screens' ? LINKS[k] : undefined;
  const root = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLButtonElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Kept mounted through the closing animation.
  const [mounted, setMounted] = useState(false);
  const [width, setWidth] = useState<number | null>(null);
  const { bpm } = useSnapshot();
  const m = useMachine();

  useEffect(() => {
    // offsetWidth is in px; keep it in ems so it survives a resize.
    void document.fonts.ready.then(() => {
      const el = word.current;
      if (el) setWidth(el.offsetWidth / parseFloat(getComputedStyle(el).fontSize));
    });
  }, []);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(false), 450);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => () => clearTimeout(closing.current), []);
  // Touch never leaves, so tapping elsewhere closes it.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('pointerdown', down);
    return () => window.removeEventListener('pointerdown', down);
  }, [open, setOpen]);

  const tryOpen = () => setOpen(true);
  // Closed, joy still hops to the tune.
  useStep((_, note) => {
    if (k !== 'joy' || open || !note || m.reduced) return;
    word.current?.animate([{ transform: 'none' }, { transform: `translateY(-${0.03 + note * 0.014}em)` }, { transform: 'none' }], {
      duration: 260,
      easing: 'cubic-bezier(.3,0,.3,1)',
    });
  });

  return (
    <span className="q-word">
      <span
        ref={root}
        className="q-open"
        data-open={open || undefined}
        data-k={k}
        style={{ ['--w' as string]: width ? `${width}em` : 'auto', ['--ratio' as string]: ratio, ['--beat' as string]: `${60 / bpm}s` }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          clearTimeout(closing.current);
          tryOpen();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse' || e.buttons) return;
          closing.current = setTimeout(() => setOpen(false), 260);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) setOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          setOpen(false);
          word.current?.focus();
        }}
      >
        <button ref={word} type="button" className="q-face" aria-expanded={open} aria-label={k} onClick={tryOpen}>
          {k}
        </button>
        {mounted && (
          <span className="q-screen">
            <Screen />
            {link && (
              <SiteLink href={link.href} className="q-tag">
                {link.label}
              </SiteLink>
            )}
          </span>
        )}
      </span>
      {after}
    </span>
  );
}

function Quote({ shape, set, rootRef }: { shape: 'wide' | 'tall'; set: SetId; rootRef: RefObject<HTMLDivElement | null> }) {
  const [open, setOpen] = useState<string | null>(null);
  const touched = useRef(false);
  // Open the first word that can once, to show what the bright words do.
  useEffect(() => {
    const first = LINES[shape].flatMap((line, li) => line.map((t, ti) => (typeof t !== 'string' && SETS[set][t.word] ? `${li}-${ti}` : null))).find(Boolean)!;
    const show = setTimeout(() => !touched.current && setOpen(first), 1100);
    const hide = setTimeout(() => !touched.current && setOpen(null), set === 'fixes' ? 9400 : 4600);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [shape, set]);

  return (
    <div ref={rootRef} className="q-quote" data-shape={shape}>
      {LINES[shape].map((line, li) => (
        <div key={li} className="q-line">
          {line.map((t, ti) => {
            const id = `${li}-${ti}`;
            return (
              <Fragment key={id}>
                {typeof t === 'string' ? (
                  <span className="q-word">{t}</span>
                ) : !SETS[set][t.word] ? (
                  <span className="q-word">
                    {t.word}
                    {t.after}
                  </span>
                ) : (
                  <OpenWord
                    set={set}
                    k={t.word}
                    after={t.after}
                    open={open === id}
                    setOpen={(o) => {
                      touched.current = true;
                      setOpen((cur) => (o ? id : cur === id ? null : cur));
                    }}
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Stage({ set }: { set: SetId }) {
  const m = useMachine();
  const { phase } = useSnapshot();
  const reduced = useReducedMotion();
  const [tall, setTall] = useState<boolean | null>(null);
  const quote = useRef<HTMLDivElement>(null);
  const [joyful, setJoyful] = useState(false);
  const celebrate = useCallback(() => {
    setJoyful(true);
    if (!m.reduced) hopWords(quote);
  }, [m]);

  useEffect(() => {
    m.reduced = !!reduced;
  }, [m, reduced]);
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const read = () => setTall(mq.matches);
    read();
    mq.addEventListener('change', read);
    return () => mq.removeEventListener('change', read);
  }, []);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      m.tick(Math.min(0.1, Math.max(0, t - last) / 1000), t / 1000);
      last = t;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      m.dispose();
    };
  }, [m]);

  return (
    <main className="q-stage" data-phase={set === 'screens' ? phase : undefined} data-set={set} data-joy={joyful || undefined}>
      {/* Stand-in for the homepage's own nav, so the quote is judged in place. */}
      <nav className="q-nav font-sans">
        {['Photography', 'Joy Sengupta', 'Writings'].map((t) => (
          <span key={t}>
            <LeanLabel>{t}</LeanLabel>
          </span>
        ))}
      </nav>
      {tall !== null && (
        <Celebrate.Provider value={celebrate}>
          <Quote key={`${tall}`} shape={tall ? 'tall' : 'wide'} set={set} rootRef={quote} />
        </Celebrate.Provider>
      )}
      <span className="q-foot font-sans">
        <LeanLabel>Preview Work</LeanLabel>
      </span>
    </main>
  );
}

export function QuoteLab() {
  const [machine] = useState(() => new Machine());
  const [set, setSet] = useState<SetId>('fixes');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('v') === 'screens') setSet('screens');
  }, []);
  return (
    <MachineContext.Provider value={machine}>
      <Stage key={set} set={set} />
    </MachineContext.Provider>
  );
}
