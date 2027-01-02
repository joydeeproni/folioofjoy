'use client';

import { useEffect, useRef, useState } from 'react';
import { DialStore, useDialKit, type DialConfig } from 'dialkit';
import { SITTING, STANDING } from './bodies';
import { BUILD, type Build } from './figure';

// Every dial the body and the way it moves hang off. What's been changed is kept in
// this browser, so a reload doesn't lose it.

const PANEL = 'Character';
const KEPT = 'shape-lab-dials';
/** Folded at the hips a body's another shape, so sitting and lying down have one of their own. Only the one that's on the stage has its dials out. */
const STANDING_PANEL = 'Standing body';
const SITTING_PANEL = 'Sitting body';
const SEATED = ['Sit', 'Sleep'];

/** What a body's made like, the same dials for each way of holding it. */
const anatomy = (as: Build) =>
  ({
    body: {
      thickness: [BUILD.thick, 30, 80, 1],
      height: [as.height, 0.6, 1.6, 0.01],
      width: [as.body, 0.7, 1.5, 0.01],
      shoulders: [BUILD.shoulders, 0.6, 1.5, 0.01],
      belly: [as.belly, 0, 1, 0.01],
      waistPinch: [as.pinch, -0.2, 0.5, 0.01],
      waistline: [BUILD.waist, 0.3, 2, 0.01],
    },
    backAndChest: {
      shoulderSlope: [BUILD.slope, 0.7, 1.7, 0.01],
      upperBack: [BUILD.upperBack, -1, 1, 0.01],
      upperBackHeight: [BUILD.upperBackAt, 0.4, 1, 0.01],
      lowerBack: [BUILD.lowerBack, -1, 1, 0.01],
      lowerBackHeight: [BUILD.lowerBackAt, 0, 0.6, 0.01],
      chest: [BUILD.chest, -1, 1, 0.01],
    },
    hips: {
      width: [BUILD.hips, -1, 1, 0.01],
      bum: [BUILD.bum, -1, 1, 0.01],
      bumHeight: [BUILD.bumAt, -0.6, 0, 0.01],
      front: [BUILD.frontHip, -1, 1, 0.01],
      thighs: [BUILD.thighs, 0.7, 1.4, 0.01],
      legJoin: [as.hipSoft, 0, 2.5, 0.05],
      waistTilt: [BUILD.tilt, -0.4, 0.4, 0.01],
    },
    arms: {
      thickness: [as.arms, 0.5, 1.8, 0.01],
      length: [as.armLength, 0.7, 1.6, 0.01],
      hands: [as.hands, 0.5, 2.5, 0.01],
      sleeveLength: [as.sleeve, 0, 2.5, 0.01],
    },
    legs: {
      thickness: [as.legs, 0.5, 1.5, 0.01],
      length: [as.legLength, 0.7, 1.6, 0.01],
      taper: [as.taper, -3, 5, 0.1],
    },
  }) satisfies DialConfig;

