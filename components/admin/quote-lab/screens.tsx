'use client';

import { useRef, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { BPM_MAX, BPM_MIN, useFrame, useMachine, useSnapshot, useStep } from './machine';

// The OP-1 screens from Joy's playground (Figma "Playground elements", section
// "OP-1 screens"; drawn in /admin/grid's elements-op1.tsx), one per word of the
// quote. Same drawings and colours, with the parts wired up to move.

const BG = '#0E0F13';
const BLUE = '#6B8EF5';
const GREEN = '#33E39A';
const RED = '#F23B5A';
const LAV = '#C9C5F5';
const WHITE = '#F2F2F2';
const TEAL = '#1E5563';
const GREY = '#6A6D78';
const DUSK = '#4F5BB8';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const follow = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);
const ln = (stroke: string, sw = 2) => ({ fill: 'none', stroke, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

const T = ({ x, y, s = 22, fill = WHITE, a = 'start', w = 300, children, ...rest }: { x: number; y: number; s?: number; fill?: string; a?: 'start' | 'middle' | 'end'; w?: number; children?: ReactNode; ref?: RefObject<SVGTextElement | null> }) => (
  <text x={x} y={y} fontFamily="'Type of Joy Text', sans-serif" fontSize={s} fill={fill} textAnchor={a} fontWeight={w} letterSpacing="-0.02em" {...rest}>
    {children}
  </text>
);

/** Pointer position in the drawing's own units. */
const point = (e: PointerEvent<Element>, w: number, h: number) => {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h };
};
const held = (e: PointerEvent<Element>) => e.currentTarget.hasPointerCapture(e.pointerId);
const grab = (e: PointerEvent<Element>) => e.currentTarget.setPointerCapture(e.pointerId);
const arrow = (key: string) => (key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0);

/** awoke · City: drag through the day. Windows light up, the page follows. */
function City() {
  const m = useMachine();
  const { minutes } = useSnapshot();
  const root = useRef<SVGSVGElement>(null);
  const heli = useRef<SVGGElement>(null);
  const rotor = useRef<SVGPathElement>(null);
  const hook = useRef<SVGPathElement>(null);
  const bird = useRef<SVGPathElement>(null);
  const x = useRef<number | null>(null);

  useFrame((dt, now) => {
    const t = m.reduced ? 0 : now;
    const to = (m.hour / 24) * 330 - 134;
    const from = x.current ?? to;
    const cur = from + (to - from) * follow(dt, 7);
    x.current = cur;
    const tilt = clamp((to - cur) * 0.35, -16, 16);
    heli.current?.setAttribute('transform', `translate(${cur} ${Math.sin(t * 1.7) * 3}) rotate(${tilt} 178 46)`);
    hook.current?.setAttribute('transform', `rotate(${tilt * -1.6 + Math.sin(t * 2.1) * 4} 170 52)`);
    rotor.current?.setAttribute('transform', `translate(170 0) scale(${m.reduced ? 1 : 0.35 + Math.abs(Math.sin(t * 19)) * 0.75} 1) translate(-170 0)`);
    const flap = Math.sin(t * 7) * 4;
    bird.current?.setAttribute('d', `M300 ${128 - flap} L308 136 L316 ${128 - flap} L324 136 L332 ${128 - flap}`);
    bird.current?.setAttribute('transform', `translate(${Math.sin(t * 0.5) * 26} ${Math.sin(t * 0.9) * 9 - 20})`);
    // Lights come on one by one from six, and go off again after five.
    const dark = m.hour > 12 ? (m.hour - 17) / 4 : (7.5 - m.hour) / 3;
    root.current?.querySelectorAll<SVGRectElement>('[data-lit]').forEach((r) => {
      r.setAttribute('fill', dark > Number(r.dataset.lit) ? r.getAttribute('stroke')! : 'none');
    });
  });

  // A fixed, uneven order for the lights; a few never come on.
  const lit = (n: number) => ((n * 7) % 13) / 10 + 0.05;
  const time = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  const set = (e: PointerEvent<Element>) => m.setHour(((point(e, 420, 220).x - 30) / 360) * 24);
  return (
    <svg
      ref={root}
      viewBox="0 0 420 220"
      className="qs-drag"
      role="slider"
      tabIndex={0}
      aria-label="Time of day"
      aria-valuemin={0}
      aria-valuemax={24}
      aria-valuenow={Math.round(minutes / 60)}
      aria-valuetext={time}
      onPointerDown={(e) => {
        grab(e);
        set(e);
      }}
      onPointerMove={(e) => held(e) && set(e)}
      onKeyDown={(e) => {
        const d = arrow(e.key);
        if (!d) return;
        e.preventDefault();
        m.setHour(m.hour + d);
      }}
    >
      <g {...ln(DUSK, 1.8)}>
        <path d="M20 190 H90 V140 H100 V128 H110 V140 H118 V120 H128 V112 H136 V150 H148 V190" />
        <rect x={180} y={44} width={44} height={146} />
        <path d="M184 44 V38 H220 V44 M200 38 V30 H206 V38" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} data-lit={lit(i)} stroke={DUSK} x={190 + (i % 2) * 14} y={56 + Math.floor(i / 2) * 20} width={10} height={12} />
        ))}
        <rect x={250} y={110} width={26} height={80} />
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} data-lit={lit(i + 5)} stroke={DUSK} x={256} y={118 + i * 16} width={14} height={9} />
        ))}
        <path d="M20 190 H400" />
      </g>
      <g {...ln(LAV)}>
        <rect x={148} y={96} width={44} height={94} fill={BG} />
        <path d="M144 96 H196" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} data-lit={lit(i + 2)} stroke={LAV} x={156 + (i % 2) * 16} y={110 + Math.floor(i / 2) * 22} width={12} height={14} />
        ))}
      </g>
      <g ref={heli} {...ln(LAV)}>
        <path ref={rotor} d="M150 30 H190" />
        <path d="M170 30 V40 M156 46 Q170 36 184 46 Q192 50 200 46 L206 42 M206 40 V52" />
        <circle cx={208} cy={46} r={5} />
        <g ref={hook as never}>
          <path d="M170 52 V80" />
          <path d="M163 84 Q170 76 176 84" {...ln(RED, 2.4)} />
        </g>
      </g>
      <path ref={bird} {...ln(RED)} />
      <g {...ln(GREEN, 1.8)}>
        <circle cx={132} cy={176} r={8} />
        <path d="M132 184 V190" />
        <circle cx={232} cy={178} r={7} />
        <path d="M232 185 V190" />
      </g>
      <g {...ln(LAV, 1.6)}>
        <circle cx={350} cy={182} r={8} />
        <path d="M342 182 H358 M350 174 V190" />
        <path d="M300 190 L306 180 L312 190 M302 186 H310" />
      </g>
      <T x={24} y={44} s={30}>{time}</T>
    </svg>
  );
}

