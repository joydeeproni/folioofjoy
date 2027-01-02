'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { SwingSetHandle } from '../swing-set';
import type { BoardView } from '@/lib/swing-game/board';
import { fetchBoard, fetchTicket, submitScore } from '@/lib/swing-game/client';
import { decay, tapImpulse } from '@/lib/swing-game/energy';
import { RUN_MS, acceptsRunTap, ticketSubmitDelay } from '@/lib/swing-game/rules';

export type GameMode = 'idle' | 'ready' | 'playing' | 'flying' | 'results';
export type RunStatus = 'saving' | 'saved' | 'unsaved' | 'unavailable';
export interface RunResult { score: number; board: BoardView | null; status: RunStatus }
export interface RunState { count: number; startedAt: number; energy: number; energyAt: number }
export interface SwingGame {
  mode: GameMode;
  result: RunResult | null;
  run: RefObject<RunState>;
  /** Opens the game. The clock waits for the first tap. */
  open: () => void;
  onTap: () => void;
  retry: () => void;
  exit: () => void;
}

// idle → open → ready → (first tap) → playing → (10s) → flying → results → retry | exit.
// Taps arrive far faster than React renders, so the live run lives in refs and
// only mode changes go through state.
export function useSwingGame(swing: RefObject<SwingSetHandle | null>): SwingGame {
  const [mode, setMode] = useState<GameMode>('idle');
  const modeRef = useRef<GameMode>('idle');
  const [result, setResult] = useState<RunResult | null>(null);
  const run = useRef<RunState>({ count: 0, startedAt: 0, energy: 0, energyAt: 0 });
  const ticketReq = useRef<Promise<{ ticket: string; arrivedAt: number } | null>>(Promise.resolve(null));
  const boardReq = useRef<Promise<BoardView | null>>(Promise.resolve(null));
  // Bumped on every start/exit so a slow submit from an abandoned run can't
  // overwrite the screen of a newer one.
  const runId = useRef(0);

  const go = useCallback((next: GameMode) => { modeRef.current = next; setMode(next); }, []);

  const open = useCallback(() => {
    runId.current++;
    run.current = { count: 0, startedAt: 0, energy: 0, energyAt: 0 };
    boardReq.current = fetchBoard().catch(() => null);
    swing.current?.rest();
    setResult(null);
    go('ready');
  }, [go, swing]);

  const exit = useCallback(() => {
    runId.current++;
    setResult(null);
    go('idle');
  }, [go]);

  const finish = useCallback(async () => {
    const id = runId.current;
    const score = run.current.count;
    setResult({ score, board: null, status: 'saving' });
    go('flying');
    // The score's on its way to the board while they're on theirs.
    void Promise.race([swing.current?.launch(), new Promise((resolve) => setTimeout(resolve, 3500))]).then(() => {
      if (id === runId.current) go('results');
    });

    let board: BoardView | null = null;
    let status: RunStatus = 'unsaved';
    const ticket = await ticketReq.current;
    if (ticket) {
      const wait = ticketSubmitDelay(ticket.arrivedAt, performance.now());
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      if (id !== runId.current) return;
      try {
        board = await submitScore(ticket.ticket, score);
        status = 'saved';
      } catch {
        // 403 (e.g. the network changed mid-run) or 500 — fall back to the prefetched board.
      }
    }
    board ??= await boardReq.current;
    if (!board) status = 'unavailable';
    if (id === runId.current) setResult({ score, board, status });
  }, [go, swing]);

  const onTap = useCallback(() => {
    const now = performance.now();
    const current = modeRef.current;
    if (current !== 'ready' && current !== 'playing') return;
    const r = run.current;
    if (current === 'ready') {
      r.startedAt = r.energyAt = now;
      ticketReq.current = fetchTicket().then((ticket) => ({ ticket, arrivedAt: performance.now() }), () => null);
      go('playing');
    }
    if (!acceptsRunTap(r.startedAt, now)) return;
    r.energy = tapImpulse(decay(r.energy, (now - r.energyAt) / 1000));
    r.energyAt = now;
    r.count++;
    swing.current?.kick();
  }, [go, swing]);

  // End the run on the first frame past RUN_MS.
  useEffect(() => {
    if (mode !== 'playing') return;
    let frame = requestAnimationFrame(function tick(t) {
      if (t - run.current.startedAt >= RUN_MS) void finish();
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode, finish]);

  // Esc quits (or closes the results); a hidden tab abandons the run, because an
  // early submit would fail the ticket's minimum age anyway.
  useEffect(() => {
    if (mode === 'idle') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') exit(); };
    const onHide = () => { if (document.hidden && modeRef.current === 'playing') exit(); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [mode, exit]);

  return { mode, result, run, open, onTap, retry: open, exit };
}