const DIALS = {
  move: { type: 'select', options: ['Walk', 'Run', 'Jump', 'Dance', 'Wave', 'Stand', 'Sit', 'Sleep'], default: 'Jump' },
  hair: { type: 'select', options: ['Short', 'Bun', 'Ponytail', 'Cap', 'Monitor'], default: 'Bun' },
  sleeves: { type: 'select', options: ['Short', 'None', 'Long'], default: 'Short' },
  useInScenes: true,
  turnAround: [0, 0, 1, 0.01],
  laugh: [0, 0, 1, 0.01],
  playback: {
    speed: [1, 0, 2.5, 0.05],
    framesPerSecond: [60, 6, 60, 1],
  },
  movement: {
    stride: [1, 0, 2, 0.05],
    footLift: [1.25, 0, 2.5, 0.05],
    bounce: [1.25, 0, 2.5, 0.05],
    armSwing: [1.25, 0, 2.5, 0.05],
    lean: [-0.2, -0.5, 0.6, 0.01],
    sway: [1.5, 0, 3, 0.05],
    headBob: [0.6, 0, 3, 0.05],
    followThrough: [1.2, 0, 3, 0.05],
    squash: [1.2, 0, 3, 0.05],
    snap: [0.4, 0, 1, 0.01],
  },
  flexibility: {
    bends: [STANDING.round, 0, 1, 0.05],
    dough: [STANDING.dough, 0, 3, 0.05],
    foldedSize: [BUILD.swell, 0, 2.5, 0.05],
    softJoins: [BUILD.soft, 0, 2, 0.05],
    spine: [BUILD.spine, 0, 3, 0.05],
    wobble: [BUILD.wobble, 0, 1, 0.01],
    wobbleSpeed: [BUILD.wobbleSpeed, 0, 4, 0.05],
  },
  size: [1, 0.5, 1.4, 0.01],
  head: {
    size: [STANDING.head, 10, 42, 1],
    monitorSize: [STANDING.monitor, 1, 6, 0.1],
    hairAmount: [BUILD.hair, 0, 1.8, 0.01],
    neckLength: [STANDING.neck, -0.2, 2, 0.01],
    neckWidth: [STANDING.neckWidth, 0.5, 1.9, 0.01],
  },
  reset: { type: 'action', label: 'Reset' },
} satisfies DialConfig;
const STANDING_DIALS = {
  ...anatomy(STANDING),
  shuffleBody: { type: 'action', label: 'Shuffle body' },
  reset: { type: 'action', label: 'Reset' },
} satisfies DialConfig;
const SITTING_DIALS = {
  slouch: [SITTING.spine, 0, 3, 0.05],
  ...anatomy(SITTING),
  shuffleBody: { type: 'action', label: 'Shuffle body' },
  reset: { type: 'action', label: 'Reset' },
} satisfies DialConfig;

type Values<T> = { [K in keyof T]: T[K] extends number[] ? number : T[K] extends boolean ? boolean : T[K] extends { options: string[] } ? string : T[K] extends { type: 'action' } ? never : Values<T[K]> };
type Dialled = Values<typeof DIALS>;
type Value = number | string | boolean;
type Flat = Record<string, Value>;

type Node = Record<string, unknown>;
const usual = (from: Node, path = ''): [string, Value, [number, number, number]?][] =>
  Object.entries(from).flatMap(([k, v]) => {
    const at = path + k;
    if (Array.isArray(v)) return [[at, v[0], [v[1], v[2], v[3]]] as [string, number, [number, number, number]]];
    if (typeof v === 'boolean') return [[at, v] as [string, boolean]];
    const node = v as Node;
    if (node.type === 'select') return [[at, node.default as string] as [string, string]];
    return node.type ? [] : usual(node, `${at}.`);
  });
type Usual = ReturnType<typeof usual>;
const USUAL = usual(DIALS);
const USUAL_STANDING = usual(STANDING_DIALS);
const USUAL_SITTING = usual(SITTING_DIALS);

const kept = (key: string): Flat => {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? '{}');
  } catch {
    return {};
  }
};
/** The body's dials used to be in with the rest: what was changed there goes to the panel they're in now. */
const sortOut = () => {
  const old = Object.entries(kept(KEPT));
  const body = new Set(USUAL_STANDING.map(([path]) => path));
  const mine = old.filter(([path]) => body.has(path));
  if (!mine.length) return;
  window.localStorage.setItem(`${KEPT}-standing`, JSON.stringify({ ...Object.fromEntries(mine), ...kept(`${KEPT}-standing`) }));
  window.localStorage.setItem(KEPT, JSON.stringify(Object.fromEntries(old.filter(([path]) => !body.has(path)))));
};
const turnTo = (name: string, values: Flat) => {
  const id = DialStore.getPanels().find((q) => q.name === name)?.id;
  if (id) for (const [path, value] of Object.entries(values)) DialStore.updateValue(id, path, value);
};

/** A new body, near enough to the usual one to still be somebody. */
const shuffled = (all: Usual): Flat =>
  Object.fromEntries(
    all.flatMap(([path, was, range]) => {
      if (!range || !/^(body|backAndChest|hips|arms|legs)\./.test(path)) return [];
      const [low, high, step] = range;
      const pull = (Math.random() + Math.random() - 1) * 0.75;
      const value = (was as number) + pull * (pull < 0 ? (was as number) - low : high - (was as number));
      return [[path, Number((Math.round(value / step) * step).toFixed(2))]];
    }),
  );
