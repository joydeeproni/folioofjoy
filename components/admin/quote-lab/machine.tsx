'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';

// The quote is one small machine: awoke sets the page's time of day, life sets
// the tempo, service starts it, acted plays it out loud and joy moves to it. Discrete state goes through React; anything that moves
// every frame is read off the machine inside useFrame.

export const STEPS = 8;
export const BPM_MIN = 48;
export const BPM_MAX = 168;

export type Phase = 'night' | 'twilight' | 'day';

type Snapshot = { phase: Phase; minutes: number; bpm: number; on: boolean; sound: boolean; volume: number };
type Frame = (dt: number, now: number) => void;
type Step = (step: number, note: number) => void;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const localHour = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};
const phaseAt = (h: number): Phase => (h < 5.5 || h >= 20.5 ? 'night' : h < 8 || h >= 17.5 ? 'twilight' : 'day');

const TUNE = [3, 0, 4, 5, 0, 4, 6, 0];
// Pentatonic, so any order sounds fine.
const SCALE = [0, 261.63, 311.13, 392, 466.16, 523.25, 622.25];
const WAKE_FROM = 3.5;
const WAKE_SECONDS = 3.4;

export class Machine {
  /** Displayed hour, 0–24. */
  hour = WAKE_FROM;
  /** Beats elapsed; two steps to a beat. */
  beat = 0;
  step = -1;
  /** Seconds of tape wound past the head. */
  tape = 0;
  /** Beat positions of extra heartbeats you tapped in. */
  kicks: number[] = [];
  reduced = false;

  private target: number | null = null;
  private wake = 0;
  private snap: Snapshot = {
    phase: 'night',
    minutes: WAKE_FROM * 60,
    bpm: 84,
    on: false,
    sound: false,
    volume: 0.62,
  };
  private subs = new Set<() => void>();
  private frames = new Set<Frame>();
  private steps = new Set<Step>();
  private audio: AudioContext | null = null;

  subscribe = (fn: () => void) => {
    this.subs.add(fn);
    return () => void this.subs.delete(fn);
  };
  get = () => this.snap;
  onFrame(fn: Frame) {
    this.frames.add(fn);
    return () => void this.frames.delete(fn);
  }
  onStep(fn: Step) {
    this.steps.add(fn);
    return () => void this.steps.delete(fn);
  }
  private set(patch: Partial<Snapshot>) {
    this.snap = { ...this.snap, ...patch };
    this.subs.forEach((f) => f());
  }

  setHour(h: number) {
    this.target = clamp(h, 0, 23.98);
  }
  setBpm(v: number) {
    const bpm = Math.round(clamp(v, BPM_MIN, BPM_MAX));
    if (bpm !== this.snap.bpm) this.set({ bpm });
  }
  kick() {
    this.kicks = [...this.kicks.filter((k) => this.beat - k < 12), this.beat];
  }
  setOn(on: boolean) {
    if (on === this.snap.on) return;
    if (on) {
      // Start from the top of the tune.
      this.beat = Math.ceil(this.beat / 4) * 4 - 0.05;
      this.step = -1;
    }
    this.set({ on, sound: on && this.snap.sound });
  }
  /** The tape's own button: starting it is what allows sound. */
  togglePlay() {
    if (this.snap.on && this.snap.sound) return this.setOn(false);
    this.wakeAudio();
    this.setOn(true);
    this.set({ sound: true });
  }
  scrub(seconds: number) {
    this.tape += seconds;
    this.beat = Math.max(0, this.beat + (seconds * this.snap.bpm) / 60);
  }
  setVolume(v: number) {
    this.set({ volume: clamp(v, 0, 1) });
  }
  /** One note, pressed by hand, so it sounds whether or not the tape is on. */
  pluck(level: number) {
    this.wakeAudio();
    this.play(level);
  }
  /** A note played by the drawing itself: silent until somebody has touched something. */
  ping(level: number) {
    this.play(level);
  }
  private wakeAudio() {
    this.audio ??= new AudioContext();
    void this.audio.resume();
  }
  private play(level: number) {
    const a = this.audio;
    const loud = 0.35 * this.snap.volume;
    if (!a || !level || loud < 0.005) return;
    const t = a.currentTime;
    const osc = a.createOscillator();
    const tick = a.createOscillator();
    const gain = a.createGain();
    osc.type = 'triangle';
    osc.frequency.value = SCALE[level];
    tick.frequency.value = SCALE[level] * 4;
    const tickGain = a.createGain();
    tickGain.gain.setValueAtTime(0.25, t);
    tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(loud, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    tick.connect(tickGain).connect(gain);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    tick.start(t);
    osc.stop(t + 0.52);
    tick.stop(t + 0.52);
  }

  tick(dt: number, now: number) {
    // Page load: a day goes by, from before dawn to the visitor's own time.
    if (this.target !== null) {
      this.hour += (this.target - this.hour) * (1 - Math.exp(-dt * 14));
    } else {
      const local = localHour();
      if (this.reduced || local < WAKE_FROM) this.hour = local;
      else {
        this.wake = Math.min(1, this.wake + dt / WAKE_SECONDS);
        const e = this.wake < 0.5 ? 2 * this.wake ** 2 : 1 - (-2 * this.wake + 2) ** 2 / 2;
        this.hour = WAKE_FROM + (local - WAKE_FROM) * e;
      }
    }
    const minutes = Math.floor(this.hour * 60);
    const phase = phaseAt(this.hour);
    if (minutes !== this.snap.minutes || phase !== this.snap.phase) this.set({ minutes, phase });

    this.beat += (dt * this.snap.bpm) / 60;
    if (this.snap.on) {
      this.tape += dt;
      const step = Math.floor(this.beat * 2) % STEPS;
      if (step !== this.step) {
        this.step = step;
        const note = TUNE[step];
        if (this.snap.sound) this.play(note);
        this.steps.forEach((f) => f(step, note));
      }
    }
    this.frames.forEach((f) => f(dt, now));
  }

  dispose() {
    void this.audio?.close();
    this.audio = null;
  }
}

export const MachineContext = createContext<Machine | null>(null);

export function useMachine() {
  const m = useContext(MachineContext);
  if (!m) throw new Error('useMachine outside MachineContext');
  return m;
}
export function useSnapshot() {
  const m = useMachine();
  return useSyncExternalStore(m.subscribe, m.get, m.get);
}
export function useFrame(fn: Frame) {
  const m = useMachine();
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => m.onFrame((dt, now) => ref.current(dt, now)), [m]);
}
export function useStep(fn: Step) {
  const m = useMachine();
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => m.onStep((s, n) => ref.current(s, n)), [m]);
}
