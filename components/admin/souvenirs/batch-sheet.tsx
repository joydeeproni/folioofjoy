import type { CSSProperties } from 'react';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { CompactFrame, RegularFrame, SmallFrame } from './frames';
import type { Compact, Regular, Small } from './kit';

export type Batch = {
  regular: Record<string, Regular>;
  small: Record<string, Small>;
  compact: Record<string, Compact>;
};

const inks = ['#b7281c', '#193e80'];

// Regular, small and compact dies at the widths they take on a page.
export function regularWidth(width: number, height: number) {
  return Math.round(Math.sqrt((36000 * width) / height));
}
export function compactWidth(width: number, height: number) {
  return Math.round(58 / Math.sqrt(height / width));
}

export function Die({ batch, code, size }: { batch: Batch; code: string; size: 'Regular' | 'Small' | 'Compact' }) {
  if (size === 'Regular') {
    const entry = batch.regular[code];
    if (!entry) return null;
    const [width, height, Design] = entry;
    return (
      <RegularFrame width={width} height={height} label={stampFor(code)?.name}>
        <Design />
      </RegularFrame>
    );
  }
  if (size === 'Small') {
    const entry = batch.small[code];
    if (!entry) return null;
    const split = typeof entry === 'object' && entry !== null && 'bar' in entry;
    return (
      <SmallFrame code={code} bar={split}>
        {split ? entry.art : entry}
      </SmallFrame>
    );
  }
  const entry = batch.compact[code];
  if (!entry) return null;
  const [width, height, Drawing] = entry;
  return (
    <CompactFrame code={code} width={width} height={height}>
      <Drawing />
    </CompactFrame>
  );
}

// Working proof for one batch: each country large, then at page size.
export function BatchSheet({ batch }: { batch: Batch }) {
  const codes = [...new Set([...Object.keys(batch.regular), ...Object.keys(batch.small), ...Object.keys(batch.compact)])];
  return (
    <main style={{ '--stock': '#faf8f1', background: '#faf8f1', padding: 24, minHeight: '100vh' } as CSSProperties}>
      {codes.length === 0 && <p>Nothing drawn in this batch yet.</p>}
      {codes.map((code, i) => {
        const [w, h] = batch.regular[code] ?? [200, 200];
        const [cw, ch] = batch.compact[code] ?? [60, 60];
        const page = { Regular: regularWidth(w, h), Small: 119, Compact: compactWidth(cw, ch) };
        return (
          <section
            key={code}
            data-code={code}
            style={{ color: inks[i % 2], padding: '20px 16px', borderBottom: '1px solid #8883', width: 1180 }}
          >
            <p style={{ font: '14px/1 system-ui', color: '#555', margin: '0 0 14px' }}>
              {code} · {stampFor(code)?.name} · {stampFor(code)?.bn}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
              <div data-size="Regular" style={{ width: 420 }}>
                <Die batch={batch} code={code} size="Regular" />
              </div>
              <div data-size="Small" style={{ width: 300 }}>
                <Die batch={batch} code={code} size="Small" />
              </div>
              <div data-size="Compact" style={{ width: 190 }}>
                <Die batch={batch} code={code} size="Compact" />
              </div>
              <div data-page="" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {(['Regular', 'Small', 'Compact'] as const).map((size) => (
                  <div key={size} style={{ width: page[size] * 0.62 }}>
                    <Die batch={batch} code={code} size={size} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </main>
  );
}
