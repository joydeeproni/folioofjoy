'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { X } from 'lucide-react';
import { useAudio } from '@/lib/audio-context';
import { countsAsKeyTap, countsAsPointerTap, isAssistiveClick } from '@/lib/swing-game/rules';
import { SwingSet, type SwingSetHandle } from '../swing-set';
import { GameHud } from './game-hud';
import { GameResults } from './game-results';
import type { SwingGame } from './use-swing-game';
import './swing-stage.css';

/** The tap game over the whole page, grown out of the picture in the quote. Anywhere you tap counts. */
export function SwingStage({ game, swing, from }: { /** The picture it grows out of, if it's there. */ from?: () => SVGSVGElement | null; game: SwingGame; swing: RefObject<SwingSetHandle | null> }) {
  const { setPlayerVisible } = useAudio();
  const pad = useRef<HTMLButtonElement>(null);
  const { mode, result, run, onTap, exit, retry } = game;
  const playing = mode === 'ready' || mode === 'playing';

  // The cassette would be in the way of a thumb.
  useEffect(() => {
    setPlayerVisible(false);
    return () => setPlayerVisible(true);
  }, [setPlayerVisible]);
  useEffect(() => {
    if (playing) pad.current?.focus({ preventScroll: true });
  }, [playing]);

  return (
    // Over the strip (401), under the first-load cover (500).
    <div className="fixed inset-0 z-[402] touch-manipulation select-none overflow-hidden text-[#261c4a] [-webkit-touch-callout:none]">
      <button
        ref={pad}
        type="button"
        inert={!playing}
        aria-label="Push the swing"
        // The press itself counts, so there's no wait for a click. Screen readers and
        // voice control send only a click (detail 0), so that counts too.
        onPointerDown={(e) => { if (countsAsPointerTap(e)) onTap(); }}
        onClick={(e) => { if (isAssistiveClick(e)) onTap(); }}
        onKeyDown={(e) => { if (countsAsKeyTap(e)) { e.preventDefault(); onTap(); } }}
        // Space would otherwise fire a click on release and count twice.
        onKeyUp={(e) => { if (e.key === ' ') e.preventDefault(); }}
        className="swing-pad absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0 outline-none"
      >
        <SwingSet ref={swing} className="swing-art" from={from} />
      </button>
      {mode !== 'results' && (
        <div className="contents">
          <GameHud run={run} swing={swing} waiting={mode === 'ready'} />
          <button
            type="button"
            onClick={exit}
            aria-label="Quit game"
            className="fixed right-[calc(0.75rem+var(--sar))] top-[calc(0.5rem+var(--sat))] z-[56] grid size-11 cursor-pointer place-items-center border-0 bg-transparent text-[#261c4a]/60 hover:text-[#261c4a] swing-late"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
      )}
      {mode === 'results' && result && <GameResults result={result} left={swing.current?.way === -1} onRetry={retry} onBack={exit} />}
    </div>
  );
}
