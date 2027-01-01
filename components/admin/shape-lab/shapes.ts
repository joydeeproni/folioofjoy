// The one rule everything is drawn by: a shape has straight edges, and each of its
// corners is either cut sharp or properly round. Arms and legs are rubber hoses:
// always the same length, and never a corner in them.

export type P = { x: number; y: number };
export type Corner = P & { r?: number };

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const add = (a: P, b: P, k = 1): P => ({ x: a.x + b.x * k, y: a.y + b.y * k });
export const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const mid = (a: P, b: P, t = 0.5): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const unit = (a: P): P => {
  const l = Math.hypot(a.x, a.y) || 1;
  return { x: a.x / l, y: a.y / l };
};
/** A quarter turn clockwise, as you look at it. */
export const far = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);
export const side = (d: P): P => ({ x: -d.y, y: d.x });
export const turn = (p: P, a: number, around: P = { x: 0, y: 0 }): P => {
  const [x, y] = [p.x - around.x, p.y - around.y];
  return { x: around.x + x * Math.cos(a) - y * Math.sin(a), y: around.y + x * Math.sin(a) + y * Math.cos(a) };
};
const f = (n: number) => n.toFixed(1);

/** A closed shape out of corners. Radii give way where there's no room for them. */
export function shape(corners: Corner[]): string {
  const n = corners.length;
  const at = corners.map((c, i) => {
    const a = corners[(i + n - 1) % n];
    const b = corners[(i + 1) % n];
    const [d1, d2] = [unit(sub(c, a)), unit(sub(b, c))];
    const cross = d1.x * d2.y - d1.y * d2.x;
    const half = Math.abs(Math.atan2(cross, d1.x * d2.x + d1.y * d2.y)) / 2;
    const room = (q: Corner) => Math.hypot(q.x - c.x, q.y - c.y) * (q.r ? (c.r ?? 0) / ((c.r ?? 0) + q.r) : 1);
    const back = half < 0.01 || !c.r ? 0 : Math.min(c.r * Math.tan(half), room(a), room(b));
    return { from: add(c, d1, -back), to: add(c, d2, back), r: back / Math.tan(half || 1), sweep: cross > 0 ? 1 : 0 };
  });
  return `${at.map(({ from, to, r, sweep }, i) => `${i ? 'L' : 'M'}${f(from.x)} ${f(from.y)}${r > 0.5 ? `A${f(r)} ${f(r)} 0 0 ${sweep} ${f(to.x)} ${f(to.y)}` : ''}`).join('')}Z`;
}

/** A fat line through some points. `round` is the outside of a bend, in widths; `cap` rounds off where it starts; the end is cut square. */
export function limb(points: P[], widths: number | number[], round: number, cap = 0): string {
  const wide = (i: number) => (typeof widths === 'number' ? widths : widths[i]);
  const dirs = points.slice(1).map((p, i) => unit(sub(p, points[i])));
  const near: Corner[] = [];
  const far: Corner[] = [];
  points.forEach((p, i) => {
    const width = wide(i);
    const a = dirs[i - 1] ?? dirs[i];
    const b = dirs[i] ?? dirs[i - 1];
    const dot = a.x * b.x + a.y * b.y;
    const cross = a.x * b.y - a.y * b.x;
    const end = i === 0 || i === points.length - 1;
    const n = add(side(a), side(b));
    const k = width / 2 / Math.max(0.12, 1 + dot);
    const r = end ? (i === 0 ? cap * width : 0) : round * width;
    near.push({ ...add(p, n, k), r: end ? r : cross < 0 ? r : 0 });
    far.push({ ...add(p, n, -k), r: end ? r : cross > 0 ? r : 0 });
  });
  return shape([...near, ...far.reverse()]);
}

/** Where the elbow or knee goes between two ends; `way` picks the side it bends to. Pulled past its length, it gives a little. */
export function joint(a: P, b: P, l1: number, l2: number, way: 1 | -1): { bend: P; end: P } {
  const d = sub(b, a);
  const long = l1 + l2;
  const want = Math.hypot(d.x, d.y);
  const u = unit(d);
  if (want > long) {
    const far = long * (1 + 0.22 * (1 - Math.exp(-(want / long - 1) / 0.22)));
    return { bend: add(a, u, (far * l1) / long), end: add(a, u, far) };
  }
  const far = clamp(want, Math.abs(l1 - l2) + 8, long - 0.5);
  const along = (l1 * l1 - l2 * l2 + far * far) / (2 * far);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return { bend: add(add(a, u, along), side(u), out * way), end: add(a, u, far) };
}

