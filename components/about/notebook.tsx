'use client';

import { forwardRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import styles from './notebook.module.css';
import { NOTEBOOK_DEFAULTS, type NotebookDesign } from '@/lib/guestbook/design';

// An open notebook spread — two black dotted leaves meeting at a spine, with
// page-edge stacks and a shadow under the book.
//
// WHY THE SPREAD IS NOT `preserve-3d`
//
// The obvious build is a preserve-3d spread so the leaves are real planes in
// space. Don't: it silently eats the ink. Each leaf is rotated a few degrees
// about the fold, so at 3.5° its outer edge sits ~30px off the z=0 plane, and any
// sibling layer above it — the stamps, the hover affordance, the turning page —
// loses the 3D depth test wherever the paper is nearer the viewer than that
// layer. The stamps survived only within ~16px of the fold: measured as ink
// landing in just the two centre bands of ten sampled across the spread, then
// spreading across all ten the moment the context was flattened.
//
// Flattening costs nothing here. The leaves still render their rotation, they
// just can't interpenetrate their siblings, so ordinary paint order applies and
// the ink stays on top. The depth cue was never coming from real 3D anyway — it's
// the gutter gradient, the rounded outer corners, the page stack and the contact
// shadow doing that work.

type Side = 'left' | 'right';

function Leaf({ side, design }: {
  side: Side;
  design: NotebookDesign;
}) {
  const {
    cornerRadius, pageColor, gutterWidth, gutterDark, spineHighlight, leafRotY,
    dotPitch, dotRadius, dotOpacity,
  } = design;
  const left = side === 'left';
  const radius = `${cornerRadius}px`;

  return (
    <div
      className={styles.leaf}
      style={{
        '--out': left ? 'left' : 'right',
        '--gutter': `${gutterWidth}%`,
        '--shade': gutterDark,
        '--glint': spineHighlight,
        backgroundColor: pageColor,
        backgroundImage: `radial-gradient(circle, rgba(237,234,224,${dotOpacity}) ${dotRadius * 0.6}px, transparent ${dotRadius + 0.5}px)`,
        backgroundSize: `${dotPitch}px ${dotPitch}px`,
        borderRadius: left ? `${radius} 0 0 ${radius}` : `0 ${radius} ${radius} 0`,
        transform: `rotateY(${left ? -leafRotY : leafRotY}deg)`,
        transformOrigin: left ? 'right center' : 'left center',
      } as CSSProperties}
    />
  );
}

// Clip in spread coordinates so a mark through the fold splits between faces.
function HalfInk({ side, children }: { side: Side; children: ReactNode }) {
  return (
    <div className="absolute inset-y-0 w-[200%]" style={{ [side]: 0 }}>
      {children}
    </div>
  );
}

// THE TURNING SHEET
//
// One number, --turn, runs from 0 to 1 and everything else follows from it:
// the bend of the paper, the light on it and the shadow it throws.
//
// The sheet is a chain of narrow strips, each hinged to the one before. Every
// strip runs the same eased swing from 0° to 180°, but the ones nearer the
// spine start later, so the free edge leads: the page peels up from its outer
// edge, arches over, and its outer edge lies down first.
const LAG = 0.24;
const swing = (i: number, n: number) => {
  const delay = LAG * (1 - i / (n - 1));
  return `90deg * (1 - cos(clamp(0, (var(--turn) - ${delay.toFixed(3)}) / ${1 - LAG}, 1) * 180deg))`;
};

function Sheet({ strips, front, back, design, children, incoming }: {
  strips: number;
  front: Side;
  back: Side;
  design: NotebookDesign;
  children: ReactNode;
  incoming: ReactNode;
}) {
  let chain: ReactNode = null;
  for (let i = strips - 1; i >= 0; i--) {
    const own = swing(i, strips);
    const inner = i ? `(${swing(i - 1, strips)} + ${own}) / 2` : own;
    const outer = i < strips - 1 ? `(${own} + ${swing(i + 1, strips)}) / 2` : own;
    const page = (side: Side, ink: ReactNode) => (
      // The whole leaf, slid so this strip shows its own slice of it.
      <div
        className="absolute inset-y-0 flex"
        style={{ width: `${strips * 100}%`, [side === front ? back : front]: `${-i * 100}%` }}
      >
        <Leaf side={side} design={design} />
        <HalfInk side={side}>{ink}</HalfInk>
      </div>
    );
    chain = (
      <div
        className={styles.strip}
        style={{
          [back]: i ? '100%' : '50%',
          width: i ? '100%' : `${50 / strips}%`,
          transformOrigin: `${back} center`,
          rotate: `y calc(var(--sign) * (${own} - ${i ? swing(i - 1, strips) : '0deg'}))`,
          '--ai': `calc(${inner})`,
          '--ao': `calc(${outer})`,
        } as CSSProperties}
      >
        <div className={styles.face} style={{ '--f': 1, '--outward': front } as CSSProperties}>
          {page(front, children)}
        </div>
        <div
          className={styles.face}
          style={{ transform: 'rotateY(180deg)', '--f': -1, '--outward': back } as CSSProperties}
        >
          {page(back, incoming)}
        </div>
        {chain}
      </div>
    );
  }
  return chain;
}

export const Notebook = forwardRef<
  HTMLDivElement,
  {
    design?: NotebookDesign;
    /** The ink layer, positioned in one 0–1 space across the whole spread. */
    children?: ReactNode;
    /** Chrome that sits above everything — status text and the like. */
    overlay?: ReactNode;
    onPress?: (x: number, y: number) => void;
    onHover?: (p: { x: number; y: number } | null) => void;
    cursor?: string;
    incoming?: ReactNode;
    onTurnEnd?: () => void;
    turning?: 'next' | 'prev' | null;
    /** Clicking the outer edge of a leaf turns the book. */
    onTurn?: (dir: 'next' | 'prev') => void;
    canTurnPrev?: boolean;
    canTurnNext?: boolean;
    /** Width of each turn band, as a fraction of the visible page area. */
    edgeZone?: number;
    /** Which part of the spread fills the frame. 'spread' shows both leaves;
     *  'left' / 'right' show one leaf at full width (phones), sliding between
     *  them. Ink coordinates stay in whole-spread 0–1 space either way. */
    view?: 'spread' | 'left' | 'right';
  }
>(function Notebook(
  {
    design = NOTEBOOK_DEFAULTS,
    children,
    overlay,
    onPress,
    onHover,
    cursor = 'default',
    turning = null,
    incoming,
    onTurnEnd,
    onTurn,
    canTurnPrev = true,
    canTurnNext = true,
    edgeZone,
    view = 'spread',
  },
  ref,
) {
  const [edge, setEdge] = useState<'next' | 'prev' | null>(null);

  const {
    leafAspect,
    perspective,
    tiltX,
    cornerRadius,
    stackCount,
    stackOffset,
    shadowBlur,
    shadowOpacity,
    shadowY,
    pageColor,
    spineHighlight,
    turnDuration,
  } = design;

  // The visible window of the spread, in spread fractions. A single leaf is half
  // the spread, so it gets a wider band to stay a comfortable thumb target.
  const reduce = useReducedMotion();
  const single = view !== 'spread';
  const front = turning === 'next' ? 'right' : 'left';
  const back = front === 'right' ? 'left' : 'right';
  const flipping = turning && !reduce;
  const lo = view === 'right' ? 0.5 : 0;
  const hi = view === 'left' ? 0.5 : 1;
  const zone = edgeZone ?? (single ? 0.16 : 0.11);
  // Fewer strips on a phone: each one carries its own copy of the ink.
  const strips = single ? 5 : 8;
  // How far the sheet as a whole has swung, for the shadow it casts.
  const lean = `(${swing(0, strips)} + ${swing(strips - 1, strips)}) / 2`;

  // The outer edge of the visible page turns the book; the interior is left to
  // the page so "press anywhere to leave your mark" stays true of the paper you
  // can actually write on.
  const edgeAt = (x: number): 'next' | 'prev' | null => {
    if (!onTurn) return null;
    const u = (x - lo) / (hi - lo);
    if (canTurnNext && u >= 1 - zone) return 'next';
    if (canTurnPrev && u <= zone) return 'prev';
    return null;
  };

  // Takes anything with client coords, so the pointer-move and click handlers can
  // share it (React's MouseEvent and PointerEvent are separate types).
  const toFraction = (e: { clientX: number; clientY: number }, el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  };

  return (
    <div
      className={`relative w-full ${single ? 'overflow-hidden' : ''}`}
      style={{ perspective: `${perspective}px`, borderRadius: single ? cornerRadius : undefined }}
    >
      {/* Contact shadow on the desk. Behind the spread and inset, so it reads as
          contact rather than a halo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          left: '6%',
          right: '6%',
          bottom: -shadowY,
          height: shadowBlur,
          background: `radial-gradient(ellipse at center, rgba(0,0,0,${shadowOpacity}) 0%, rgba(0,0,0,0) 70%)`,
          filter: `blur(${shadowBlur / 3}px)`,
        }}
      />

      <div
        className="relative"
        style={{
          // One leaf at full width: the spread is laid out twice as wide and
          // slid so the chosen leaf fills the frame.
          width: single ? '200%' : undefined,
          transform: `${single ? `translateX(${view === 'right' ? '-50%' : '0%'}) ` : ''}rotateX(${tiltX}deg)`,
          transition: single && !reduce
            ? `transform ${turning ? turnDuration : 0.42}s cubic-bezier(0.42, 0, 0.35, 1)`
            : undefined,
          aspectRatio: `${leafAspect * 2}`,
        }}
      >
        {/* Page stack: slivers peeking past each outer edge. Edges only — never
            pointer targets. */}
        {Array.from({ length: Math.round(stackCount) }, (_, i) => {
          const d = (Math.round(stackCount) - i) * stackOffset;
          return (
            <div
              key={i}
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                inset: `${d * 0.5}px -${d}px -${d * 0.5}px -${d}px`,
                backgroundColor: pageColor,
                borderRadius: cornerRadius,
                border: '1px solid rgba(237,234,224,0.12)',
                boxShadow: `0 2px 4px #000b, inset 0 1px rgba(237,234,224,${spineHighlight})`,
              }}
            />
          );
        })}

        {/* The live spread. Deliberately flat — see the note at the top. */}
        <div
          ref={ref}
          onPointerMove={(e) => {
            if (turning || e.pointerType === 'touch') return;
            const f = toFraction(e, e.currentTarget);
            const z = edgeAt(f.x);
            setEdge(z);
            // Suppress the stamp ghost over a turn band so the two affordances are
            // never both armed.
            onHover?.(z ? null : f);
          }}
          onPointerLeave={() => {
            setEdge(null);
            onHover?.(null);
          }}
          onClick={(e) => {
            const f = toFraction(e, e.currentTarget);
            const z = edgeAt(f.x);
            if (z) {
              setEdge(null);
              onTurn?.(z);
              return;
            }
            onPress?.(f.x, f.y);
          }}
          // Focusable with no visible control of its own — a keyboard can't supply
          // a pointer position, and there's no "stamp here" button any more.
          role={onPress ? 'button' : undefined}
          tabIndex={onPress ? 0 : undefined}
          aria-label={onPress ? 'Press a stamp into the guestbook' : undefined}
          onKeyDown={(e) => {
            if (turning) return;
            if (onTurn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
              e.preventDefault();
              onTurn(e.key === 'ArrowRight' ? 'next' : 'prev');
              return;
            }
            if (!onPress || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            onPress(lo + (hi - lo) * (0.25 + Math.random() * 0.5), 0.25 + Math.random() * 0.5);
          }}
          className="absolute inset-0 flex overflow-hidden select-none outline-none focus-visible:ring-1 focus-visible:ring-white/40"
          style={{ cursor: edge ? 'pointer' : cursor, borderRadius: cornerRadius }}
        >
          <Leaf side="left" design={design} />
          <Leaf side="right" design={design} />

          {flipping ? (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {/* The two stationary halves belong to different spreads. */}
              <div className={styles.half} style={{ [back]: 0 }}>
                <HalfInk side={back}>{children}</HalfInk>
              </div>
              <div className={styles.half} style={{ [front]: 0 }}>
                <HalfInk side={front}>{incoming}</HalfInk>
              </div>
              {/* The shadow the lifted sheet throws on the right-hand page. */}
              <div
                className={`${styles.cast} ${styles.flip}`}
                style={{
                  '--duration': `${turnDuration}s`,
                  '--lean': turning === 'next' ? `calc(${lean})` : `calc(180deg - (${lean}))`,
                } as CSSProperties}
              />
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-0">
              {children}
              {turning && (
                <div className={styles.fade} onAnimationEnd={onTurnEnd}>
                  <Leaf side="left" design={design} />
                  <Leaf side="right" design={design} />
                  <div className="absolute inset-0">{incoming}</div>
                </div>
              )}
            </div>
          )}

          {/* Hover affordance on whichever outer edge is armed. */}
          {onTurn && !turning &&
            (['prev', 'next'] as const).filter((dir) =>
              dir === 'prev' ? canTurnPrev : canTurnNext,
            ).map((dir) => (
              <div
                key={dir}
                aria-hidden
                className="pointer-events-none absolute inset-y-0 transition-opacity duration-200"
                style={{
                  [dir === 'prev' ? 'left' : 'right']: `${(dir === 'prev' ? lo : 1 - hi) * 100}%`,
                  width: `${zone * (hi - lo) * 100}%`,
                  // Touch has no hover to arm a band, so a single leaf keeps its
                  // chevrons legible at rest.
                  opacity: edge === dir ? 1 : single ? 0.85 : 0.32,
                  background: `linear-gradient(to ${dir === 'prev' ? 'right' : 'left'},
                    rgba(237,234,224,${edge === dir ? 0.09 : 0.035}) 0%, rgba(237,234,224,0) 100%)`,
                  borderRadius: cornerRadius,
                }}
              >
                <span
                  className="absolute top-1/2 -translate-y-1/2 font-sans text-xl"
                  style={{
                    [dir === 'prev' ? 'left' : 'right']: '22%',
                    color: 'rgba(237,234,224,0.65)',
                  }}
                >
                  {dir === 'prev' ? '‹' : '›'}
                </span>
              </div>
            ))}

          {/* The fold, over the ink — ink doesn't survive the crease of a real
              book either. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2"
            style={{
              width: 3,
              background: `linear-gradient(to right,
                rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.95) 45%,
                rgba(237,234,224,${spineHighlight}) 50%,
                rgba(0,0,0,0.95) 55%, rgba(0,0,0,0.85) 100%)`,
            }}
          />
        </div>

        {/* Outside the clipped spread so the lifted edge can project past it. */}
        {flipping && (
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 ${styles.flip}`}
            style={{
              perspective: perspective * 1.45,
              '--duration': `${turnDuration}s`,
              '--sign': turning === 'next' ? -1 : 1,
            } as CSSProperties}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) onTurnEnd?.();
            }}
          >
            <Sheet strips={strips} front={front} back={back} design={design} incoming={incoming}>
              {children}
            </Sheet>
          </div>
        )}
      </div>

      {/* Status chrome centres on the visible frame, not the (possibly
          double-width) spread. */}
      {overlay}
    </div>
  );
});
