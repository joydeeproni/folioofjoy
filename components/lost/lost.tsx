'use client';

import { useEffect, useRef, useState } from 'react';
import { inScene, STANDING } from '@/components/admin/shape-lab/bodies';
import { Sitemap, type Seen } from '@/components/admin/shape-lab/sitemap';
import { LeanLabel } from '@/components/lean-text';
import { SiteLink } from '@/components/site-link';
import './lost.css';

// The 404 page: someone walks in, looks at the sitemap, finds out where they are and
// goes round again. The picture is the page; there's only sand around it.

const BODY = inScene(STANDING);
/** The picture's own square. */
const SIZE = 480;
/** With less motion: he's at the map and the pin has landed. */
const STILL = 5.2;

export function Lost() {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<Seen | null>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    const sizes = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      // Next to the words where there's room, under them where there isn't.
      const tall = w < h * 1.1;
      const unit = tall ? Math.min(w / SIZE, (h * 0.62) / SIZE) : Math.min(h / SIZE, (w * 0.6) / SIZE);
      const [across, down] = [w / unit, h / unit];
      const x0 = tall ? (SIZE - across) / 2 : 0;
      const y0 = tall ? SIZE + 8 - down : (SIZE - down) / 2;
      setSeen({ x0, x1: x0 + across, y0, y1: y0 + down });
    });
    sizes.observe(box.current!);
    return () => sizes.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setT(STILL);
    let last = performance.now();
    let clock = 0;
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      clock += Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      setT(clock);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main className="lost">
      <div ref={box} className="lost-picture" aria-hidden>
        {seen && (
          <svg viewBox={`${seen.x0} ${seen.y0} ${seen.x1 - seen.x0} ${seen.y1 - seen.y0}`}>
            <Sitemap t={t} build={{ ...BODY, t }} seen={seen} />
          </svg>
        )}
      </div>
      <div className="lost-words">
        <p>404</p>
        <h1>This page isn&rsquo;t on the map</h1>
        <SiteLink href="/" className="lost-home transition-colors hover:text-[#2CA152]">
          <LeanLabel>Back home</LeanLabel>
        </SiteLink>
      </div>
    </main>
  );
}
