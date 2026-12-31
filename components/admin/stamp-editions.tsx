'use client';

import { memo, useState, type CSSProperties } from 'react';
import { LabShell } from '@/components/labs/lab-shell';
import { Button, Input, InputLabel, Toggle, ToggleGroup } from '@/components/graphical';
import motion from '@/components/about/notebook.module.css';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { catalogue, type Edition } from './world-stamps/catalogue';
import { SmallSouvenir } from './small-souvenir';
import { extent, fitStamp } from '@/lib/guestbook/fit-stamp';
import { SouvenirPrint, souvenirRatio, type Souvenir } from './souvenir-prints';
import { PadmaPrint } from './padma-print';
import { Impression, PixelPrint, pixels, type scenes } from './stamp-scenes';

// Centre, width and angle on the 1000 × 640 proof sheet.
type Size = 'Regular' | 'Small' | 'Compact';
type SouvenirMark = [Souvenir, number, number, number, number, 'souvenir', Size?];
const souvenirs: SouvenirMark[] = [
  ['JP', 149, 158, 242, -6, 'souvenir'],
  ['DK', 386, 138, 189, 3, 'souvenir'],
  ['AU', 622, 110, 190, -5, 'souvenir'],
  ['CH', 856, 155, 222, 6, 'souvenir'],
  ['IN', 145, 462, 224, 3, 'souvenir'],
  ['EG', 382, 361, 186, -4, 'souvenir'],
  ['BR', 620, 318, 185, 6, 'souvenir'],
  ['BD', 852, 431, 243, -4, 'souvenir'],
  ['IT', 385, 540, 165, -8, 'souvenir'],
  ['NL', 618, 526, 180, 4, 'souvenir'],
];
type Print =
  | (typeof souvenirs)[number]
  | [keyof typeof scenes, number, number, number, number, ('seal' | 'pixel')?]
  | [Edition, number, number, number, number, 'padma'];
const prints: Print[] = [
  ['JP', 177, 174, 277, -11],
  ['BD', 500, 151, 313, 5],
  ['DK', 829, 173, 222, 9],
  ['NL', 174, 466, 196, 8],
  ['IN', 470, 455, 205, -6],
  ['FR', 783, 466, 169, 12],
  ['JP', 319, 327, 65, 12, 'seal'],
  ['BD', 641, 319, 83, -10, 'seal'],
  ['FR', 914, 552, 47, -6, 'seal'],
  ['DK', 314, 544, 56, -15, 'seal'],
];
const pixelPrints: Print[] = [
  ['JP', 182, 170, 223, -6, 'pixel'],
  ['BD', 486, 161, 299, 4, 'pixel'],
  ['DK', 810, 166, 182, 8, 'pixel'],
  ['NL', 174, 466, 139, 9, 'pixel'],
  ['IN', 470, 455, 208, -6, 'pixel'],
  ['FR', 783, 466, 161, 12, 'pixel'],
];
const collection: Print[] = [
  ['JP', 195, 188, 296, -13],
  ['DK', 816, 183, 234, 7],
  ['BD', 457, 433, 357, -5],
  ['NL', 416, 123, 94, 8, 'pixel'],
  ['IN', 158, 490, 131, 7, 'pixel'],
  ['FR', 804, 477, 163, -10],
  ['JP', 651, 290, 92, 12, 'pixel'],
  ['BD', 563, 201, 168, 9, 'pixel'],
  ['DK', 283, 337, 66, 3, 'seal'],
  ['BD', 665, 540, 77, 12, 'seal'],
  ['JP', 912, 393, 46, 10, 'seal'],
];
const world: Print[] = catalogue.map(({ code }) => [code, 500, 320, 190, -5, 'padma']);
const padma: Print[] = [['BD', 500, 320, 190, -5, 'padma']];
const sets = {
  Souvenirs: souvenirs,
  World: world,
  Padma: padma,
  Scenic: prints,
  Pixel: pixelPrints,
  Collection: collection,
};
const papers = {
  black: { label: 'Black', stock: '#fffdf7', inks: ['#171512'] },
  cinnabar: { label: 'Red', stock: '#faf6ea', inks: ['#ba3325'] },
  travel: { label: 'Mixed', stock: '#faf6ea', inks: ['#205547', '#ba3325', '#293e72', '#674077'] },
  night: { label: 'Night', stock: '#191919', inks: ['#ef584c', '#48bc77', '#edcf40', '#b091d4'] },
};

