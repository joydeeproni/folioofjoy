'use client';

import { memo, useEffect, useState, type CSSProperties } from 'react';
import { LabShell } from '@/components/labs/lab-shell';
import { Input, InputLabel, Toggle, ToggleGroup } from '@/components/graphical';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { SmallSouvenir } from './small-souvenir';
import { SouvenirPrint, souvenirCodes, souvenirRatio, type Souvenir } from './souvenir-prints';
import { regulars, smalls } from './souvenirs';
import { hundred } from './souvenirs/countries';
import { PixelPrint, pixels } from './stamp-scenes';

type Status = 'approved' | 'redo';
type Review = Record<string, { status?: Status; note?: string }>;
const filters = { all: 'All', open: 'To review', approved: 'Approved', redo: 'Redo' };
const stock = '#faf8f1';
const inks = ['#b7281c', '#193e80'];

// Widths on the 1000-unit page. The first ten keep the widths of their proof sheet.
const proofed: Record<string, number> = {
  JP: 242, DK: 150, AU: 224, CH: 222, IN: 224, EG: 186, BR: 183, BD: 243, IT: 171, NL: 168,
};
function widthsFor(code: Souvenir) {
  const [w, h] = pixels[code as keyof typeof pixels];
  return {
    Regular: (code in regulars ? undefined : proofed[code]) ?? Math.round(Math.sqrt(36000 / souvenirRatio(code))),
    Small: (code === 'DK' || code === 'IT') && !(code in smalls) ? 103 : 119,
    Compact: Math.round(58 / Math.sqrt(h / w)),
  };
}

const Dies = memo(function Dies({ code, large }: { code: Souvenir; large: boolean }) {
  const widths = widthsFor(code);
  return (
    <div
      className="flex items-center justify-evenly"
      style={{ aspectRatio: large ? '2.3 / 1' : '1.9 / 1', padding: '0 2%' }}
    >
      <div data-size="Regular" style={{ width: large ? `${Math.min(40, 36 / Math.sqrt(souvenirRatio(code)))}%` : `${widths.Regular / 5.35}%` }}>
        <SouvenirPrint code={code} />
      </div>
      <div data-size="Small" style={{ width: large ? '27%' : `${widths.Small / 5.35}%` }}>
        <SmallSouvenir code={code} />
      </div>
      <div data-size="Compact" style={{ width: large ? '16%' : `${widths.Compact / 5.35}%` }}>
        <PixelPrint code={code as keyof typeof pixels} />
      </div>
    </div>
  );
});

export function SouvenirReview() {
  const [review, setReview] = useState<Review>({});
  const [filter, setFilter] = useState<keyof typeof filters>('all');
  const [scale, setScale] = useState<'page' | 'large'>('page');
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/admin/souvenir-review')
      .then((r) => r.json())
      .then(setReview)
      .catch(() => setFailed(true));
  }, []);

  function save(code: string, next: { status?: Status; note?: string }) {
    setReview((all) => ({ ...all, [code]: next }));
    fetch('/api/admin/souvenir-review', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, ...next }),
    })
      .then((r) => setFailed(!r.ok))
      .catch(() => setFailed(true));
  }

  const drawn = hundred.filter((code) => souvenirCodes.includes(code) && code in pixels) as Souvenir[];
  const count = (status: Status) => drawn.filter((code) => review[code]?.status === status).length;
  const needle = query.trim().toLowerCase();
  const visible = drawn.filter((code) => {
    const status = review[code]?.status;
    const country = stampFor(code)!;
    return (
      (filter === 'all' || (filter === 'open' ? !status : status === filter)) &&
      [country.name, country.bn, code].some((label) => label.toLowerCase().includes(needle))
    );
  });

  return (
    <LabShell className="stamp-editions">
      <div className="mx-auto max-w-6xl">
        <header className="lab-row" style={{ justifyContent: 'space-between', marginBottom: 'var(--space-m)' }}>
          <h1 className="lab-heading">Souvenir stamps</h1>
          <a className="underline" href="/admin/stamp-lab/editions">
            Station stamps
          </a>
          <ToggleGroup
            aria-label="Review status"
            value={[filter]}
            onValueChange={(v) => v[0] && setFilter(v[0] as keyof typeof filters)}
          >
            {Object.entries(filters).map(([key, label]) => (
              <Toggle key={key} value={key}>
                {label}
              </Toggle>
            ))}
          </ToggleGroup>
          <ToggleGroup
            aria-label="Stamp scale"
            value={[scale]}
            onValueChange={(v) => v[0] && setScale(v[0] as 'page' | 'large')}
          >
            <Toggle value="page">Page size</Toggle>
            <Toggle value="large">Enlarged</Toggle>
          </ToggleGroup>
        </header>
        <div className="lab-row" style={{ marginBottom: 'var(--space-m)' }}>
          <InputLabel htmlFor="find-souvenir">Find a country</InputLabel>
          <div style={{ maxWidth: '100%' }}>
            <Input
              id="find-souvenir"
              value={query}
              placeholder="Country or code"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <span className="lab-meta" aria-live="polite">
            {drawn.length} countries · {count('approved')} approved · {count('redo')} to redo · showing{' '}
            {visible.length}
          </span>
        </div>
        {failed && (
          <p
            role="alert"
            style={{
              position: 'sticky',
              top: 'var(--space-xs)',
              zIndex: 20,
              marginBottom: 'var(--space-m)',
              padding: 'var(--space-s) var(--space-m)',
              borderRadius: 'var(--radius-m)',
              background: '#b7281c',
              color: '#fff',
            }}
          >
            Your last change was not saved. Keep this tab open and tell Claude.
          </p>
        )}
        {visible.length === 0 ? (
          <p className="lab-copy">No stamps match. Try another filter or country.</p>
        ) : (
          <div className={scale === 'large' ? 'grid' : 'grid md:grid-cols-2'} style={{ gap: 'var(--space-s)' }}>
            {visible.map((code) => {
              const country = stampFor(code)!;
              const entry = review[code] ?? {};
              return (
                <section
                  key={code}
                  data-country={code}
                  style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }}
                >
                  <div
                    style={
                      {
                        '--stock': stock,
                        background: stock,
                        color: inks[drawn.indexOf(code) % 2],
                        borderRadius: 'var(--radius-m)',
                      } as CSSProperties
                    }
                  >
                    <Dies code={code} large={scale === 'large'} />
                  </div>
                  <div className="lab-row" style={{ marginTop: 'var(--space-xs)', flexWrap: 'nowrap' }}>
                    <span style={{ flex: 'none', minWidth: '9.5rem' }}>
                      {country.name}
                      <span className="lab-meta" lang="bn" style={{ display: 'block' }}>
                        {code} · {country.bn}
                      </span>
                    </span>
                    <ToggleGroup
                      aria-label={`Verdict for ${country.name}`}
                      value={entry.status ? [entry.status] : []}
                      onValueChange={(v) => save(code, { ...entry, status: v[0] as Status | undefined })}
                    >
                      <Toggle value="approved">Approve</Toggle>
                      <Toggle value="redo">Redo</Toggle>
                    </ToggleGroup>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Input
                        key={entry.note}
                        aria-label={`Note for ${country.name}`}
                        defaultValue={entry.note ?? ''}
                        placeholder="Note"
                        onBlur={(event) => {
                          if (event.target.value.trim() !== (entry.note ?? ''))
                            save(code, { ...entry, note: event.target.value.trim() });
                        }}
                      />
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </LabShell>
  );
}