/** saw · Phase: the cursor bends the waves, all the way to a saw wave. */
function Phase() {
  const m = useMachine();
  const lines = useRef<(SVGPolylineElement | null)[]>([]);
  const cur = useRef({ x: 0.3, y: 0.5, tx: 0.3, ty: 0.5, p: 0 });

  useFrame((dt) => {
    const c = cur.current;
    c.x += (c.tx - c.x) * follow(dt, 9);
    c.y += (c.ty - c.y) * follow(dt, 9);
    if (!m.reduced) c.p += dt * (1.2 + c.x * 5);
    const amp = 1.35 - c.y * 0.9;
    const saw = clamp((c.x - 0.35) / 0.5, 0, 1);
    const wave = (a: number) => {
      const turn = a / (Math.PI * 2) + 0.5;
      return Math.sin(a) * (1 - saw) + (2 * (turn - Math.floor(turn)) - 1) * saw;
    };
    const draw = (i: number, x0: number, a: number, k: number, phase: number) => {
      const n = 120;
      const pts = Array.from({ length: n }, (_, j) => `${(x0 + (j / (n - 1)) * 94.4).toFixed(1)},${(85 - clamp(a * amp, 6, 58) * wave((j / (n - 1)) * Math.PI * k + phase)).toFixed(1)}`);
      lines.current[i]?.setAttribute('points', pts.join(' '));
    };
    const k = 1.1 + c.x * 3;
    draw(0, 22, 40, k, c.p);
    draw(1, 22, 40, k, c.p + Math.PI);
    draw(2, 152, 46, k * 3, -c.p * 1.4);
    draw(3, 152, 30, k * 2, 1 + c.p);
  });

  const look = (e: PointerEvent<Element>) => {
    const p = point(e, 1, 1);
    cur.current.tx = clamp(p.x, 0, 1);
    cur.current.ty = clamp(p.y, 0, 1);
  };
  return (
    <svg viewBox="0 0 280 170" className="qs-cross" role="img" aria-label="Two waves that bend with the cursor" onPointerDown={look} onPointerMove={look}>
      <path d="M20 85 H120 M66 20 V150 M150 85 H262 M206 20 V150" {...ln(LAV, 1.4)} />
      <polyline ref={(el) => void (lines.current[0] = el)} {...ln(GREEN, 2.4)} />
      <polyline ref={(el) => void (lines.current[1] = el)} {...ln(BLUE)} />
      <polyline ref={(el) => void (lines.current[2] = el)} {...ln(RED, 2.2)} />
      <polyline ref={(el) => void (lines.current[3] = el)} {...ln(RED, 1.4)} strokeDasharray="3 3" />
      <T x={104} y={34} s={16} fill={GREEN}>B</T>
      <T x={26} y={148} s={16} fill={GREEN}>A</T>
      <T x={250} y={34} s={16} fill={LAV}>R</T>
      <T x={156} y={148} s={16} fill={RED}>W</T>
    </svg>
  );
}

