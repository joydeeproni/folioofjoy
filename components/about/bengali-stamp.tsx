'use client';

import { useMemo } from 'react';
import { stampBits, stampFor, stampSVG } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { hexFor } from '@/lib/guestbook/types';
import type { Stamp } from '@/lib/guestbook/types';

// The pack has 197 countries. A visitor we couldn't place, or one from a
// territory outside that list, still gets the Bangladesh glyph without a
// country code, so it doesn't claim a country they're not from.
const FALLBACK = 'BD';

interface Art {
  label: string;
  glyph: string;
  glyphBox: { x: number; y: number; w: number; h: number };
}

// Keep the package's pixel paths for the glyph and lettering, but size them
// independently. Some glyphs use only a small part of their 24×24 grid.
function artFor(stamp: Stamp): Art {
  const known = stampFor(stamp.country) !== null;
  const country = known ? stamp.country : FALLBACK;
  const svg = stampSVG(country, {
    frame: 'none',
    tag: known,
    // Season and year of the press, not of today.
    date: new Date(stamp.at),
    title: '',
  });
  const paths = [...svg.matchAll(/<path(?: transform="[^"]*")? d="([^"]*)"\/>/g)];
  const { w, h, bits } = stampBits(country, {
    frame: 'none',
    tag: false,
    season: 'none',
    year: 'none',
  });
  let left = w;
  let top = h;
  let right = 0;
  let bottom = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!bits[y * w + x]) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
    }
  }

  return {
    label: paths[0]?.[1] ?? '',
    // The second path's package transform only centers the 24×24 grid in the
    // original stamp. Its local path coordinates fit the cropped viewBox below.
    glyph: paths[1]?.[1] ?? '',
    glyphBox: right > left
      ? { x: left, y: top, w: right - left, h: bottom - top }
      : { x: 0, y: 0, w, h },
  };
}

export function BengaliStamp({ stamp }: { stamp: Stamp }) {
  const art = useMemo(() => artFor(stamp), [stamp]);

  return (
    <g fill={hexFor(stamp.color)} shapeRendering="crispEdges">
      <svg
        x="4"
        y="2"
        width="92"
        height="62"
        viewBox={`${art.glyphBox.x} ${art.glyphBox.y} ${art.glyphBox.w} ${art.glyphBox.h}`}
      >
        <path d={art.glyph} />
      </svg>
      <svg x="13" y="63" width="74" height="34" viewBox="0 25 28 15">
        <path d={art.label} />
      </svg>
    </g>
  );
}
