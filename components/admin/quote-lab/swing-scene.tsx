'use client';

import { useSyncExternalStore } from 'react';
import { inScene, SITTING, STANDING } from '../shape-lab/bodies';
import { worldNow } from '@/components/home/swing-game/worlds';
import { SwingGame } from '../shape-lab/swing-game';

// Two friends and a swing, from the shape system at /admin/shape-lab. Here it only
// ever plays: they push, and every so often they kick the day over into night.

const BODY = inScene(STANDING);
const SEATED = inScene(SITTING);
const never = () => () => {};

export function SwingScene({ on, still }: { on: boolean; still: boolean }) {
  // Drawn in the browser only: the server's sums come out a hair different.
  const here = useSyncExternalStore(never, () => true, () => false);
  return <span className="ui-scene">{here && <SwingGame palette={worldNow().palette} build={BODY} seated={SEATED} strip watch paused={!on || still} />}</span>;
}
