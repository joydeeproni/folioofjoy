'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import { Button, Toggle, ToggleGroup } from '@/components/graphical';
import { LabShell } from '@/components/labs/lab-shell';
import { beats, KITS, kitOf, sound, type KitId } from './drums';
import { UI_WIDGETS, type WidgetId } from './ui-widgets';
import './widget-board.css';

const WORDS = ['life', 'service', 'joy'] as const;
type WordId = (typeof WORDS)[number];
// service is in the quote twice, so it gets two.
const ROOM: Record<WordId, number> = { life: 1, service: 2, joy: 1 };
const ALL = Object.entries(UI_WIDGETS) as [WidgetId, (typeof UI_WIDGETS)[WidgetId]][];

/** Tries the Beats widget's sounds: picking one plays it. */
function Sounds() {
  const { kit, playing, own, desk } = useSyncExternalStore(beats.subscribe, beats.get, beats.get);
  const play = (to: boolean) => {
    sound();
    beats.play(to);
  };
  return (
    <div className="wb-sounds">
      <ToggleGroup
        aria-label="Sound"
        className="wb-kits"
        value={[kit]}
        onValueChange={([id]) => {
          if (id) beats.use(id as KitId);
          play(true);
        }}
      >
        {(Object.keys(KITS) as KitId[]).map((id) => (
          <Toggle key={id} value={id}>
            {kitOf(id).name}
          </Toggle>
        ))}
      </ToggleGroup>
      <div className="wb-play">
        <Button variant="primary" onClick={() => play(!playing)}>
          {playing ? 'Stop' : 'Play'}
        </Button>
        <Button variant="secondary" disabled={!own && desk === beats.desk} onClick={beats.reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

export function WidgetBoard() {
  const { kit } = useSyncExternalStore(beats.subscribe, beats.get, beats.get);
  const still = !!useReducedMotion();
  const [picks, setPicks] = useState<Record<WordId, WidgetId[]>>({ life: ['beats'], service: ['signup', 'desk'], joy: ['swing'] });
  const pick = (word: WordId, id: WidgetId) => setPicks((p) => (p[word].includes(id) ? p : { ...p, [word]: [...p[word], id].slice(-ROOM[word]) }));
  const quote = `/admin/quote-lab/stretch?life=${picks.life[0]}&service=${picks.service[0]}&service2=${picks.service[1]}&joy=${picks.joy[0]}&kit=${kit}`;
  return (
    <LabShell>
      <header className="wb-head">
        <h1 className="lab-title">Quote widgets</h1>
        <Button variant="primary" nativeButton={false} render={<Link href={quote} />}>
          See picks in the quote
        </Button>
      </header>
      <div className="wb-words">
        {WORDS.map((word) => (
          <section key={word} aria-labelledby={`wb-${word}`}>
            <h2 id={`wb-${word}`} className="lab-heading">
              {word}
            </h2>
            {ALL.filter(([, w]) => w.for === word).map(([id, { View, name, note }]) => (
              <article key={id} className="wb-card">
                <View on still={still} />
                <div className="wb-line">
                  <div>
                    <h3>{name}</h3>
                    <p className="lab-copy">{note}</p>
                  </div>
                  <Toggle pressed={picks[word].includes(id)} onPressedChange={() => pick(word, id)} aria-label={`Use ${name} for ${word}`}>
                    {picks[word].includes(id) ? 'Picked' : 'Pick'}
                  </Toggle>
                </div>
                {id === 'beats' && <Sounds />}
              </article>
            ))}
          </section>
        ))}
      </div>
    </LabShell>
  );
}
