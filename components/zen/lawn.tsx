'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { inScene, SITTING } from '@/components/admin/shape-lab/bodies';
import { DRESSES } from '@/components/admin/shape-lab/dresses';
import { worn } from '@/components/admin/shape-lab/palettes';
import { lazing, Player, TUFT } from '@/components/admin/shape-lab/scenes';

/** What's playing, as the boys hear it: how many beats in, how much they're into it, and the speakers. */
export type Heard = { beats: number; loud: number; thump: number };

const BODY = inScene(SITTING);
const LAWN = '#2a8a4f';
const DARKER = '#22683f';
const LOOK = worn({ ...DRESSES.ink.tint('Three boys in the grass with a tape player'), shade: DARKER });
const TUFTS = [[-1180, 0.7], [-905, 0.5], [-440, 0.6], [680, 0.5], [215, 0.5], [610, 0.62], [800, 0.42], [1120, 0.7]];

/** The boys on the lawn with their tape player, listening to whatever's on. */
export function Lawn({ hear }: { hear: RefObject<(dt: number) => Heard> }) {
  const [{ t, heard }, set] = useState<{ t: number; heard: Heard }>({ t: 0.3, heard: { beats: 0, loud: 0, thump: 0 } });
  const [here, setHere] = useState(false);
  useEffect(() => {
    // Drawn in the browser only: the server's sums come out a hair different.
    setHere(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let [last, t] = [performance.now(), 0.3];
    let raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      t += dt;
      set({ t, heard: hear.current(dt) });
    });
    return () => cancelAnimationFrame(raf);
  }, [hear]);

  const { beats, loud, thump } = heard;
  const boys = here && lazing({ ...BODY, t }, {
    loud,
    tap: Math.abs(Math.cos(Math.PI * beats)) * loud,
    nod: Math.sin(Math.PI * beats) * loud,
    reach: 0,
    twist: 0,
    // Heels go slowly by themselves, and with the music when there is any.
    heel: (off) => Math.sin(Math.PI * 2 * (t * 0.16 + off)) * (1 - loud) + Math.sin(Math.PI * 2 * (beats / 4 + off)) * loud,
  });
  return (
    <div className="lg-lawn" aria-hidden>
      <div className="lg-soil" />
      <svg viewBox="-700 -190 1400 270" style={LOOK}>
        <path d="M-5000 -26H5000V90H-5000Z" fill={LAWN} />
        {TUFTS.map(([x, k], i) => (
          <path key={x} d={TUFT} fill={i % 3 ? LAWN : DARKER} transform={`translate(${x} ${i % 3 ? -24 : 44}) scale(${k}) skewX(${(Math.sin(t * 1.5 + x) * 5).toFixed(1)})`} />
        ))}
        {boys && (
          <>
            {boys.flat({ x: -650, y: 12 })}
            {boys.lounge({ x: 395, y: 18 })}
            <g transform="translate(84 18) scale(0.4)">
              <ellipse cy={2} rx={220} ry={20} fill={DARKER} />
              <Player thump={thump} />
            </g>
            {boys.dial({ x: -210, y: 30 })}
          </>
        )}
      </svg>
    </div>
  );
}
