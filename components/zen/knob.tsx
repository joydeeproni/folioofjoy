'use client';

import { useRef } from 'react';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A disc inside a disc: the more there is of it, the more you get. Drag up and down. */
export function Knob({ label, value, usual, says, onChange }: { label: string; value: number; /** Where a double press puts it back to. */ usual: number; /** What it reads, if that isn't a percentage. */ says?: string; onChange: (v: number) => void }) {
  const from = useRef<{ y: number; v: number } | null>(null);
  const step = (by: number) => onChange(clamp(Math.round((value + by) * 100) / 100));
  return (
    <div className="lg-knob">
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={says ?? `${Math.round(value * 100)}%`}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = { y: e.clientY, v: value };
        }}
        onPointerMove={(e) => from.current && onChange(clamp(from.current.v + (from.current.y - e.clientY) / 140))}
        onLostPointerCapture={() => (from.current = null)}
        onDoubleClick={() => onChange(usual)}
        onKeyDown={(e) => {
          const by = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 }[e.key];
          if (!by) return;
          e.preventDefault();
          step(by);
        }}
      >
        <i style={{ scale: 0.16 + Math.sqrt(value) * 0.84 }} />
      </div>
      <span aria-hidden>{says ?? label}</span>
    </div>
  );
}
