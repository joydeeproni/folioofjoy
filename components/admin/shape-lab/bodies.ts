import { BUILD, type Build } from './figure';

// The bodies everyone has unless a dial says otherwise. Folded at the hips a body's
// another shape, so there's one for standing and one for sitting.

const HEAD = { head: 12, monitor: 3.2, neck: -0.2, neckWidth: 0.5 };
const FLEX = { round: 0.5, dough: 0.9 };
const LIMBS = { sleeve: 0.9, taper: 5 };
const SHARED = { ...HEAD, ...FLEX, ...LIMBS, body: 0.95, belly: 0.12, hipSoft: 0.75 };

export const STANDING: Build = { ...BUILD, ...SHARED, height: 0.8, pinch: -0.06, arms: 1.57, armLength: 0.79, hands: 0.5, legs: 1.2, legLength: 0.86 };
export const SITTING: Build = { ...BUILD, ...SHARED, height: 0.95, pinch: 0, arms: 1.25, armLength: 0.9, hands: 0.6, legs: 1.1, legLength: 0.9, spine: 0.7 };

/** In a scene the hands and feet are where the picture needs them, so shorter limbs would only be pulled straight: there they keep their bend. */
export const inScene = (b: Build): Build => ({ ...b, armLength: Math.max(1, b.armLength), legLength: Math.max(1, b.legLength) });