/** life · Pulse: drag for tempo, tap to add a beat. */
function Pulse() {
  const m = useMachine();
  const { bpm } = useSnapshot();
  const line = useRef<SVGPathElement>(null);
  const marks = useRef<SVGGElement>(null);
  const drag = useRef({ x: 0, bpm: 0, moved: false });
  const [L, R, HEAD] = [28, 344, 300];

  useFrame(() => {
    const beat = m.reduced ? 0.2 : m.beat;
    // Each beat is a tall pulse and a short one, 100 units apart.
    const up = (x: number) => {
      const b = beat - (HEAD - x) / 100;
      if (b > beat) return 0;
      const at = (b - Math.floor(b)) * 100;
      if (at < 10) return 80;
      if (m.kicks.some((k) => b >= k && b < k + 0.07)) return 104;
      return at >= 20 && at < 46 ? 40 : 0;
    };
    let level = up(L);
    let d = `M${L} ${150 - level}`;
    for (let x = L + 1; x <= R; x++) {
      const next = up(x);
      if (next !== level) d += `H${x}V${150 - next}`;
      level = next;
    }
    line.current?.setAttribute('d', `${d}H${R}`);
    const off = HEAD - ((((beat % 3) + 3) % 3) * 100 - 0);
    marks.current?.setAttribute('transform', `translate(${off} 0)`);
    marks.current?.setAttribute('opacity', off > L + 12 && off < HEAD - 78 ? '1' : '0');
  });

  return (
    <svg
      viewBox="0 0 360 170"
      className="qs-drag"
      role="slider"
      tabIndex={0}
      aria-label="Tempo"
      aria-valuemin={BPM_MIN}
      aria-valuemax={BPM_MAX}
      aria-valuenow={bpm}
      onPointerDown={(e) => {
        grab(e);
        drag.current = { x: point(e, 360, 170).x, bpm, moved: false };
      }}
      onPointerMove={(e) => {
        if (!held(e)) return;
        const dx = point(e, 360, 170).x - drag.current.x;
        if (Math.abs(dx) > 5) drag.current.moved = true;
        if (drag.current.moved) m.setBpm(drag.current.bpm + (dx / 300) * (BPM_MAX - BPM_MIN));
      }}
      onPointerUp={() => !drag.current.moved && m.kick()}
      onKeyDown={(e) => {
        const d = arrow(e.key);
        if (!d) return;
        e.preventDefault();
        m.setBpm(bpm + d * 4);
      }}
    >
      <g {...ln('#252A55', 1)}>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${20 + i * 29.45} 40 V152`} />)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M20 ${40 + i * 14} H344`} />)}
      </g>
      <T x={20} y={30} s={18} fill={BLUE} w={400}>F</T>
      <path d="M36 20 a5 5 0 1 0 0.1 0 M46 20 a5 5 0 1 0 0.1 0 M56 20 a5 5 0 1 0 0.1 0" {...ln(BLUE, 1.6)} />
      <path d="M80 30 H90 V20 H100 V30 H110 V20 H120 V30 H140" {...ln(BLUE, 1.6)} />
      <T x={150} y={30} s={18} fill={RED} w={400}>M</T>
      <path d="M170 24 H182 V30 H198" {...ln(RED, 1.6)} />
      <T x={208} y={31} s={22} fill={RED}>{bpm}</T>
      <path ref={line} {...ln(WHITE, 2.2)} />
      <g ref={marks}>
        <T x={-14} y={112} s={16} fill={BLUE}>H</T>
        <T x={28} y={104} s={16} fill={BLUE}>T</T>
        <T x={66} y={142} s={16} fill={BLUE}>L</T>
      </g>
    </svg>
  );
}

