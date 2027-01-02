'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { BackLink } from '@/components/back-link';
import { PageStrip } from '@/components/page-strip';
import { band as form, FIRST, isSong, type Band, type Song } from '@/lib/lofi';
import { Synth } from './synth';

const KEPT = 'lounge-song';

/** Make your own: the synthesizer, and nothing else on the page. */
export function Make({ onBack }: { onBack: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [song, setSong] = useState<Song>(FIRST);
  const gear = useRef<{ ctx: AudioContext; band: Band } | null>(null);
  const now = useRef(song);
  now.current = song;

  // What was made last time is still there.
  useEffect(() => {
    try {
      const kept: unknown = JSON.parse(window.localStorage.getItem(KEPT) ?? 'null');
      if (isSong(kept)) setSong(kept);
    } catch {
      // Nothing usable: it starts with the usual one.
    }
  }, []);
  const change = useCallback((next: Song) => {
    setSong(next);
    now.current = next;
    if (gear.current?.band.playing) gear.current.band.set(next.knobs);
    try {
      window.localStorage.setItem(KEPT, JSON.stringify(next));
    } catch {
      // It just won't be there next time.
    }
  }, []);

  /** Only from a press or a key: browsers keep quiet until then. */
  const plugIn = useCallback(() => {
    if (!gear.current) {
      const ctx = new AudioContext();
      gear.current = { ctx, band: form(ctx, ctx.destination, () => now.current) };
    }
    if (gear.current.ctx.state !== 'running') void gear.current.ctx.resume();
    return gear.current;
  }, []);
  useEffect(() => () => {
    gear.current?.band.stop();
    void gear.current?.ctx.close();
    gear.current = null;
  }, []);
  const bandNow = useCallback(() => gear.current?.band ?? null, []);

  const toggle = useCallback(() => {
    const { band } = plugIn();
    if (band.playing) band.stop();
    else band.start();
    setPlaying(band.playing);
  }, [plugIn]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.repeat || (e.target as Element).closest?.('button, a, input, [role="slider"]')) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [toggle]);

  return (
    <div className="lg">
      <h1 className="sr-only">Make your own</h1>
      <BackLink strip onBack={onBack} arcText="BACK TO LOUNGE" />
      <PageStrip />
      <div className="lg-middle">
        <Synth song={song} band={bandNow} onChange={change} onPlay={(row) => plugIn().band.play(row)}>
          <button type="button" className="lg-play" onClick={toggle} aria-label={playing ? 'Stop' : 'Play'}>
            {playing ? <Pause fill="currentColor" strokeWidth={0} /> : <Play fill="currentColor" strokeWidth={0} />}
          </button>
        </Synth>
      </div>
    </div>
  );
}
