'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleButton } from '@/components/circle-button';
import type { BoardEntry } from '@/lib/swing-game/board';
import { flagEmoji } from '@/lib/swing-game/flag';
import type { Look } from './worlds';
import type { RunResult } from './use-swing-game';

// Players are still mid-tap when time runs out; the buttons ignore input this
// long so a late tap can't fire RETRY or BACK before the score is seen.
const ARM_MS = 700;

const NOTE: Record<RunResult['status'], string> = {
  saving: 'saving…',
  saved: '',
  unsaved: 'couldn’t save',
  unavailable: 'leaderboard unavailable',
};

function Row({ e, look }: { e: BoardEntry; look: Look['end'] }) {
  return (
    <li className={`grid h-10 grid-cols-[2.4em_1.8em_1fr_auto] items-center gap-1 border-b border-current/10 px-1 text-[15px] ${e.you ? 'font-semibold' : ''}`} style={e.you ? { color: look.you } : undefined}>
      <span className="font-mono text-[11px]" style={{ color: e.you ? undefined : look.faint }}>{e.rank}</span>
      <span className="text-xs">{flagEmoji(e.country)}</span>
      <span className="truncate">{e.name}</span>
      <span className="font-mono text-base leading-none tabular-nums">{e.score}</span>
    </li>
  );
}

export function GameResults({ look, sweep, result, left, onRetry, onBack }: { look: Look['end']; /** The bands that come in ahead of the page, from where the one on the swing went. */ sweep: readonly string[]; result: RunResult; /** They flew off to the left. */ left?: boolean; onRetry: () => void; onBack: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    rootRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, []);

  const { score, board, status } = result;
  const me = board?.me ?? null;
  const player = board?.player;
  const note = NOTE[status];

  return (
    <div className="swing-end" data-left={left || undefined}>
    {sweep.map((fill, i) => <div key={fill} aria-hidden className="swing-sweep fixed inset-0 z-[59]" style={{ background: fill, animationDelay: `${i * 70}ms` }} />)}
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Your score"
      className="swing-sweep fixed inset-0 z-[60] flex flex-col items-center overflow-y-auto px-5 py-8"
      style={{ background: look.bg, color: look.text, animationDelay: `${sweep.length * 70}ms` }}
    >
      <p className="sr-only" aria-live="polite">You scored {score} taps.</p>
      {/* my-auto, not justify-center: centred when it fits, scrollable from the top when it doesn't. */}
      <div className="swing-score my-auto w-[min(100%,400px)]">
        <div className="text-center">
          <div className="font-mono text-[72px] leading-none tabular-nums" style={{ color: look.score }}>{score}</div>
          <div className="mt-3.5 text-[15px]">your score</div>
          {player && (
            <div className="mt-2.5 text-base">
              {flagEmoji(player.country)} {player.name}
              {me && ` · #${me.rank} of ${board!.total}`}
            </div>
          )}
          {note && <div className="mt-2 font-mono text-[11px]" style={{ color: look.faint }}>{note}</div>}
        </div>

        {board && (
          <ol className="mt-10">
            {board.top.map((e) => <Row key={e.rank} e={e} look={look} />)}
            {me && me.rank > board.top.length && (
              <>
                <li aria-hidden="true" className="h-[22px] text-center text-xs leading-4" style={{ color: look.faint }}>⋯</li>
                <Row e={me} look={look} />
              </>
            )}
          </ol>
        )}

        <div className="mt-[52px] flex justify-between">
          <CircleButton label="RETRY" arcText="PLAY AGAIN" tone="yellow" size={72} onClick={armed ? onRetry : undefined} />
          <CircleButton label="BACK" arcText="BACK TO HOME" size={72} onClick={armed ? onBack : undefined} />
        </div>
      </div>
    </div>
    </div>
  );
}
