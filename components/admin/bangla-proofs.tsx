'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { LabShell } from '@/components/labs/lab-shell';
import { countries as catalogue } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { Toggle, ToggleGroup, Input, InputLabel } from '@/components/graphical';
import {
  BanglaWord,
  names,
  fonts,
  proofs,
  stampFaces,
  type StampWidth,
  type Face,
  type Sample,
} from './bangla-lettering';
import { SouvenirPrint } from './souvenir-prints';

const samples = { BD: 'Bangladesh', JP: 'Japan', IN: 'India' };
const countries = Object.keys(samples) as Sample[];
const colours = { Black: '#191615', Red: '#ae2a1c', Blue: '#193e80' };
const faces = Object.keys(fonts) as Face[];
const typeStyle = (face: Face) => ({ fontFamily: fonts[face], fontWeight: 400, letterSpacing: 0 });
const rule = '1px solid #25201226';

const supported = /^[a-zA-Z0-9 .,'!?:/•০-৯আইকগচজটডঢতদনপবভমযরলশসহয়়াংেী-]+$/u;

// দ্ম is the one conjunct cut for this proof. Avoid showing a split conjunct
// or a fallback font as an example of Padma Pixel.
function hasGlyphs(s: string) {
  return supported.test(s.normalize().replaceAll('দ্ম', 'দ'));
}

const places = [
  { bn: 'ঢাকা', name: 'Dhaka' },
  { bn: 'কলকাতা', name: 'Kolkata' },
  { bn: 'পদ্মা নদী', name: 'Padma River' },
  ...catalogue.filter((c) => hasGlyphs(c.bn) && hasGlyphs(c.name)),
];

function Tester({ value, face }: { value: string; face: Face }) {
  return (
    <div style={{ ...typeStyle(face), containerType: 'inline-size' }}>
      <div
        style={{
          padding: '5%',
          fontSize: 'clamp(28px, 8cqw, 88px)',
          lineHeight: 1.35,
          overflowWrap: 'anywhere',
          minHeight: '2.35em',
          whiteSpace: 'pre-wrap',
        }}
      >
        {hasGlyphs(value) ? value : null}
      </div>
      <div
        style={{
          padding: '3% 5%',
          fontSize: face === 'Padma Box' ? '4.15cqw' : 'clamp(18px, 3.8cqw, 42px)',
          lineHeight: 1.5,
          borderTop: rule,
          overflowWrap: 'anywhere',
        }}
      >
        <div>ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>
        <div>abcdefghijklmnopqrstuvwxyz</div>
        <div lang="bn">আ ই ক গ চ জ ট ড ঢ ত দ ন প ব ভ ম য র ল শ স হ য় দ্ম</div>
        <div>০১২৩৪৫৬৭৮৯ • 0123456789</div>
      </div>
      <div
        className="grid grid-cols-2 md:grid-cols-3"
        style={{
          padding: '3% 5%',
          borderTop: rule,
          fontSize: face === 'Padma Box' ? 'min(4.5cqw, 32px)' : 'clamp(17px, 3.8cqw, 42px)',
          lineHeight: 1.26,
          rowGap: '0.8em',
        }}
      >
        {places.map(({ bn, name }) => (
          <div key={name}>
            <div lang="bn">{bn}</div>
            <div lang="en">{name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TypePair({ code, caps, face }: { code: Sample; caps: boolean; face: Face }) {
  const english = caps ? samples[code].toUpperCase() : samples[code];
  return (
    <svg
      viewBox={face === 'Padma Box' ? '0 0 805 186' : '0 0 640 186'}
      role="img"
      aria-label={names[code] + ' / ' + english}
      style={{ width: '100%', display: 'block', ...typeStyle(face), fontSize: 100 }}
      fill="currentColor"
    >
      <text lang="bn" x="5" y="74">
        {names[code]}
      </text>
      <text lang="en" y="166">
        {english}
      </text>
    </svg>
  );
}

function Comparison({ caps }: { caps: boolean }) {
  return (
    <div className="grid grid-cols-2" style={{ padding: '4% 5%', gap: '4%' }}>
      {faces.map((face) => (
        <div key={face}>
          <h2 className="lab-meta" style={{ color: '#49433d', marginBottom: 'var(--space-m)' }}>
            {face}
          </h2>
          <svg
            viewBox="0 0 442 462"
            style={{ ...typeStyle(face), display: 'block', width: '100%', fontSize: 84 }}
            fill="currentColor"
          >
            <text lang="bn" x="4" y="61">
              জয়
            </text>
            <text y="139">Joy</text>
            <path d="M0 180H442" stroke="#25201226" />
            <text lang="bn" x="4" y="276">
              ভারত
            </text>
            <text y="354">{caps ? 'INDIA' : 'India'}</text>
            <text lang="bn" x="4" y="450" fontSize="48">
              ২০২৬
            </text>
            <text x="202" y="450" fontSize="48">
              2026
            </text>
          </svg>
        </div>
      ))}
    </div>
  );
}

const stampWidths = Object.keys(stampFaces) as StampWidth[];

function StampWidths() {
  return (
    <>
      {stampWidths.map((width, i) => (
        <section key={width} style={{ padding: '3% 5%', borderTop: i ? rule : undefined }}>
          <h2 className="lab-meta" style={{ color: '#49433d', marginBottom: 'var(--space-m)' }}>
            {width}
          </h2>
          <div
            className="grid gap-y-4 sm:grid-cols-2"
            style={{ fontFamily: stampFaces[width], fontWeight: 400, letterSpacing: 0 }}
          >
            {(
              [
                ['ডেনমার্ক', 'DENMARK'],
                ['সুইজারল্যান্ড', 'SWITZERLAND'],
              ] as const
            ).map(([bn, en]) => (
              <svg
                key={en}
                viewBox="0 0 460 114"
                style={{ display: 'block', width: '100%' }}
                fill="currentColor"
              >
                <text lang="bn" y="58" fontSize="58">
                  {bn}
                </text>
                <text y="110" fontSize="34">
                  {en}
                </text>
              </svg>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export function BanglaProofs() {
  const [face, setFace] = useState<Face>('Padma Box');
  const box = face === 'Padma Box';
  const [code, setCode] = useState<Sample>('BD');
  const [ink, setInk] = useState<keyof typeof colours>('Red');
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get('view') === 'widths' ? 'Widths' : 'Paired');
  const widths = mode === 'Widths';
  const paired = mode === 'Paired';
  const comparing = mode === 'Compare';
  const [value, setValue] = useState('জয় / Joy');
  const testing = mode === 'Tester';
  const [letterCase, setLetterCase] = useState('Caps');
  return (
    <LabShell className="stamp-editions">
      <div className="mx-auto max-w-5xl">
        <header
          className="lab-row"
          style={{ justifyContent: 'space-between', marginBottom: 'var(--space-l)' }}
        >
          <h1 className="lab-heading">Padma</h1>
          <ToggleGroup
            aria-label="View"
            style={{ flexWrap: 'wrap' }}
            value={[mode]}
            onValueChange={(v) => {
              if (v[0]) setMode(v[0]);
            }}
          >
            <Toggle value="Paired">Paired</Toggle>
            <Toggle value="Compare">Compare</Toggle>
            <Toggle value="Widths">Stamp widths</Toggle>
            <Toggle value="Bangla">Bangla styles</Toggle>
            <Toggle value="Tester">Try it</Toggle>
          </ToggleGroup>
          <ToggleGroup
            aria-label="Ink"
            value={[ink]}
            onValueChange={(v) => {
              if (v[0]) setInk(v[0] as keyof typeof colours);
            }}
          >
            {Object.keys(colours).map((label) => (
              <Toggle key={label} value={label}>
                {label}
              </Toggle>
            ))}
          </ToggleGroup>
        </header>
        {!widths && (
          <div
            className="lab-row"
            style={{ marginBottom: 'var(--space-m)', justifyContent: 'space-between' }}
          >
            {!comparing && (
              <ToggleGroup
                aria-label="Typeface"
                value={[face]}
                onValueChange={(v) => {
                  if (v[0]) setFace(v[0] as Face);
                }}
              >
                {faces.map((f) => (
                  <Toggle key={f} value={f}>
                    {f}
                  </Toggle>
                ))}
              </ToggleGroup>
            )}
            {testing ? null : paired || comparing ? (
              <ToggleGroup
                aria-label="English case"
                value={[letterCase]}
                onValueChange={(v) => {
                  if (v[0]) setLetterCase(v[0]);
                }}
              >
                <Toggle value="Title case">Title case</Toggle>
                <Toggle value="Caps">Caps</Toggle>
              </ToggleGroup>
            ) : (
              <ToggleGroup
                style={{ flexWrap: 'wrap' }}
                aria-label="Sample country"
                value={[code]}
                onValueChange={(v) => {
                  if (v[0]) setCode(v[0] as Sample);
                }}
              >
                {countries.map((id) => (
                  <Toggle key={id} value={id}>
                    {samples[id]}
                  </Toggle>
                ))}
              </ToggleGroup>
            )}
          </div>
        )}
        {testing && (
          <div style={{ marginBottom: 'var(--space-m)' }}>
            <InputLabel htmlFor="proof">Type in English or Bangla</InputLabel>
            <Input id="proof" value={value} onChange={(event) => setValue(event.target.value)} />
            <p aria-live="polite" className="lab-copy" style={{ marginTop: 'var(--space-xs)' }}>
              {value && !hasGlyphs(value)
                ? 'This sample needs characters outside the proof. Try the letters or names below.'
                : 'The proof supports a selection of Bangla letters and one conjunct, দ্ম.'}
            </p>
          </div>
        )}
        <div
          data-lettering=""
          style={{ background: '#faf8f1', color: colours[ink], borderRadius: 'var(--radius-m)' }}
        >
          {widths ? (
            <StampWidths />
          ) : testing ? (
            <Tester value={value} face={face} />
          ) : comparing ? (
            <Comparison caps={letterCase === 'Caps'} />
          ) : (
            countries.map((country, i) => {
              const current = paired ? country : code;
              const style = paired || i === 0 ? face : proofs[i];
              return (
                <div
                  key={country}
                  className="flex items-center justify-between"
                  style={{ padding: '2% 5%', borderTop: i ? rule : undefined }}
                >
                  <div style={{ width: '70%' }}>
                    {paired ? (
                      <TypePair face={face} code={country} caps={letterCase === 'Caps'} />
                    ) : (
                      <>
                        <h2
                          className="lab-meta"
                          style={{ color: '#49433d', marginBottom: 'var(--space-xs)' }}
                        >
                          0{i + 1}　{style}
                        </h2>
                        <svg
                          role="img"
                          aria-label={names[code]}
                          viewBox={`0 0 ${code === 'BD' ? 560 : code === 'JP' ? 385 : 337} 100`}
                          fill="currentColor"
                          style={{ width: code === 'BD' ? '96%' : code === 'JP' ? '66%' : '58%' }}
                        >
                          <BanglaWord code={code} style={style} />
                        </svg>
                      </>
                    )}
                  </div>
                  <div style={{ width: '22%' }}>
                    <SouvenirPrint code={current} lettering={style} />
                  </div>
                </div>
              );
            })
          )}
          {paired && (
            <div style={{ padding: '3% 5%', borderTop: rule }}>
              <svg
                viewBox="0 0 920 40"
                style={{ display: 'block', width: '100%', ...typeStyle(face), fontSize: box ? 37 : 48 }}
                fill="currentColor"
              >
                <text lang="bn" x="3" y="36">
                  ০১২৩৪৫৬৭৮৯
                </text>
                <text x="335" y="36">
                  0123456789
                </text>
                <text lang="bn" textAnchor="end" x="920" y="36">
                  ২৫/১২/২৬
                </text>
              </svg>
            </div>
          )}
        </div>
        <div className="lab-row" style={{ justifyContent: 'space-between', marginTop: 'var(--space-m)' }}>
          <a href="/admin/stamp-lab/editions" className="underline">
            All stamps
          </a>
          {widths
            ? stampWidths.map((width) => (
                <a
                  key={width}
                  className="underline"
                  download
                  href={`/fonts/${stampFaces[width].replaceAll(' ', '')}-Regular.ttf`}
                >
                  Download {width} (.ttf)
                </a>
              ))
            : (comparing ? faces : [face]).map((f) => (
                <a
                  key={f}
                  href={
                    f === 'Padma Box' ? '/fonts/PadmaBox-Regular.ttf' : '/fonts/PadmaPixelProof-Regular.ttf'
                  }
                  download
                  className="underline"
                >
                  Download {f} (.ttf)
                </a>
              ))}
        </div>
        <p className="lab-copy" style={{ marginTop: 'var(--space-m)' }}>
          {widths
            ? 'All three widths use the same type size. The stamp fonts include English and the Bangla characters and conjuncts used in the souvenir series.'
            : comparing
              ? 'Padma Pixel has proportional spacing. Padma Box gives base letters and numbers equal widths.'
              : paired || testing
                ? `${box ? 'The base letters share a square grid.' : 'Both scripts share a 14-row grid.'} The font includes A–Z, a–z, both sets of numerals and the Bangla letters for ${places.length - 3} country names.`
                : 'Loop and Woodcut are hand-drawn Bangla wordmarks.'}
        </p>
      </div>
    </LabShell>
  );
}
