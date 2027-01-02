'use client';

import { useEffect, useRef, type RefObject } from 'react';
import type { SwingSetHandle } from '../swing-set';
import type { RunState } from './use-swing-game';
import { drawEnergyGraph, drawSparkline } from './draw';
import type { Look } from './worlds';
import { decay } from '@/lib/swing-game/energy';
import { RUN_MS } from '@/lib/swing-game/rules';

const COLS = 190;
/** How many frames of swinging the little trace remembers. */
const TRACE = 120;
const LAP = 2 * Math.PI * 4;

// The synth-style readout: count · ♩+taps/s · swing trace · countdown, over an
// energy hill whose x-axis is the 10s timer. Everything updates from one rAF
// loop writing straight to the DOM — no React renders per tap.
export function GameHud({ look, run, swing, waiting }: { look: Look; run: RefObject<RunState>; swing: RefObject<SwingSetHandle | null>; /** For the first tap, which starts the clock. */ waiting: boolean }) {
  const countRef = useRef<HTMLSpanElement>(null);
  const rateRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<SVGCircleElement>(null);
  const graphRef = useRef<HTMLCanvasElement>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const graph = graphRef.current?.getContext('2d');
    const spark = sparkRef.current?.getContext('2d');
    if (!graph || !spark) return;
    const samples: number[] = [];
    const trace: number[] = [];
    let shown = 0;
    let frame = requestAnimationFrame(function tick(t) {
      const r = run.current;
      const progress = waiting ? 0 : Math.min(1, Math.max(0, t - r.startedAt) / RUN_MS);
      const energy = decay(r.energy, (t - r.energyAt) / 1000);
      const head = Math.min(COLS - 1, Math.floor(progress * COLS));
      while (samples.length <= head) samples.push(energy);
      samples[head] = Math.max(samples[head], energy);
      trace.push(swing.current?.angle ?? 0);
      if (trace.length > TRACE) trace.shift();

      drawEnergyGraph(graph, samples, COLS, look);
      drawSparkline(spark, trace, TRACE, look);
      if (countRef.current && r.count !== shown) {
        shown = r.count;
        countRef.current.textContent = String(shown);
        countRef.current.animate([{ scale: 1.5 }, { scale: 1 }], { duration: 180, easing: 'ease-out' });
      }
      if (rateRef.current) rateRef.current.textContent = `♩+${Math.round(energy)}`;
      if (timeRef.current) timeRef.current.textContent = ((1 - progress) * RUN_MS / 1000).toFixed(1);
      clockRef.current?.setAttribute('stroke-dasharray', `${((1 - progress) * LAP).toFixed(2)} ${LAP}`);
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [look, run, swing, waiting]);

  return (
    <div
      aria-hidden="true"
      className="swing-late pointer-events-none fixed left-1/2 top-[calc(5.25rem+var(--sat))] z-[55] w-[min(86vw,380px)] -translate-x-1/2 min-[561px]:top-[calc(1.25rem+var(--sat))]"
    >
      <div className="flex items-center gap-3 whitespace-nowrap font-mono text-[18px] leading-none tabular-nums">
        <span ref={countRef} className="min-w-[2.2ch] origin-left" style={{ color: look.text }}>0</span>
        <span ref={rateRef} className="min-w-[4.2ch]" style={{ color: look.soft }}>♩+0</span>
        <canvas ref={sparkRef} className="h-[22px] w-0 min-w-0 flex-1" />
        <span className="inline-flex items-center gap-[7px]" style={{ color: look.text }}>
          <span ref={timeRef}>10.0</span>
          {/* A disc that's eaten away as the time goes. */}
          <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] -rotate-90">
            <circle cx={9} cy={9} r={9} fill={look.track} />
            <circle ref={clockRef} cx={9} cy={9} r={4} fill="none" stroke="currentColor" strokeWidth={8} />
          </svg>
        </span>
      </div>
      <div className="relative mt-2.5 h-24">
        <canvas ref={graphRef} className="block h-full w-full" />
        {waiting && <p className="absolute inset-x-0 top-6 text-center text-xl" style={{ fontFamily: "'Type of Joy Display', sans-serif" }}>tap as fast as you can</p>}
      </div>
    </div>
  );
}
