'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { LeanLabel } from '@/components/lean-text';
import { SiteLink } from '@/components/site-link';
import './page-strip.css';

// The grey strip across the top of a page. The page itself is a black sheet
// tucked under it, rounded at the corners. One height everywhere (--strip), so
// it never jumps between pages. Only white lines are in the strip itself, with
// their words hanging below on the black: a short one for somewhere to go
// (StripTab), a taller one for what's on (StripPicker).

const PRESSABLE = 'strip-tab transition-colors hover:text-[#2CA152]';

export function PageStrip({ left, right, over, children }: { left?: ReactNode; right?: ReactNode; /** The page scrolls under it, so the words need black behind them. */ over?: boolean; children?: ReactNode }) {
  return (
    <div className="strip" data-over={over || undefined}>
      <div className="strip-side">{left}</div>
      {children}
      <div className="strip-side">{right}</div>
    </div>
  );
}

/** A link in the strip. Elsewhere on the web opens in a new tab. */
export function StripTab({ href, children }: { href: string; children: string }) {
  const label = <LeanLabel>{children}</LeanLabel>;
  return href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={PRESSABLE}>
      {label}
    </a>
  ) : (
    <SiteLink href={href} className={PRESSABLE}>
      {label}
    </SiteLink>
  );
}

type PickerProps<V extends string> = {
  items: readonly { value: V; label: string }[];
  value: V;
  onValueChange: (value: V) => void;
  'aria-label': string;
};

/** Picks one of a few. Where they don't all fit, the one that's on slides to the middle. */
export function StripPicker<V extends string>({ items, value, onValueChange, ...rest }: PickerProps<V>) {
  const scroller = useRef<HTMLDivElement>(null);
  const settled = useRef(false);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!on) return;
      const middle = on.offsetLeft + on.offsetWidth / 2;
      const still = !settled.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: middle - el.clientWidth / 2, behavior: still ? 'auto' : 'smooth' });
    };
    place();
    settled.current = true;
    // Its words change width when the font lands.
    const sizes = new ResizeObserver(place);
    sizes.observe(el);
    for (const b of el.querySelectorAll('button')) sizes.observe(b);
    return () => sizes.disconnect();
  }, [value, items]);

  return (
    <div ref={scroller} role="group" className="strip-picker" {...rest}>
      {items.map((it) => (
        <button key={it.value} type="button" aria-pressed={it.value === value} onClick={() => onValueChange(it.value)} className={PRESSABLE}>
          <LeanLabel>{it.label.toLowerCase()}</LeanLabel>
        </button>
      ))}
    </div>
  );
}