const STEPS = 24;
const curve = (a: P, b: P, c: P, d: P): P[] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const [p0, p1, p2, p3] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    return { x: a.x * p0 + b.x * p1 + c.x * p2 + d.x * p3, y: a.y * p0 + b.y * p1 + c.y * p2 + d.y * p3 };
  });
const length = (points: P[]) => points.slice(1).reduce((n, q, i) => n + Math.hypot(q.x - points[i].x, q.y - points[i].y), 0);

/** A limb is a rubber hose. It has no elbow, only a side it bows out to, and it's always as long as it is: bring its ends together and it bows out further. `slack` is how evenly it bends, from a near corner to a full round arc. */
export function hose(from: P, elbow: P, to: P, slack: number, { stretch = 1, wave = 0, at = 0 }: { /** Longer or shorter than its joints say. The ends stay where they are, so it bows out more or pulls straight. */ stretch?: number; /** How far a ripple pushes it about, and where the ripple's got to. */ wave?: number; at?: number } = {}): P[] {
  const long = length([from, elbow, to]) * stretch;
  const middle = mid(from, to);
  const gap = sub(elbow, middle);
  // Pulled straight there's nothing to bow, so it picks a side.
  const out = stretch > 1 && Math.hypot(gap.x, gap.y) < long * 0.12 ? add({ x: 0, y: 0 }, unit(Math.hypot(gap.x, gap.y) > 0.5 ? gap : side(sub(to, from))), long * 0.12) : gap;
  const bow = (k: number) => {
    const peak = add(middle, out, k);
    return curve(from, mid(from, peak, slack), mid(to, peak, slack), to);
  };
  let [low, high] = [0, 4];
  for (let i = 0; i < 9; i++) {
    const k = (low + high) / 2;
    if (length(bow(k)) < long) low = k;
    else high = k;
  }
  // Dead straight, no bow is ever long enough, and the search would fold it back over itself.
  const line = bow(Math.abs(gap.x * (to.y - from.y) - gap.y * (to.x - from.x)) < 0.5 * Math.hypot(to.x - from.x, to.y - from.y) ? Math.min(low, 1) : low);
  if (!wave) return line;
  const across = side(unit(sub(to, from)));
  return line.map((q, i) => add(q, across, Math.sin(Math.PI * (i / STEPS)) * Math.sin(Math.PI * 2 * ((i / STEPS) * 1.3 - at)) * wave));
}
/** Part of a hose, cut square at both ends, as one path. `fat` is its half width along the way. */
export function tube(points: P[], fat: (t: number) => number, start = 0, end = 1): string {
  const n = points.length - 1;
  const at = (t: number) => {
    const i = Math.min(n - 1, Math.floor(t * n));
    return mid(points[i], points[i + 1], t * n - i);
  };
  const stops = [start, ...points.map((_, i) => i / n).filter((t) => t > start + 0.001 && t < end - 0.001), end];
  let spots = stops.map((t) => ({ ...at(t), r: fat(t) }));
  // Folded tight, there are too few points round the bend for it to look round: cut its corners, twice at most.
  for (let k = 0; k < 2; k++) {
    const turns = spots.some((b, i) => {
      if (!i || i === spots.length - 1) return false;
      const [u, v] = [unit(sub(b, spots[i - 1])), unit(sub(spots[i + 1], b))];
      return u.x * v.x + u.y * v.y < 0.985;
    });
    if (!turns) break;
    const last = spots.length - 1;
    const part = (a: P & { r: number }, b: P & { r: number }, t: number) => ({ ...mid(a, b, t), r: lerp(a.r, b.r, t) });
    spots = [spots[0], ...spots.slice(0, last).flatMap((a, i) => [...(i ? [part(a, spots[i + 1], 0.25)] : []), ...(i < last - 1 ? [part(a, spots[i + 1], 0.75)] : [])]), spots[last]];
  }
  const pieces: P[][] = [];
  const outs = spots.slice(1).map((b, i) => side(unit(sub(b, spots[i]))));
  // Neighbours share their edges exactly, so there's no seam; where it turns sharply, a fan keeps the outside round.
  const sharp = (i: number) => outs[i - 1].x * outs[i].x + outs[i - 1].y * outs[i].y < 0.985;
  const at2 = (i: number, own: number) => (i > 0 && i < outs.length && !sharp(i) ? unit(add(outs[i - 1], outs[i])) : outs[own]);
  outs.forEach((_, i) => {
    const [a, b] = [spots[i], spots[i + 1]];
    const [m, n] = [at2(i, i), at2(i + 1, i)];
    pieces.push([a, add(a, m, a.r), add(b, n, b.r), b], [a, b, add(b, n, -b.r), add(a, m, -a.r)]);
    if (!i || !sharp(i)) return;
    const [u, v] = [outs[i - 1], outs[i]];
    const angle = Math.atan2(u.x * v.y - u.y * v.x, u.x * v.x + u.y * v.y);
    const fan = Array.from({ length: Math.ceil(Math.abs(angle) / 0.15) + 1 }, (_, k, all = Math.ceil(Math.abs(angle) / 0.15)) => turn(u, (angle * k) / all));
    pieces.push([a, ...fan.map((q) => add(a, q, a.r))], [a, ...fan.map((q) => add(a, q, -a.r))]);
  });
  return drawn(...pieces);
}

