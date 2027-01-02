// How the swing in the tap game moves. Taps make heat, and heat makes everything bigger:
// wider, faster, and past enough of it, right over the top and round again.

/** The pull of gravity, as a pendulum's own rate squared: 3.6 seconds there and back when it's barely moving. */
const PULL = (2 * Math.PI / 3.6) ** 2;
/** How long a tap counts towards how fast you're tapping. */
const TAU = 0.5;
/** Going over the top takes this much, where hanging still is 0. */
const OVER = 2;

export interface Ride {
  /** Round from hanging straight down, -π to π. Forwards is up to the right. */
  a: number;
  v: number;
  /** Taps a second, lately. */
  rate: number;
  taps: number;
  /** 0 is left alone, 1 is going mad. */
  heat: number;
  /** Times round. */
  loops: number;
}
export const newRide = (): Ride => ({ a: -0.1, v: 0.4, rate: 0, taps: 0, heat: 0, loops: 0 });

/** How hot it gets, for tapping this fast and having tapped this much. */
export const heatOf = (rate: number, taps: number) => Math.min(1.2, rate / 11.5 + Math.min(1, taps / 60) * 0.25);
/** How much swinging that's worth: 0 hangs still, 2 is as good as upside down. */
export const swingOf = (heat: number) => 0.03 + 2.9 * heat ** 1.6;
const energy = (r: Ride) => r.v * r.v / 2 / PULL + 1 - Math.cos(r.a);
/** How far it swings out to either side. Half a turn means it goes all the way round. */
export const widthOf = (r: Ride) => Math.acos(Math.max(-1, 1 - Math.min(OVER, energy(r))));
/** How many times quicker than a real one it runs. */
export const paceOf = (heat: number) => 1 + 1.5 * heat;

export function tap(r: Ride) {
  r.taps++;
  r.rate += 1 / TAU;
  // Every tap is a shove the way it's already going, so you feel each one.
  const way = Math.sign(r.v) || 1;
  if (energy(r) < swingOf(Math.max(r.heat, 0.25)) * 1.15) r.v += way * (0.16 + 0.3 * r.heat);
}

/** Going up and outwards, and quick enough to let go and fly. Until they are, each call helps them along. */
export function ready(r: Ride, seconds: number) {
  const way = Math.sign(r.v) || 1;
  const out = r.a * way;
  const round = energy(r) >= OVER;
  if (out > 0.55 && out < 1.3 && (way > 0 || round)) return true;
  if (way > 0 && out < 0.55 && energy(r) < 1.2) r.v += 14 * seconds;
  // Hardly moving, there'd be a long wait for them to come back.
  if (way < 0 && !round) r.v -= Math.sin(r.a) * 6 * seconds;
  return false;
}

export function advance(r: Ride, seconds: number) {
  const steps = Math.max(1, Math.ceil(seconds * 240));
  const dt = seconds / steps;
  for (let i = 0; i < steps; i++) {
    r.rate *= Math.exp(-dt / TAU);
    const to = r.rate > 0.3 ? heatOf(r.rate, r.taps) : 0;
    r.heat += (to - r.heat) * (1 - Math.exp(-dt / (to > r.heat ? 0.35 : 0.9)));
    const t = dt * paceOf(r.heat);
    const push = (1.4 + 4 * r.heat) * Math.max(-1, 1 - energy(r) / swingOf(r.heat));
    r.v += (-PULL * Math.sin(r.a) + push * r.v) * t;
    // Stuck dead still, nothing would ever push it.
    if (Math.abs(r.v) < 0.02 && Math.abs(r.a) < 0.02) r.v = 0.05;
    r.a += r.v * t;
    if (Math.abs(r.a) > Math.PI) {
      r.a -= Math.sign(r.a) * 2 * Math.PI;
      r.loops++;
    }
  }
}
