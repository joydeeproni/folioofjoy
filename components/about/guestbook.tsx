'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GuestbookStamp, StampDefs } from './guestbook-stamp';
import { Notebook } from './notebook';
import styles from './notebook.module.css';
import { NOTEBOOK_DEFAULTS, STAMP_DEFAULTS, type NotebookDesign, type StampDesign } from '@/lib/guestbook/design';
import { safeStampPosition } from '@/lib/guestbook/layout';
import { dieOf, placeSouvenir } from '@/lib/guestbook/souvenir';
import { playPageTurn, playStamp, wakeSounds } from '@/lib/guestbook/sounds';
import { MAX_PAGES, PAGE_CAPACITY, type Stamp } from '@/lib/guestbook/types';
import type { Greeting } from '@/lib/guestbook/greetings';
import { useIsMobile } from '@/hooks/use-mobile';

const FG = '#EDEAE0';
const MUTED = 'rgba(237,234,224,0.5)';
interface PageData {
  page: number;
  stamps: Stamp[];
  pagesInUse: number;
  full: boolean;
  totalStamps: number;
  firstOpenPage: number | null;
  /** Server-computed: has this visitor already signed this page? */
  mine: boolean;
  preview: Greeting & Pick<Stamp, 'country' | 'color' | 'style' | 'rot'>;
}

