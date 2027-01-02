'use client';

import { useState, useSyncExternalStore } from 'react';
import { DialRoot } from 'dialkit';
import { Toggle, ToggleGroup } from '@/components/graphical';
import { LabShell } from '@/components/labs/lab-shell';
import { inScene as bent } from './bodies';
import { Character } from './character';
import { useDials } from './dials';
import { BUILD, Arm, Figure, Head, Leg, Shadow, sizes, type Build, type Look, type Pose } from './figure';
import { PALETTES, type PaletteId } from './palettes';
import { Rules } from './rules';
import { SCENES, Scene } from './scenes';
import { type P } from './shapes';
import { STUDIES } from './studies';
import { SwingGame } from './swing-game';
import { DRESSES, type Dress } from './dresses';
import './shape-lab.css';

/** What's being tried, and can be taken away again one by one. */
const TRIES = { follow: 'Followers', apart: 'Out of step', folds: 'Folds', smear: 'Smears' } as const;
type Try = keyof typeof TRIES;

const p = (x: number, y: number): P => ({ x, y });

/** Joints on a 400 by 400 tile, with the ground at 360. */
const POSES: Record<'stand' | 'sit' | 'jump' | 'handstand' | 'bend' | 'stretch', Pose> = {
  stand: { hip: p(190, 190), neck: p(194, 82), arms: [[p(238, 138), p(292, 112)], [p(246, 124), p(296, 76)]], legs: [[p(172, 258), p(168, 322)], [p(214, 256), p(218, 322)]] },
  sit: { hip: p(140, 331), neck: p(122, 206), arms: [[p(150, 276), p(214, 262)], [p(160, 270), p(226, 250)]], legs: [[p(230, 232), p(262, 322)], [p(238, 318), p(322, 322)]] },
  jump: { hip: p(196, 206), neck: p(214, 96), arms: [[p(266, 88), p(290, 38)], [p(170, 84), p(140, 40)]], legs: [[p(132, 236), p(84, 184)], [p(274, 216), p(300, 290)]] },
  handstand: { hip: p(206, 176), neck: p(200, 282), arms: [[p(262, 284), p(274, 338)], [p(138, 284), p(126, 338)]], legs: [[p(208, 96), p(290, 78)], [p(140, 122), p(78, 92)]], nod: Math.PI },
  bend: { hip: p(150, 176), neck: p(262, 190), arms: [[p(262, 268), p(262, 338)], [p(290, 262), p(296, 338)]], legs: [[p(140, 252), p(140, 322)], [p(176, 250), p(180, 322)]], nod: 0.5 },
  stretch: { hip: p(200, 236), neck: p(214, 124), arms: [[p(262, 120), p(330, 108)], [p(150, 120), p(82, 108)]], legs: [[p(130, 262), p(78, 322)], [p(284, 246), p(292, 322)]] },
};
const CAST: (keyof typeof POSES)[] = ['stand', 'sit', 'jump', 'handstand', 'bend', 'stretch'];

const HEADS: Record<string, Look['head']> = { Short: 'joy', Bun: 'bun', Ponytail: 'joy', Cap: 'cap', Monitor: 'crt' };

const never = () => () => {};
/** Drawn in the browser only: the server's sums come out a hair different. */
export function ShapeLab() {
  return useSyncExternalStore(never, () => true, () => false) ? <Lab /> : null;
}

