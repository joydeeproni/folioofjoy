import type { ComponentType, ReactNode } from 'react';
import { stampFaces, type StampWidth } from '../bangla-lettering';
import { InitialGlyph } from '../world-stamps/initial';

export { at, cut, dot, ink, line, repeat, windows } from '../world-stamps/blocks';
export { InitialGlyph };

export const sans = "'Cabinet Grotesk', 'Arial Black', sans-serif";
// Cuts in the small and compact dies are filled with the paper colour.
export const paper = 'var(--stock)';

export type Regular = readonly [width: number, height: number, Design: ComponentType];
export type Small = ReactNode | { art: ReactNode; bar: true };
export type Compact = readonly [width: number, height: number, Drawing: ComponentType];

// Keep the carved grid intact. Select a die width before setting the type size.
export function stampLabel(label: string, x: number, y: number, size: number, width: StampWidth = 'Regular') {
  return (
    <text
      x={x}
      y={y}
      lang={/[ঀ-৿]/u.test(label) ? 'bn' : 'en'}
      textAnchor="middle"
      style={{ fontFamily: stampFaces[width], fontSize: size, fontWeight: 400, letterSpacing: 0 }}
    >
      {label}
    </text>
  );
}

export function word(
  label: string,
  x: number,
  y: number,
  size: number,
  width: number,
  font = sans,
  adjust: 'spacing' | 'spacingAndGlyphs' = 'spacingAndGlyphs',
) {
  return (
    <text
      x={x}
      y={y}
      textLength={width}
      lengthAdjust={adjust}
      textAnchor="middle"
      style={{ fontFamily: font, fontSize: size, fontWeight: 900 }}
    >
      {label}
    </text>
  );
}

// The Bengali initial on a compact die, centred on (x, y). It prints in ink
// on open paper, or in paper when it sits on an inked block.
export function initial(letter: string, x: number, y: number, size: number, onInk = false) {
  return (
    <g data-letter="" transform={`translate(${x} ${y})`} color={onInk ? paper : undefined}>
      <InitialGlyph name={letter} size={size} />
    </g>
  );
}