async function readSpread(page: number, signal?: AbortSignal): Promise<PageData> {
  const res = await fetch(`/api/guestbook?page=${page}`, { cache: 'no-store', signal });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export function Guestbook({
  stampDesign = STAMP_DEFAULTS,
  notebookDesign = NOTEBOOK_DEFAULTS,
}: {
  stampDesign?: StampDesign;
  notebookDesign?: NotebookDesign;
} = {}) {
  const [data, setData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState<string | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [turning, setTurning] = useState<{ dir: 'next' | 'prev'; target: PageData } | null>(null);
  const page = data?.page ?? 1;
  const totalStamps = data?.totalStamps ?? null;
  const [pendingStamp, setPendingStamp] = useState<Stamp | null>(null);

  const pressing = !!pendingStamp;
  const impression = useRef<HTMLDivElement>(null);

  // Phones get one leaf at a time at full width: the whole spread at phone
  // width left the stamps thumbnail-sized and the paper hard to aim at.
  const isMobile = useIsMobile();
  const [leaf, setLeaf] = useState<'left' | 'right'>('left');

  useEffect(() => {
    const controller = new AbortController();
    readSpread(1, controller.signal).then((first) => {
      setData(first);
      setLoading(false);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setNote('Could not load the guestbook. Try again in a moment.');
      setLoading(false);
    });
    return () => controller.abort();
  }, []);

  const canStamp = !!data && !loading && !turning && !data.mine && !data.full && data.stamps.length < PAGE_CAPACITY && !pressing;

  // Where a press at this point would land. A souvenir also chooses its die
  // here, the same way the server will when it stores the stamp.
  const landing = (x: number, y: number, on: PageData) =>
    on.preview.style === 'souvenir'
      ? placeSouvenir(on.preview.country, x, y, on.preview.rot, on.stamps)
      : safeStampPosition(x, y, on.preview.rot, stampDesign, notebookDesign);

  // Position, size and tilt of a stamp on the spread.
  const frame = (s: Pick<Stamp, 'x' | 'y' | 'rot' | 'style' | 'country' | 'size'>) => {
    const die = s.style === 'souvenir' ? dieOf(s) : null;
    return {
      left: `${s.x * 100}%`,
      top: `${s.y * 100}%`,
      width: die ? `${die.width / 10}%` : `${stampDesign.sizePct}%`,
      aspectRatio: die ? `${die.width} / ${die.height}` : '1',
      transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
    };
  };

  const press = async (x: number, y: number) => {
    if (!canStamp || !data) return;
    setPendingStamp({
      id: 'pending-stamp',
      page,
      ...landing(x, y, data),
      rot: data.preview.rot,
      color: data.preview.color,
      style: data.preview.style,
      country: data.preview.country,
      hello: data.preview.hello,
      place: data.preview.place,
      line: data.preview.line,
      font: data.preview.font,
      at: new Date().toISOString(),
    });
    setHover(null);
    wakeSounds();
    playStamp();
    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ page, x, y }),
      });
      const json = await res.json();

      if (res.status === 201) {
        // Wait for contact and release before replacing the optimistic mark.
        const animations = impression.current?.getAnimations() ?? [];
        await Promise.allSettled(animations.map((animation) => animation.finished));
        setData((d) =>
          d
            ? {
                ...d,
                stamps: [...d.stamps, json.stamp],
                mine: true,
                full: json.full,
                totalStamps: d.totalStamps + 1,
              }
            : d,
        );
        if (json.full && typeof json.nextPage === 'number') {
          turnTo(json.nextPage, json.nextPage > page ? 'next' : 'prev');
        } else {
          setNote(`${json.stamp.line} — pressed.`);
        }
        return;
      }
      if (json.alreadyStamped) {
        setData({ ...data, mine: true });
        setNote('You’ve already signed this page.');
        return;
      }
      if (json.full) {
        setData({ ...data, full: true });
        if (typeof json.nextPage === 'number') {
          turnTo(json.nextPage, json.nextPage > page ? 'next' : 'prev');
        }
        return;
      }
      setNote(json.error ?? 'That didn’t press. Try again.');
    } catch {
      setNote('That didn’t press. Check your connection and try again.');
    } finally {
      setPendingStamp(null);
    }
  };

  // Keep the open spread intact until we have the ink for the reverse
  // of the turning sheet. A failed read leaves the current page usable.
  const turnTo = useCallback(
    async (target: number, dir: 'next' | 'prev') => {
      if (loading || turning || target === page || target < 1 || target > MAX_PAGES) return;
      setLoading(true);
      setHover(null);
      setNote(null);
      try {
        const next = await readSpread(target);
        setTurning({ dir, target: next });
        playPageTurn(notebookDesign.turnDuration);
        setLeaf(dir === 'next' ? 'left' : 'right');
      } catch {
        setNote('Could not turn the page. Try again.');
      } finally {
        setLoading(false);
      }
    },
    [loading, turning, page, notebookDesign.turnDuration],
  );

  const finishTurn = () => {
    if (!turning) return;
    setData(turning.target);
    setTurning(null);
  };

  const maxBrowsablePage = Math.min(
    MAX_PAGES,
    Math.max(data?.pagesInUse ?? 1, data?.firstOpenPage ?? 1, page),
  );
  const turn = useCallback(
    (dir: 'next' | 'prev') => {
      if (turning || pressing || loading) return;
      setHover(null);
      wakeSounds();
      // Single-leaf view: the inner edge slides to the facing leaf; the outer
      // edge turns the page and lands on the leaf you'd read next.
      if (isMobile) {
        if (dir === 'next' && leaf === 'left') return setLeaf('right');
        if (dir === 'prev' && leaf === 'right') return setLeaf('left');
      }
      if (dir === 'next' && page < maxBrowsablePage) {
        turnTo(page + 1, dir);
      }
      if (dir === 'prev' && page > 1) {
        turnTo(page - 1, dir);
      }
    },
    [isMobile, leaf, maxBrowsablePage, page, turnTo, turning, pressing, loading],
  );
  const canTurnPrev = page > 1 || (isMobile && leaf === 'right');
  const canTurnNext = page < maxBrowsablePage || (isMobile && leaf === 'left');

  // Find a usable landing page on first arrival. Ownership now comes directly
  // from the stored stamps, so unlike the old localStorage check it cannot go
  // stale and falsely walk the book. Once a stampable page is found, browsing
  // back to an earlier signed page is left alone.
  const seekingLandingPage = useRef(true);
  const landingPagesSeen = useRef(new Set<number>());
  useEffect(() => {
    if (loading || !data || turning || !seekingLandingPage.current) return;

    if (!data.full && !data.mine) {
      seekingLandingPage.current = false;
      return;
    }

    if (landingPagesSeen.current.has(page)) {
      seekingLandingPage.current = false;
      return;
    }
    const target = data.full ? data.firstOpenPage : Math.min(MAX_PAGES, page + 1);
    if (!target || target === page || landingPagesSeen.current.has(target)) {
      seekingLandingPage.current = false;
      return;
    }

    landingPagesSeen.current.add(page);
    turnTo(target, target > page ? 'next' : 'prev');
  }, [loading, data, turning, page, turnTo]);

  const ink = (stamps: Stamp[]) =>
    stamps.map((s) => {
      // A souvenir was placed with its die in mind; the older square stamps
      // are kept on the paper here.
      const placed =
        s.style === 'souvenir' && dieOf(s)
          ? s
          : { ...s, ...safeStampPosition(s.x, s.y, s.rot, stampDesign, notebookDesign) };
      return (
        <div key={s.id} className="pointer-events-none absolute" style={frame(placed)}>
          <GuestbookStamp stamp={placed} design={stampDesign} />
        </div>
      );
    });

  const ghost: Stamp | null =
    hover && data
      ? {
          id: 'preview',
          page,
          ...landing(hover.x, hover.y, data),
          rot: data.preview.rot,
          color: data.preview.color,
          style: data.preview.style,
          country: data.preview.country,
          hello: data.preview.hello,
          place: data.preview.place,
          line: data.preview.line,
          font: data.preview.font,
          at: new Date().toISOString(),
        }
      : null;

  return (
    <section id="guestbook" className="mt-14 scroll-mt-8 md:mt-20">
      <StampDefs design={stampDesign} />

      <div className="flex items-baseline justify-between gap-4 pb-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em]">Guestbook</h2>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: MUTED }}>
          {totalStamps === null
            ? 'Counting stamps…'
            : `${totalStamps} ${totalStamps === 1 ? 'stamp' : 'stamps'}`}
        </p>
      </div>

      {/* Reserve the invitation's wrapped height so the paper stays put on contact. */}
      <p className="grid max-w-2xl pb-5 font-sans text-base md:text-lg" style={{ color: MUTED }}>
        <span className="col-start-1 row-start-1" style={{ visibility: data?.mine || data?.full ? 'hidden' : undefined }}>
          {data
            ? `Press anywhere to leave your mark. Yours will read “${data.preview.line}”.`
            : 'Press anywhere to leave your mark.'}
        </span>
        {(data?.mine || data?.full) && (
          <span className="col-start-1 row-start-1">
            {data.mine ? 'You’ve signed this page.' : 'This page is full.'}
          </span>
        )}
      </p>

      {/* The notebook */}
      <Notebook
        design={notebookDesign}
        turning={turning?.dir}
        incoming={turning && ink(turning.target.stamps)}
        onTurnEnd={finishTurn}
        cursor={canStamp ? 'crosshair' : 'default'}
        onHover={(p) => canStamp && setHover(p)}
        onPress={(x, y) => void press(x, y)}
        onTurn={(dir) => turn(dir)}
        canTurnPrev={canTurnPrev}
        canTurnNext={canTurnNext}
        view={isMobile ? leaf : 'spread'}
        overlay={
          loading && !data ? (
            <p
              className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[10px] uppercase tracking-[0.2em]"
              style={{ color: MUTED }}
            >
              Opening…
            </p>
          ) : null
        }
      >
        {ink(data?.stamps ?? [])}

        {/* Immediate contact mark. It uses the same server-owned visual identity
            as the eventual stored stamp and is replaced in-place on success. */}
        {pendingStamp && (
          <div className="pointer-events-none absolute" style={frame(pendingStamp)}>
            <div ref={impression} className={styles.impression}>
              <GuestbookStamp stamp={pendingStamp} design={stampDesign} />
            </div>
          </div>
        )}

        {/* Ghost preview under the cursor */}
        {canStamp && ghost && (
          <div className="pointer-events-none absolute" style={frame(ghost)}>
            <GuestbookStamp preview design={stampDesign} stamp={ghost} />
          </div>
        )}

      </Notebook>

      <div
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-4 font-mono text-[10px] uppercase tracking-[0.16em]"
        style={{ color: MUTED }}
      >
        <span>
          Page {page} of {maxBrowsablePage}
        </span>
        <span aria-live="polite">{loading && data ? 'Opening…' : isMobile ? 'Tap the page edges to browse.' : 'Tap or click the page edges to browse.'}</span>
      </div>

      {note && (
        <p aria-live="polite" className="mt-3 font-sans text-sm" style={{ color: FG }}>
          {note}
        </p>
      )}
    </section>
  );
}