function Lab() {
  const [dress, setDress] = useState<Dress>(() => {
    const asked = new URLSearchParams(window.location.search).get('colours');
    return asked && asked in DRESSES ? (asked as Dress) : 'ours';
  });
  const [id, setId] = useState<PaletteId>(DRESSES[dress].palette);
  const [edge, setEdge] = useState<'clean' | 'print'>('clean');
  const dials = useDials();
  const [tries, setTries] = useState<Try[]>(['follow', 'apart', 'folds']);
  const [pushes] = useState(() => new Set<() => void>());
  const { pace } = dials;
  const inScene = (b: Build): Build => (dials.useInScenes ? bent(b) : BUILD);
  const build = inScene(dials.build);
  const seated = inScene(dials.seated);
  const palette = PALETTES[id];
  const { joy, friend, day } = palette;
  const rough = edge === 'print' ? 'url(#sl-rough)' : undefined;
  const z = sizes(build);
  const wear = (v: Dress) => {
    setDress(v);
    setId(DRESSES[v].palette);
    window.history.replaceState(null, '', v === 'ours' ? window.location.pathname : `?colours=${v}`);
  };
  const someone: Look = { ...joy, head: HEADS[dials.hair] ?? 'joy', sleeve: dials.sleeves.toLowerCase() as Look['sleeve'], ...(dials.hair === 'Monitor' && { skin: friend.skin }) };
  const looks: Look[] = [
    joy,
    friend,
    { ...joy, head: 'bun', top: friend.top, legs: friend.legs, shoes: friend.shoes },
    { ...joy, head: 'cap', hair: joy.legs, top: friend.legs, legs: friend.top, shoes: joy.shoes },
  ];
  const tried = (b: Build): Build => ({ ...b, ...Object.fromEntries(tries.map((k) => [k, 1])) });
  const headwind = STUDIES.find((q) => q.name === 'Headwind')!;
  const tile = (bg: string, children: React.ReactNode, key?: string) => (
    <svg key={key} viewBox="0 0 400 400" aria-hidden>
      <rect width={400} height={400} fill={bg} />
      <g filter={rough}>{children}</g>
    </svg>
  );
  return (
    <LabShell>
      <svg width={0} height={0} className="absolute" aria-hidden>
        <filter id="sl-rough" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency={0.55} numOctaves={2} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="sl-top">
        <h1 className="lab-title">Shape system</h1>
        {DRESSES[dress].credit && <p>{DRESSES[dress].credit}</p>}
        <ToggleGroup aria-label="Colours" value={[dress]} onValueChange={([v]) => v && wear(v as Dress)}>
          {(Object.keys(DRESSES) as Dress[]).map((k) => (
            <Toggle key={k} value={k}>
              {DRESSES[k].name}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
      <div className="sl-page">
      <div className="sl-stage">
        <Scene
          scene={{ name: dials.move, size: 1200, tall: 675, still: 0.1, draw: (shot) => <Character {...shot} move={dials.move} moves={dials.movement} look={someone} size={dials.size} turned={dials.turnAround} laugh={dials.laugh} tail={dials.hair === 'Ponytail'} sky={day.sky} deep={day.deep} /> }}
          build={dials.showing}
          rough={rough}
          pace={pace}
        />
      </div>
      <aside className="sl-dials" aria-label="Dials" data-body={dials.sitting ? 'sitting' : 'standing'}>
        <DialRoot mode="inline" theme="dark" />
      </aside>
      <div className="lab-stack-xl sl-rest">
        <Rules looks={looks} build={build} seated={seated} sky={day.sky} deep={day.deep} rope={palette.rope ?? palette.frame} />
        <section>
          <div className="sl-top">
            <h2 className="lab-heading">Before and after</h2>
            <ToggleGroup aria-label="What's in the after" className="sl-tries" multiple value={tries} onValueChange={(v) => setTries(v as Try[])}>
              {(Object.keys(TRIES) as Try[]).map((k) => (
                <Toggle key={k} value={k}>
                  {TRIES[k]}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
          <div className="sl-pairs">
            {[false, true].map((on) => (
              <figure key={String(on)}>
                <figcaption className="lab-meta">{on ? 'After' : 'Before'}</figcaption>
                <div className="sl-swing">
                  <SwingGame palette={palette} build={on ? tried(build) : build} seated={on ? tried(seated) : seated} pace={pace} pushes={pushes} />
                </div>
                <Scene scene={headwind} build={on ? tried(build) : build} tint={DRESSES[dress].tint('Headwind')} pace={pace} />
              </figure>
            ))}
          </div>
        </section>
        <section>
          <div className="sl-top">
            <h2 className="lab-heading">Swing</h2>
            <ToggleGroup aria-label="Edges" value={[edge]} onValueChange={([v]) => v && setEdge(v as typeof edge)}>
              <Toggle value="clean">Clean</Toggle>
              <Toggle value="print">Printed</Toggle>
            </ToggleGroup>
          </div>
          <div className="sl-swing">
            <SwingGame palette={palette} build={build} seated={seated} rough={rough} pace={pace} />
          </div>
        </section>
        <section>
          <h2 className="lab-heading">Scenes</h2>
          <div className="sl-scenes">
            {SCENES.map((scene) => (
              <Scene key={scene.name} scene={scene} build={scene.seated ? seated : build} rough={rough} tint={DRESSES[dress].tint(scene.name)} pace={pace} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="lab-heading">Studies after James Curran</h2>
          <div className="sl-row sl-studies">
            {STUDIES.map((study) => (
              <Scene key={study.name} scene={study} build={study.seated ? seated : build} rough={rough} tint={DRESSES[dress].tint(study.name)} pace={pace} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="lab-heading">Colours</h2>
          <div className="sl-colours">
            {(Object.keys(PALETTES) as PaletteId[]).map((k) => (
              <button key={k} type="button" aria-pressed={k === id} onClick={() => setId(k)}>
                <span className="sl-still">
                  <SwingGame palette={PALETTES[k]} build={build} seated={seated} strip paused rough={rough} />
                </span>
                {PALETTES[k].name}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="lab-heading">In the quote</h2>
          <div className="sl-line">
            was
            <div className="sl-chip">
              <SwingGame palette={palette} build={build} seated={seated} strip pace={pace} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="lab-heading">Joints, fat lines, straight cuts</h2>
          <div className="sl-row">
            {tile('#202020', <Figure pose={POSES.stretch} look={joy} build={{ ...build, thick: 5 }} bones plain="#202020" />)}
            {tile('#202020', <Figure pose={POSES.stretch} look={joy} build={build} bones plain="#565656" />)}
            {tile(day.sky, <Figure pose={POSES.stretch} look={joy} build={build} />)}
          </div>
        </section>

        <section>
          <h2 className="lab-heading">Parts</h2>
          <div className="sl-row" style={{ '--n': 6 } as React.CSSProperties}>
            {looks.map((look) => tile(day.sky, <Head look={look} at={p(200, 210)} size={build.head * 4.6} />, look.head))}
            {tile(day.sky, <Arm from={p(120, 110)} elbow={p(330, 120)} hand={p(230, 280)} look={{ ...friend, sleeve: 'short' }} build={{ ...build, thick: build.thick * 1.9, head: build.head * 1.9 }} />)}
            {tile(
              day.sky,
              <Leg from={p(200, -200)} knee={p(200, 0)} ankle={p(200, 210)} width={z.leg * 1.9} drop={z.foot * 1.9} build={build} fill={joy.legs} />,
            )}
          </div>
        </section>

        <section>
          <h2 className="lab-heading">Poses</h2>
          <div className="sl-row">
            {CAST.map((name, i) => tile(day.sky, <><Shadow x={name === 'sit' ? 220 : 200} y={362} w={name === 'sit' ? 330 : 240} lift={name === 'jump' ? 120 : 0} fill={day.deep} /><Figure pose={POSES[name]} look={looks[i % 4]} build={name === 'sit' ? seated : build} /></>, name))}
          </div>
        </section>
      </div>
      </div>
    </LabShell>
  );
}