function die(code: Souvenir, width: number, angle: number, size: Size) {
  const ratio =
    size === 'Regular'
      ? souvenirRatio(code)
      : size === 'Small'
        ? 106 / 128
        : pixels[code][1] / pixels[code][0];
  return { size, width, ...extent(width, width * ratio, angle) };
}

function diesFor([code, , , width, angle]: SouvenirMark) {
  const symbolRatio = pixels[code][1] / pixels[code][0];
  return [
    die(code, width, angle, 'Regular'),
    die(code, code === 'DK' || code === 'IT' ? 103 : 119, angle, 'Small'),
    die(code, Math.round(58 / Math.sqrt(symbolRatio)), angle, 'Compact'),
  ];
}

function fitSouvenir(next: SouvenirMark, placed: Print[], x: number, y: number): SouvenirMark | null {
  const occupied = placed.flatMap(([code, x, y, width, angle, kind, size]) =>
    kind === 'souvenir' ? [{ x, y, ...die(code, width, angle, size ?? 'Regular') }] : [],
  );
  const target = fitStamp(Math.round(x), Math.round(y), diesFor(next), occupied);
  if (!target) return null;
  return [next[0], target.x, target.y, target.die.width, next[4], 'souvenir', target.die.size];
}

const SouvenirDie = memo(function SouvenirDie({ code, size }: { code: Souvenir; size?: Size }) {
  if (size === 'Compact') return <PixelPrint code={code} />;
  if (size === 'Small') return <SmallSouvenir code={code} />;
  return <SouvenirPrint code={code} />;
});

function inkFor(code: Souvenir, inks: string[]) {
  return inks.length === 2 && !['JP', 'AU', 'EG', 'BD', 'NL'].includes(code) ? inks[1] : inks[0];
}