export type Ball = P & { r: number };
const ROUND = Array.from({ length: 48 }, (_, i) => ({ x: Math.cos((i / 24) * Math.PI), y: Math.sin((i / 24) * Math.PI) }));

/** The skin pulled tight round some balls. A limb that turns on one of those balls, and is as fat as it there, never breaks the outline. */
export function skin(balls: Ball[]): P[] {
  const dots = balls.flatMap((b) => ROUND.map((d) => add(b, d, b.r))).sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (list: P[]) => {
    const out: P[] = [];
    for (const q of list) {
      for (; out.length > 1; out.pop()) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x) > 0) break;
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(dots), ...half(dots.reverse())];
}
/** What's left of a skin on the near side of a line through `at`; `away` points at the part that goes. This is how clothes end. */
export function trim(skin: P[], at: P, away: P): P[] {
  const over = (q: P) => (q.x - at.x) * away.x + (q.y - at.y) * away.y;
  return skin.flatMap((a, i) => {
    const b = skin[(i + 1) % skin.length];
    const [u, v] = [over(a), over(b)];
    return [...(u <= 0 ? [a] : []), ...(u <= 0 !== v <= 0 ? [mid(a, b, u / (u - v))] : [])];
  });
}
/** Any number of skins as one path, all wound the same way, so where they overlap they add up instead of cancelling out. */
export const drawn = (...skins: P[][]) =>
  skins
    .map((s) => {
      if (!s.length) return '';
      const back = s.reduce((n, a, i) => n + a.x * s[(i + 1) % s.length].y - s[(i + 1) % s.length].x * a.y, 0) < 0;
      return `M${(back ? [...s].reverse() : s).map((q) => `${f(q.x)} ${f(q.y)}`).join('L')}Z`;
    })
    .join('');
/** A string of balls, each skinned to the next: an arm, a tail, a scarf. */
export const chain = (balls: Ball[]) => drawn(...balls.slice(1).map((b, i) => skin([balls[i], b])));

/* Dough: a body bends and gives in the middle, and where two parts of it meet there's never a corner. */