/** service · Standby: plug it in and the rest of the sentence starts up. */
function Standby() {
  const m = useMachine();
  const { on } = useSnapshot();
  const plug = useRef<SVGGElement>(null);
  const tip = useRef<SVGPathElement>(null);
  const hand = useRef<SVGGElement>(null);
  const sign = useRef<SVGGElement>(null);
  const s = useRef({ x: on ? -21 : 0, v: 0, jolt: 0 });
  const drag = useRef<{ x: number; at: number; moved: boolean } | null>(null);

  useFrame((dt, now) => {
    const k = s.current;
    const d = Math.min(dt, 1 / 30);
    const to = drag.current?.moved ? drag.current.at : on ? -21 : 0;
    k.v += (260 * (to - k.x) - 17 * k.v) * d;
    k.x += k.v * d;
    k.jolt *= Math.exp(-d * 9);
    const wait = m.reduced || on ? 0 : Math.max(0, Math.sin(now * 3.2)) * -7;
    plug.current?.setAttribute('transform', `translate(${k.x} 0)`);
    tip.current?.setAttribute('transform', `translate(${wait} 0)`);
    tip.current?.setAttribute('opacity', String(clamp(1 + k.x / 12, 0, 1)));
    hand.current?.setAttribute('transform', `translate(0 ${m.reduced ? 0 : -k.jolt * 7})`);
    // Waiting blinks; running bumps on the beat.
    sign.current?.setAttribute('opacity', !on && !m.reduced && now % 1.6 > 1.1 ? '0.35' : '1');
    sign.current?.setAttribute('transform', `translate(200 59) scale(${1 + (m.reduced ? 0 : k.jolt * 0.06)}) translate(-200 -59)`);
  });
  useStep((step) => {
    if (step % 2 === 0) s.current.jolt = 1;
  });

  return (
    <svg
      viewBox="0 0 400 200"
      className="qs-tap"
      role="switch"
      tabIndex={0}
      aria-checked={on}
      aria-label="Service"
      onPointerDown={(e) => {
        grab(e);
        drag.current = { x: point(e, 400, 200).x, at: s.current.x, moved: false };
      }}
      onPointerMove={(e) => {
        const g = drag.current;
        if (!g || !held(e)) return;
        const dx = point(e, 400, 200).x - g.x;
        if (Math.abs(dx) > 4) g.moved = true;
        g.at = clamp((on ? -21 : 0) + dx, -21, 34);
      }}
      onPointerUp={() => {
        const g = drag.current;
        drag.current = null;
        if (g) m.setOn(g.moved ? g.at < -8 : !on);
      }}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        m.setOn(!on);
      }}
    >
      <g ref={sign}>
        <rect x={110} y={36} width={180} height={46} fill={GREEN} />
        <T x={200} y={70} s={32} fill={BG} a="middle" w={400}>{on ? 'SERVICE' : 'STANDBY'}</T>
      </g>
      <g {...ln(GREEN, 2.2)}>
        <g ref={hand}>
          <rect x={122} y={104} width={36} height={28} />
          <path d="M131 104 V122 M140 104 V122 M149 104 V122 M128 132 V140 M136 120 V150 Q136 160 146 160 H152 Q160 160 160 150 V138" />
        </g>
        <g ref={plug}>
          <rect x={180} y={114} width={46} height={10} rx={5} />
          <circle cx={240} cy={119} r={11} />
          <circle cx={237} cy={116} r={1} fill={GREEN} />
          <circle cx={243} cy={116} r={1} fill={GREEN} />
          <circle cx={240} cy={122} r={1} fill={GREEN} />
          <path ref={tip} d="M262 119 H292 M272 109 L262 119 L272 129" />
        </g>
      </g>
    </svg>
  );
}

function Reel({ cx, hub, spin }: { cx: number; hub?: boolean; spin: (el: SVGGElement | null) => void }) {
  return (
    <g transform={`translate(${cx} 100)`} {...ln(WHITE, 2.2)}>
      <circle r={48} />
      {hub && <circle r={30} stroke={GREY} />}
      <circle r={13} />
      <circle r={6} />
      <g ref={spin}>
        {[-60, 60, 180].map((a) => <path key={a} d="M20 0 H38" transform={`rotate(${a})`} />)}
      </g>
    </g>
  );
}

