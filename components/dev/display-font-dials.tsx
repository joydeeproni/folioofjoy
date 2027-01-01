'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useDialKit } from 'dialkit';

// Dev-only dials for every `font-pixel` element outside the hero quote (the
// about / snap! / writings previews, post numbers, drop caps, the About h1).
// Writes CSS vars onto <html>; the matching rules live in app/globals.css.
// Heading-face variants (headings only; see .display-heading in globals.css).
const FACES = {
  'Type of Joy Display': 'display',
  'Type of Joy Chunky': 'chunky',
  'Type of Joy Text': 'text',
  'Type of Joy Mono': 'mono',
} as const;

/** Not in the shape lab: its dials are in the page, and they're about something else. */
export function DisplayFontDials() {
  return usePathname()?.startsWith('/admin/shape-lab') ? null : <Dials />;
}

function Dials() {
  const d = useDialKit('Display font · everywhere', {
    face: { type: 'select' as const, options: Object.keys(FACES), default: 'Type of Joy Display' },
    tracking: [0, -0.15, 0.3, 0.005], // em
    wordSpacing: [0, -0.4, 1, 0.01], // em
    kerning: { type: 'select' as const, options: ['auto', 'normal', 'none'], default: 'auto' },
    overrideLeading: false,
    leading: [1, 0.6, 2, 0.01],
  }) as unknown as {
    face: keyof typeof FACES;
    tracking: number;
    wordSpacing: number;
    kerning: string;
    overrideLeading: boolean;
    leading: number;
  };

  useEffect(() => {
    // Type of Joy Display is the CSS default, so it needs no attribute.
    const face = FACES[d.face] ?? 'display';
    if (face === 'display') document.documentElement.removeAttribute('data-heading-face');
    else document.documentElement.setAttribute('data-heading-face', face);
  }, [d.face]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--pixel-tracking', `${d.tracking}em`);
    root.style.setProperty('--pixel-word-spacing', `${d.wordSpacing}em`);
    root.style.setProperty('--pixel-kerning', d.kerning);
    root.style.setProperty('--pixel-leading', String(d.leading));
    root.toggleAttribute('data-pixel-leading', d.overrideLeading);
  }, [d.tracking, d.wordSpacing, d.kerning, d.overrideLeading, d.leading]);

  return null;
}