/** A trunk pressed like dough between `low` and `high`: `bow` pushes its middle sideways (clockwise of up), `pinch` squeezes it in. Both ends stay put, for the limbs. Sitting down, the bum (`seat` is half a body wide) goes out with the back, so it's one round line and not a bump above it. */
export function knead(body: P[], low: P, high: P, bow: number, pinch: number, seat = 0): P[] {
  const up = unit(sub(high, low));
  const out = side(up);
  const long = Math.hypot(high.x - low.x, high.y - low.y);
  return body.flatMap((a, i) => {
    const b = body[(i + 1) % body.length];
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10) || 1;
    return Array.from({ length: n }, (_, k) => {
      const q = mid(a, b, k / n);
      const d = sub(q, low);
      const h = (d.x * up.x + d.y * up.y) / long;
      const x = d.x * out.x + d.y * out.y;
      const give = Math.sin(Math.PI * clamp(h / 0.8)) ** 2;
      const round = seat && h < 0.4 && x * bow > 0 ? Math.max(give, Math.sin(clamp(Math.abs(x) / seat) * (Math.PI / 2)) ** 2) : give;
      return add(q, out, round * bow - give * pinch * x);
    });
  });
}

/** A soft push on an outline: how much, and how far up it's strongest (0 is the waist, 1 the neck) and how far it reaches. */
type Push = { by: number; at: number; over: number };
/** A trunk with its back (and its front) pushed in or out here and there. Facing right, the back's on the left. */
export function sculpt(body: P[], low: P, high: P, half: number, back: Push[], front: Push[]): P[] {
  if (![...back, ...front].some((q) => q.by)) return body;
  const up = unit(sub(high, low));
  const out = side(up);
  const long = Math.hypot(high.x - low.x, high.y - low.y);
  return body.map((q) => {
    const d = sub(q, low);
    const [h, x] = [(d.x * up.x + d.y * up.y) / long, (d.x * out.x + d.y * out.y) / half];
    const push = (x < 0 ? back : front).reduce((sum, { by, at, over }) => sum + by * Math.max(0, 1 - ((h - at) / over) ** 2) ** 2, 0);
    // Nearly the same all the way in from the edge, so what's pushed out stays round; the neck stays where it is.
    return add(q, out, Math.sin(clamp(x * 1.4, -1, 1) * (Math.PI / 2)) * push * half * 0.5 * clamp((1 - h) / 0.2));
  });
}