/** acted · Tape: tap to play out loud, drag to scrub, slide the red fader. */
function Tape() {
  const m = useMachine();
  const { on, sound, volume } = useSnapshot();
  const reels = useRef<(SVGGElement | null)[]>([]);
  const tracks = useRef<SVGGElement>(null);
  const counter = useRef<SVGTextElement>(null);
  const head = useRef<SVGRectElement>(null);
  const drag = useRef<{ x: number; moved: boolean; fader: boolean } | null>(null);
  const playing = on && sound;
  const y = 160 - volume * 130;

  useFrame(() => {
    // The counter starts where it was drawn, at 2:50:20.
    const t = Math.max(0, 170.2 + m.tape);
    if (counter.current) {
      counter.current.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}:${String(Math.floor((t % 1) * 100)).padStart(2, '0')}`;
    }
    reels.current.forEach((r, i) => r?.setAttribute('transform', `rotate(${m.tape * (i ? -150 : -115)})`));
    tracks.current?.setAttribute('transform', `translate(${-((((m.tape * 46) % 380) + 380) % 380)} 0)`);
  });
  useStep((_, note) => {
    if (note) head.current?.animate([{ fill: WHITE }, { fill: BG }], { duration: 260, easing: 'ease-out' });
  });

  const fade = (e: PointerEvent<Element>) => m.setVolume((160 - point(e, 440, 220).y) / 130);
  return (
    <svg
      viewBox="0 0 440 220"
      className="qs-tap"
      role="button"
      tabIndex={0}
      aria-pressed={playing}
      aria-label="Play the tape"
      onPointerDown={(e) => {
        grab(e);
        const { x } = point(e, 440, 220);
        drag.current = { x, moved: false, fader: x > 376 };
        if (x > 376) fade(e);
      }}
      onPointerMove={(e) => {
        const g = drag.current;
        if (!g || !held(e)) return;
        if (g.fader) return fade(e);
        const { x } = point(e, 440, 220);
        if (Math.abs(x - g.x) > 4) g.moved = true;
        if (!g.moved) return;
        m.scrub((x - g.x) / 46);
        g.x = x;
      }}
      onPointerUp={() => {
        const g = drag.current;
        drag.current = null;
        if (g && !g.moved && !g.fader) m.togglePlay();
      }}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        m.togglePlay();
      }}
    >
      <rect x={30} y={22} width={34} height={34} fill="none" stroke={WHITE} strokeWidth={2} />
      {/* Drawn as track 4; it becomes the play / pause light. */}
      {playing ? <path d="M42 32 V46 M52 32 V46" {...ln(GREEN, 2.6)} /> : <path d="M42 31 L54 39 L42 47 Z" {...ln(WHITE)} />}
      <T ref={counter} x={166} y={46} s={30}>2:50:20</T>
      <Reel cx={128} spin={(el) => void (reels.current[0] = el)} />
      <Reel cx={312} hub spin={(el) => void (reels.current[1] = el)} />
      <path d="M198 92 H242 a8 8 0 0 1 0 16 H202 a8 8 0 0 1 0 -16 M214 86 L208 92 L214 98" {...ln(WHITE)} />
      <path d="M100 140 L128 160 L162 156 L218 150 L278 156 L312 148 L332 140" {...ln(GREY, 1.6)} />
      {[[128, 160], [162, 156], [278, 156], [312, 148]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={6} {...ln(WHITE)} fill={BG} />)}
      <defs>
        <clipPath id="ql-tracks">
          <rect x={38} y={166} width={364} height={26} />
        </clipPath>
      </defs>
      <g clipPath="url(#ql-tracks)">
        <g ref={tracks}>
          {[0, 380].map((dx) => (
            <g key={dx} transform={`translate(${dx} 0)`}>
              <path d="M40 176 H120 M140 176 H170 M180 180 H330 M350 176 H400" {...ln(RED, 2.2)} />
              <path d="M180 184 H260" {...ln(BLUE, 2.2)} />
              <path d="M222 172 H300" {...ln(GREEN)} />
              <circle cx={222} cy={172} r={3} fill={GREEN} />
              <circle cx={300} cy={172} r={3} fill={GREEN} />
            </g>
          ))}
        </g>
      </g>
      <rect ref={head} x={210} y={140} width={18} height={18} {...ln(WHITE)} fill={BG} />
      <path d="M219 150 V210" {...ln(LAV, 1.4)} />
      <path d="M396 30 V160" {...ln('#5A2230')} />
      <path d={`M396 ${y} V160`} {...ln(RED)} />
      <circle cx={396} cy={y} r={5} fill={RED} />
    </svg>
  );
}

const STRINGS = [
  { a: 40, f: 9, p: 0, c: RED, w: 2 },
  { a: 28, f: 11, p: 2, c: TEAL, w: 2 },
  { a: 22, f: 7, p: 4, c: WHITE, w: 1.6 },
  { a: 34, f: 13, p: 1, c: BLUE, w: 1.6 },
];

/** joy · Cluster: strings. Brush them to set them off, press to hear them. */
function Cluster() {
  const m = useMachine();
  const lines = useRef<(SVGPolylineElement | null)[]>([]);
  const s = useRef({ e: [1, 1, 1, 1], at: 30, to: 30, t: 0 });
  const last = useRef<{ x: number; y: number; note: number } | null>(null);

  useFrame((dt) => {
    const c = s.current;
    if (!m.reduced) c.t += dt;
    c.at += (c.to - c.at) * follow(dt, 10);
    STRINGS.forEach((g, i) => {
      // Settles to a gentle sway, never quite still.
      c.e[i] += (0.4 - c.e[i]) * follow(dt, 1.5);
      const pts = Array.from({ length: 81 }, (_, j) => {
        const env = Math.exp(-(((j - c.at) / 40) ** 2)) * Math.min(1, j / 6, (80 - j) / 6);
        return `${20 + j * 3},${(90 - g.a * c.e[i] * Math.sin(j / g.f + g.p + c.t * (2 + i * 0.7 + c.e[i] * 5)) * env).toFixed(1)}`;
      });
      lines.current[i]?.setAttribute('points', pts.join(' '));
    });
  });
  useStep((step, note) => {
    if (!note) return;
    s.current.e[note % 4] = 1.35;
    s.current.to = 12 + (step / 7) * 56;
  });

  const brush = (e: PointerEvent<Element>, press = false) => {
    const { x, y } = point(e, 280, 170);
    const note = clamp(Math.ceil(((x - 20) / 240) * 6), 1, 6);
    const l = last.current ?? { x, y, note: 0 };
    const c = s.current;
    c.to = clamp((x - 20) / 3, 0, 80);
    const force = Math.min(0.5, Math.hypot(x - l.x, y - l.y) / 50);
    c.e = c.e.map((v, i) => Math.min(1.5, v + force * (0.6 + ((i * 3) % 4) * 0.2)));
    if (press || (e.buttons && note !== l.note)) {
      m.pluck(note);
      c.e[note % 4] = 1.5;
    }
    last.current = { x, y, note };
  };
  return (
    <svg
      viewBox="0 0 280 170"
      className="qs-cross"
      role="button"
      tabIndex={0}
      aria-label="Pluck the strings"
      onPointerDown={(e) => {
        grab(e);
        brush(e, true);
      }}
      onPointerMove={(e) => brush(e)}
      onPointerLeave={() => (last.current = null)}
      onKeyDown={(e) => {
        const n = Number(e.key) || (e.key === 'Enter' || e.key === ' ' ? 3 : 0);
        if (n < 1 || n > 6) return;
        e.preventDefault();
        m.pluck(n);
        s.current.e[n % 4] = 1.5;
        s.current.to = 12 + n * 9;
      }}
    >
      {STRINGS.map((g, i) => <polyline key={g.c} ref={(el) => void (lines.current[i] = el)} {...ln(g.c, g.w)} />)}
      <path d="M20 90 H260 M20 110 H260" {...ln(RED, 1.4)} />
    </svg>
  );
}

export const SCREENS = {
  awoke: { Screen: City, ratio: 420 / 220 },
  saw: { Screen: Phase, ratio: 280 / 170 },
  life: { Screen: Pulse, ratio: 360 / 170 },
  service: { Screen: Standby, ratio: 400 / 200 },
  acted: { Screen: Tape, ratio: 440 / 220 },
  joy: { Screen: Cluster, ratio: 280 / 170 },
} as const;
export type ScreenKey = keyof typeof SCREENS;