const acts = (name: string, all: Usual) => ({ onAction: (action: string) => turnTo(name, action === 'reset' ? Object.fromEntries(all.map(([path, was]) => [path, was])) : shuffled(all)) });

/** Puts back what was changed last time, and keeps whatever's changed from now on. */
function useKept(name: string, key: string, all: Usual, values: unknown) {
  const [ready, setReady] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    const known = new Map(all.map(([path, was]) => [path, typeof was]));
    turnTo(name, Object.fromEntries(Object.entries(kept(key)).filter(([path, value]) => typeof value === known.get(path))));
    setReady(true);
  }, [name, key, all]);
  const now = JSON.stringify(values);
  useEffect(() => {
    if (!ready) return;
    // The first time round it's still the usual values: what was kept has only just been put back.
    if (first.current) {
      first.current = false;
      return;
    }
    const read = (path: string) => path.split('.').reduce<unknown>((at, k) => (at as Node)[k], JSON.parse(now));
    const changed = all.filter(([path, was]) => read(path) !== was).map(([path]) => [path, read(path)]);
    if (changed.length) window.localStorage.setItem(key, JSON.stringify(Object.fromEntries(changed)));
    else window.localStorage.removeItem(key);
  }, [now, ready, key, all]);
}

type Anatomy = Values<ReturnType<typeof anatomy>>;
const shaped = (d: Anatomy) => ({
  thick: d.body.thickness,
  body: d.body.width,
  height: d.body.height,
  shoulders: d.body.shoulders,
  belly: d.body.belly,
  pinch: d.body.waistPinch,
  waist: d.body.waistline,
  arms: d.arms.thickness,
  legs: d.legs.thickness,
  hands: d.arms.hands,
  taper: d.legs.taper,
  armLength: d.arms.length,
  legLength: d.legs.length,
  sleeve: d.arms.sleeveLength,
  slope: d.backAndChest.shoulderSlope,
  upperBack: d.backAndChest.upperBack,
  upperBackAt: d.backAndChest.upperBackHeight,
  lowerBack: d.backAndChest.lowerBack,
  lowerBackAt: d.backAndChest.lowerBackHeight,
  chest: d.backAndChest.chest,
  bum: d.hips.bum,
  bumAt: d.hips.bumHeight,
  frontHip: d.hips.front,
  hips: d.hips.width,
  thighs: d.hips.thighs,
  hipSoft: d.hips.legJoin,
  tilt: d.hips.waistTilt,
});

export type Moves = Dialled['movement'];
export type Pace = { speed: number; fps: number };

export function useDials() {
  const d = useDialKit(PANEL, DIALS, acts(PANEL, USUAL)) as unknown as Dialled;
  const stood = useDialKit(STANDING_PANEL, STANDING_DIALS, acts(STANDING_PANEL, USUAL_STANDING)) as unknown as Anatomy;
  const sat = useDialKit(SITTING_PANEL, SITTING_DIALS, acts(SITTING_PANEL, USUAL_SITTING)) as unknown as Anatomy & { slouch: number };
  useEffect(sortOut, []);
  useKept(PANEL, KEPT, USUAL, d);
  useKept(STANDING_PANEL, `${KEPT}-standing`, USUAL_STANDING, stood);
  useKept(SITTING_PANEL, `${KEPT}-sitting`, USUAL_SITTING, sat);

  const build: Build = {
    ...BUILD,
    ...shaped(stood),
    head: d.head.size,
    monitor: d.head.monitorSize,
    neck: d.head.neckLength,
    neckWidth: d.head.neckWidth,
    hair: d.head.hairAmount,
    round: d.flexibility.bends,
    dough: d.flexibility.dough,
    swell: d.flexibility.foldedSize,
    soft: d.flexibility.softJoins,
    spine: d.flexibility.spine,
    wobble: d.flexibility.wobble,
    wobbleSpeed: d.flexibility.wobbleSpeed,
  };
  const seated: Build = { ...build, ...shaped(sat), spine: sat.slouch };

  const sitting = SEATED.includes(d.move);
  return { ...d, build, seated, showing: sitting ? seated : build, sitting, pace: { speed: d.playback.speed, fps: d.playback.framesPerSecond } as Pace };
}