/** Something a limb can grow out of: how far off it is, and the nearest bit of it. */
export type Mass = (q: P) => { d: number; at: P };
/** Asked thousands of times a frame, so it's all plain numbers, and only the winner gets a square root. */
const nearest = (q: P, points: P[], closed: boolean) => {
  let [best, x, y, along] = [Infinity, q.x, q.y, 0];
  let inside = false;
  let a = closed ? points[points.length - 1] : points[0];
  for (let i = closed ? 0 : 1; i < points.length; i++) {
    const b = points[i];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const t = Math.min(1, Math.max(0, ((q.x - a.x) * ex + (q.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
    const px = a.x + ex * t;
    const py = a.y + ey * t;
    const d = (q.x - px) * (q.x - px) + (q.y - py) * (q.y - py);
    if (d < best) {
      best = d;
      x = px;
      y = py;
      along = i - 1 + t;
    }
    if (closed && a.y > q.y !== b.y > q.y && q.x < a.x + ((q.y - a.y) / ey) * ex) inside = !inside;
    a = b;
  }
  return { d: Math.sqrt(best), at: { x, y }, t: along, inside };
};
export const lump = (body: P[]): Mass => {
  // Fewer points do for measuring against.
  const few: P[] = [];
  for (const q of body) if (!few.length || Math.hypot(q.x - few[few.length - 1].x, q.y - few[few.length - 1].y) > 3) few.push(q);
  return (q) => {
    const { d, at, inside } = nearest(q, few, true);
    return { d: inside ? -d : d, at };
  };
};
/** A limb as a mass: `fat` is its half width at each point of the line. */
export const roll = (line: P[], fat: (i: number) => number): Mass => (q) => {
  const { d, at, t } = nearest(q, line, false);
  const r = fat(t);
  return { d: d - r, at: add(at, unit(sub(q, at)), r) };
};

/** The soft inside corners where a limb leaves a body. On each side of it a ball is rolled into the corner, and the gap behind the ball filled in. `size` is how big the ball is, for each side of the limb (1 is clockwise of the way it goes): small in a real corner, big where the limb carries on nearly the way the body was going, so it's one long line with no dent in it. Past `until` along the limb they're only touching, not joined. */
export function weld(line: P[], fat: (t: number) => number, masses: Mass[], usual: number, until: number): P[][] {
  const n = line.length - 1;
  const spot = (t: number) => {
    const i = Math.min(n - 1, Math.floor(t * n));
    // It turns evenly from one point to the next: if it jumped, the ball could jump past the body without ever touching it.
    const way = (j: number) => unit(sub(line[Math.min(n, j + 1)], line[Math.max(0, j - 1)]));
    return { q: mid(line[i], line[i + 1], t * n - i), out: side(unit(mid(way(i), way(i + 1), t * n - i))) };
  };
  return ([1, -1] as const).flatMap((way) => {
    let k = usual;
    const close = (c: P) => masses.map((m) => m(c)).reduce((a, b) => (b.d < a.d ? b : a));
    const ball = (t: number) => {
      const r = k * smooth(clamp((until - t) / 0.16));
      const { q, out } = spot(t);
      const c = add(q, out, way * (fat(t) + r));
      const near = close(c);
      return { r, c, out, at: near.at, gap: near.d - r };
    };
    /** The edge of the limb there, and the nearest bit of body. */
    const edge = (t: number) => {
      const { q, out } = spot(t);
      const e = add(q, out, way * fat(t));
      const near = close(e);
      return { d: near.d, e: add(e, out, -way * 3), at: add(near.at, unit(sub(near.at, e)), 3) };
    };
    /** Along the edge of the body from one point to the next: on a bend the nearest bit can jump, and a straight cut across would leave a nick. */
    const along = (a: P, b: P, deep = 4): P[] => {
      if (!deep || far(a, b) < 5) return [b];
      const m = mid(a, b);
      const near = close(m);
      const p = near.d > -3 ? add(near.at, near.d > 0 ? unit(sub(near.at, m)) : unit(sub(m, near.at)), 3) : m;
      return [...along(a, p, deep - 1), ...along(p, b, deep - 1)];
    };
    const roll = () => {
      // Where a limb starts it lies right on the body's own corner, so a hair either way still counts as touching.
      let was = ball(0).gap < 2 ? 0 : -1;
      let apart = false;
      for (let t = 0.04; t < until; t += 0.04) {
        if (ball(t).gap < 0) {
          const { d } = edge(t);
          // Apart and then touching again is only crossing over, not growing out of it.
          if (d > usual * 0.3) apart = true;
          else if (d <= 0 && apart) return null;
          if (was >= 0 || d < 0) was = t;
          continue;
        }
        if (was < 0) continue;
        let [low, high] = [was, t];
        for (let i = 0; i < 7; i++) {
          const m = (low + high) / 2;
          if (ball(m).gap < 0) low = m;
          else high = m;
        }
        const { r, c, out, at } = ball(high);
        if (r < 1) return null;
        const from = Math.atan2(-out.y * way, -out.x * way);
        const to = Math.atan2(at.y - c.y, at.x - c.x);
        let sweep = Math.atan2(Math.sin(to - from), Math.cos(to - from));
        // Always round the side of the ball that faces the corner. Touching on opposite sides, the short way round can be the other one, and that's a lump.
        const middle = from + sweep / 2;
        if (Math.cos(middle) * out.y - Math.sin(middle) * out.x > 0.02) sweep -= Math.sign(sweep) * Math.PI * 2;
        return { high, r, c, at, from, sweep };
      }
      return null;
    };
    const first = roll();
    // Nearly all the way round a ball that's had to shrink: on a bent limb that's the crook of its own bend, not a corner with the body.
    if (!first) return [];
    const [u, v] = [spot(0).out, spot(first.high).out];
    if (first.r < usual * 0.8 && Math.abs(first.sweep) > 2.6 && u.x * v.x + u.y * v.y < 0.75) return [];
    // The flatter the corner, the bigger the ball has to be to reach as far along both sides of it. A small one would only leave a dent.
    let best = first;
    for (k = usual * clamp(1.8 / Math.tan(Math.min(Math.abs(first.sweep), 3) / 2), 1, 14); k > usual * 1.05; k *= 0.8) {
      const bigger = roll();
      // Turning much further than the corner itself does, it's stuck in a fold of the limb further on.
      if (!bigger || Math.abs(bigger.sweep) > Math.abs(first.sweep) * 1.7 + 0.2) continue;
      best = bigger;
      break;
    }
    const { high, r, c, at, from, sweep } = best;
    const steps = Math.max(10, Math.ceil(Math.abs(sweep) / 0.1));
    const arc = Array.from({ length: steps + 1 }, (_, i) => add(c, { x: Math.cos(from + (sweep * i) / steps), y: Math.sin(from + (sweep * i) / steps) }, r));
    const rim = add(at, unit(sub(at, c)), 3);
    // Back down the edge of the limb to where the two part, and up the body again. Both sides tuck in a little, so there's no seam.
    const near: P[] = [];
    const body: P[] = [];
    for (let i = 0; i <= 14; i++) {
      const g = edge(high * (1 - i / 14));
      near.push(g.e);
      if (g.d <= 0) break;
      body.push(g.at);
    }
    return [[...near.reverse(), ...arc, rim, ...body.flatMap((q, i) => along(i ? body[i - 1] : rim, q))]];
  });
}

/* Folds: a few flat cuts of a darker colour, where cloth is squeezed. Each starts on an edge and runs out to a point. */

/** A fold from one place to another: as wide as `wide` where it starts, and bent sideways by `bow`. */
export function crease(from: P, to: P, wide: number, bow: number): P[] {
  const across = side(unit(sub(to, from)));
  const at = (t: number) => add(mid(from, to, t), across, Math.sin(Math.PI * t) * bow);
  const steps = Array.from({ length: 9 }, (_, i) => i / 8);
  const half = (t: number) => (wide / 2) * (1 - t) ** 0.8;
  return [...steps.map((t) => add(at(t), across, half(t))), ...steps.slice(0, -1).reverse().map((t) => add(at(t), across, -half(t)))];
}
/** Folds in a limb: two out of the crook of it, a long one back up towards where it hangs from and a short one down. Straight, there are none; the tighter it's bent, the further they reach and the thinner they get. To be cut off at the edge of the limb. */
export function crook(line: P[], fat: (t: number) => number, bend: P, tight: number, much: number): P[][] {
  const show = smooth(clamp((tight - 0.07) / 0.12)) * much;
  // Any smaller and they're only specks.
  if (show < 0.3) return [];
  const n = line.length - 1;
  const inward = unit(sub(mid(line[0], line[n]), bend));
  const r = fat(0.5);
  // Out of the middle towards the inside, until it's out of the limb: folded tight, that's further than the edge of any one bit of it.
  let crease0 = line[n / 2];
  for (let k = 0; k < 40 && line.some((q) => far(q, crease0) < r * 0.98); k++) crease0 = add(crease0, inward, r * 0.06);
  const wide = r * lerp(0.46, 0.34, clamp((tight - 0.1) / 0.4));
  // It starts outside, so where the limb's been joined on softly it still runs right to the edge.
  const root = add(crease0, inward, r * 0.7);
  const to = (t: number, over: number) => add(line[Math.round(t * n)], inward, -r * over);
  return [
    crease(root, mid(crease0, to(0.3, 0.1), show), wide, -r * 0.1),
    crease(root, mid(crease0, to(0.62, 0.3), show * 0.85), wide * 0.8, r * 0.1),
  ];
}
/** Cloth blowing off something: a strip along a line, as wide as `wide` says at each point. `low` and `high` are how much of its width to take, from -1 to 1. */
export const strip = (line: P[], wide: (t: number) => number, low: (t: number) => number = () => -1, high = 1): P[] => {
  const n = line.length - 1;
  const edge = (k: (t: number) => number) => line.map((q, i) => add(q, side(unit(sub(line[Math.min(n, i + 1)], line[Math.max(0, i - 1)]))), k(i / n) * wide(i / n)));
  return [...edge(() => high), ...edge(low).reverse()];
};
/** Something fast, stretched back towards where it's just been. Anything slower isn't stretched at all. */
export const smear = (at: P, was: P, r: number) => {
  const d = far(at, was);
  const long = Math.min(r * 2.6, d - r * 0.7);
  return long <= 0 ? [] : skin([{ ...at, r }, { ...add(at, unit(sub(was, at)), long), r: lerp(r * 0.9, r * 0.5, clamp(long / (r * 2))) }]);
};