function SizeSheet({ stock, inks }: { stock: string; inks: string[] }) {
  return (
    <div
      data-sizes=""
      className="grid md:grid-cols-2"
      style={{ background: stock, borderRadius: 'var(--radius-m)', '--stock': stock } as CSSProperties}
    >
      {souvenirs.map((mark) => (
        <div
          key={mark[0]}
          className="flex items-center justify-evenly"
          style={{ color: inkFor(mark[0], inks), aspectRatio: '1.9 / 1', borderBottom: '1px solid #8883' }}
        >
          {diesFor(mark).map(({ size, width }) => (
            <div
              key={size}
              data-size={size}
              style={{ width: `${width / 5.35}%`, transform: `rotate(${mark[4] * 0.55}deg)` }}
            >
              <SouvenirDie code={mark[0]} size={size} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function StampEditions() {
  const [family, setFamily] = useState<keyof typeof sets>('Souvenirs');
  const [paper, setPaper] = useState<keyof typeof papers>('travel');
  const sampling = family === 'Souvenirs';
  const { stock, inks } =
    sampling && paper === 'travel' ? { stock: '#faf8f1', inks: ['#b7281c', '#193e80'] } : papers[paper];
  const [practice, setPractice] = useState(false);
  const [compare, setCompare] = useState(false);
  const [pages, setPages] = useState<Print[][]>([[]]);
  const placed = pages[pages.length - 1];
  const count = pages.reduce((n, page) => n + page.length, 0);
  const [full, setFull] = useState(false);
  const [hover, setHover] = useState<Print | null>(null);
  const sheet = sets[family];
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const showingCatalogue = family === 'World' && selected === null && !practice;
  const detail = ((sampling && selected !== null) || family === 'World' || family === 'Padma') && !practice;
  const next =
    (family === 'World' || sampling) && selected !== null ? sheet[selected] : sheet[count % sheet.length];
  const visible = practice ? placed : detail ? [next] : sheet;
  const matches = catalogue.filter(({ code, country, place }) =>
    [country.name, country.bn, code, place].some((label) =>
      label.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );

  function position(e?: React.MouseEvent<HTMLDivElement>, marks = placed): Print | null {
    const box = e?.currentTarget.getBoundingClientRect();
    const px = e && box ? ((e.clientX - box.left) / box.width) * 1000 : next[1];
    const py = e && box ? ((e.clientY - box.top) / box.height) * 640 : next[2];
    if (next[5] === 'souvenir') return fitSouvenir(next, marks, px, py);
    if (!e) return next;
    const width = next[3];
    // Leave room for the tall arch and the rotated corners at the edges.
    const inset = width * 0.74;
    const x = Math.max(inset, Math.min(1000 - inset, px));
    const y = Math.max(inset, Math.min(640 - inset, py));
    const impression: Print = [...next];
    impression[1] = x;
    impression[2] = y;
    return impression;
  }

  function resetPointer() {
    setHover(null);
    setFull(false);
  }
  function stamp(e?: React.MouseEvent<HTMLDivElement>) {
    const mark = position(e);
    if (mark) setPages([...pages.slice(0, -1), [...placed, mark]]);
    else setPages([...pages, [position(e, []) ?? next]]);
    resetPointer();
  }
  return (
    <LabShell className="stamp-editions">
      <div className="mx-auto max-w-5xl">
        <header
          className="lab-row"
          style={{ justifyContent: 'space-between', marginBottom: 'var(--space-l)' }}
        >
          <h1 className="lab-heading">Station stamps</h1>
          <a className="underline" href="/admin/stamp-lab/editions/bangla">
            Bilingual type
          </a>
          <a className="underline" href="/admin/stamp-lab/editions/review">
            Review 100
          </a>
          <ToggleGroup
            style={{ flexWrap: 'wrap', maxWidth: '100%' }}
            aria-label="Stamp family"
            value={[family]}
            onValueChange={(v) => {
              if (v[0]) {
                setFamily(v[0] as keyof typeof sets);
                setCompare(false);
                setPages([[]]);
                setFull(false);
                setPractice(false);
                setHover(null);
                setSelected(null);
              }
            }}
          >
            {Object.keys(sets).map((key) => (
              <Toggle key={key} value={key}>
                {key}
              </Toggle>
            ))}
          </ToggleGroup>
          <ToggleGroup
            style={{ flexWrap: 'wrap', maxWidth: '100%' }}
            aria-label="Proof colours"
            value={[paper]}
            onValueChange={(v) => {
              if (v[0]) setPaper(v[0] as keyof typeof papers);
            }}
          >
            {Object.entries(papers).map(([key, { label }]) => (
              <Toggle key={key} value={key}>
                {key === 'travel' && detail && family === 'Padma' ? 'Green' : label}
              </Toggle>
            ))}
          </ToggleGroup>
        </header>
        {showingCatalogue ? (
          <>
            <div className="lab-row" style={{ marginBottom: 'var(--space-m)' }}>
              <InputLabel htmlFor="find-stamp">Find a stamp</InputLabel>
              <div style={{ maxWidth: '100%' }}>
                <Input
                  id="find-stamp"
                  value={query}
                  placeholder="Country or place"
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <span className="lab-meta" aria-live="polite">
                {matches.length} of {world.length}
              </span>
            </div>
            {matches.length === 0 ? (
              <p className="lab-copy">No matches. Try another place or a country code.</p>
            ) : (
              <div
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                style={{ background: stock, borderRadius: 'var(--radius-m)' }}
              >
                {matches.map((item) => {
                  const index = catalogue.indexOf(item);
                  return (
                    <button
                      type="button"
                      key={item.code}
                      data-country={item.code}
                      aria-label={`View ${item.country.name} · ${item.place}`}
                      onClick={() => {
                        setSelected(index);
                        window.scrollTo(0, 0);
                      }}
                      className="cursor-pointer hover:opacity-75 focus-visible:outline-2"
                      style={{
                        padding: '8%',
                        color: inks[index % inks.length],
                        contentVisibility: 'auto',
                        aspectRatio: '1',
                      }}
                    >
                      <PadmaPrint code={item.code} />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="lab-row" style={{ marginBottom: 'var(--space-m)' }}>
              {(family === 'World' || (sampling && selected !== null)) && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelected(null);
                      setPractice(false);
                      setHover(null);
                    }}
                  >
                    All stamps
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setSelected(((selected ?? 0) + sheet.length - 1) % sheet.length)}
                  >
                    Previous
                  </Button>
                  <Button variant="outline" onClick={() => setSelected(((selected ?? 0) + 1) % sheet.length)}>
                    Next
                  </Button>
                </>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  setPractice(!practice);
                  setCompare(false);
                  resetPointer();
                }}
              >
                {practice ? 'Show samples' : 'Try stamping'}
              </Button>
              {sampling && !practice && !detail && (
                <>
                  <Button variant="outline" onClick={() => setCompare(!compare)}>
                    {compare ? 'Show samples' : 'Compare sizes'}
                  </Button>
                  <span className="lab-meta">
                    {compare ? 'Regular, small and compact.' : 'Select a stamp to see it up close.'}
                  </span>
                </>
              )}
              {practice && (
                <>
                  <Button
                    variant="outline"
                    disabled={!placed.length}
                    onClick={() => {
                      setPages(
                        placed.length === 1 && pages.length > 1
                          ? pages.slice(0, -1)
                          : [...pages.slice(0, -1), placed.slice(0, -1)],
                      );
                      resetPointer();
                    }}
                  >
                    Undo
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!placed.length}
                    onClick={() => {
                      setPages([[]]);
                      resetPointer();
                    }}
                  >
                    Clear
                  </Button>
                  <span className="lab-meta" aria-live="polite">
                    {sampling && `Sheet ${pages.length} · `}
                    {full
                      ? 'Sheet full. Press to start a new sheet.'
                      : `Press to stamp ${stampFor(next[0])?.name}${sampling ? ' · ' + (hover?.[6] ?? 'Auto size') : ''}. Nothing is saved.`}
                  </span>
                </>
              )}
            </div>
            {compare ? (
              <SizeSheet stock={stock} inks={inks} />
            ) : (
              <div
                data-proof=""
                role={practice ? 'button' : undefined}
                tabIndex={practice ? 0 : undefined}
                aria-label={practice ? `Stamp ${stampFor(next[0])?.name} on the practice sheet` : undefined}
                onPointerMove={(e) => {
                  if (practice && e.pointerType !== 'touch') {
                    const mark = position(e);
                    setFull(mark === null);
                    setHover(mark);
                  }
                }}
                onPointerLeave={resetPointer}
                onClick={(e) => {
                  if (practice) stamp(e.detail === 0 ? undefined : e);
                }}
                onKeyDown={(e) => {
                  if (practice && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    if (!e.repeat) stamp();
                  }
                }}
                style={
                  {
                    '--stock': stock,
                    position: 'relative',
                    cursor: practice ? 'crosshair' : undefined,
                    userSelect: 'none',
                    aspectRatio: detail ? '1' : '1000 / 640',
                    width: detail ? 'min(100%, 70vh, 700px)' : '100%',
                    marginInline: 'auto',
                    backgroundColor: stock,
                    backgroundImage:
                      detail || sampling ? 'none' : 'radial-gradient(#95867140 .85px, transparent .95px)',
                    backgroundSize: '1.85% 2.89%',
                    borderRadius: 'var(--radius-m)',
                  } as CSSProperties
                }
              >
                {(hover ? [...visible, hover] : visible).map(([code, x, y, width, angle, kind, size], i) => (
                  <div
                    data-size={kind === 'souvenir' ? (size ?? 'Regular') : undefined}
                    data-preview={i === visible.length || undefined}
                    key={i === visible.length ? 'ghost' : `${practice}-${pages.length}-${i}`}
                    style={{
                      position: 'absolute',
                      left: detail ? '50%' : `${x / 10}%`,
                      top: detail ? '50%' : `${y / 6.4}%`,
                      width: detail
                        ? kind === 'souvenir' && code === 'DK'
                          ? '61%'
                          : kind === 'souvenir' && code === 'IN'
                            ? '74%'
                            : '89%'
                        : `${width / 10}%`,
                      opacity: i === visible.length ? 0.42 : 1,
                      pointerEvents: 'none',
                      color:
                        kind === 'souvenir'
                          ? inkFor(code, inks)
                          : inks[(detail ? (selected ?? 0) : i) % inks.length],
                      transform: `translate(-50%, -50%) rotate(${detail ? 0 : angle}deg)`,
                    }}
                  >
                    {sampling && !practice && !detail && (
                      <button
                        type="button"
                        className="absolute inset-0 z-10 cursor-zoom-in pointer-events-auto"
                        aria-label={`Enlarge ${stampFor(code)?.name}`}
                        onClick={() => setSelected(i)}
                      />
                    )}
                    <div className={practice && i < placed.length ? motion.impression : undefined}>
                      {kind === 'souvenir' ? (
                        <SouvenirDie code={code} size={size} />
                      ) : kind === 'padma' ? (
                        <PadmaPrint code={code} />
                      ) : kind === 'pixel' ? (
                        <PixelPrint code={code} />
                      ) : (
                        <Impression code={code} seal={kind === 'seal'} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </LabShell>
  );
}
