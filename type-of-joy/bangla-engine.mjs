// Type of Joy Bangla — stroke engine.
// Letters are written as centre lines (polylines with rounded corners) and
// expanded with an elliptical pen, so every weight has the same point
// structure. Units: 1000 per em, y up, baseline at 0.

const lerp = (a, b, t) => a + (b - a) * t;
const add = (p, q, s = 1) => [p[0] + q[0] * s, p[1] + q[1] * s];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = (p) => Math.hypot(p[0], p[1]);
const unit = (p) => { const l = len(p) || 1; return [p[0] / l, p[1] / l]; };
const far = (p, q) => Math.abs(p[0] - q[0]) > 1e-6 || Math.abs(p[1] - q[1]) > 1e-6;

export const MASTERS = [300, 400, 500, 600, 700, 800, 900];
const TABLE = {
  tv: [52, 76, 88, 98, 110, 123, 137],    // vertical strokes
  th: [48, 68, 76, 83, 91, 98, 105],      // horizontal strokes and the headline
  sx: [.985, 1, 1.02, 1.045, 1.075, 1.11, 1.15], // letters widen as they gain weight
  sb: [1.14, 1, .95, .9, .85, .8, .76],    // sidebearing scale
  dot: [84, 108, 120, 130, 142, 154, 166],
};
const table = (name, w) => {
  const row = TABLE[name];
  const i = Math.max(0, Math.min(MASTERS.length - 2, Math.floor((w - 300) / 100)));
  return lerp(row[i], row[i + 1], (w - MASTERS[i]) / 100);
};
export function bparams(wght) {
  const p = { wght, H: 640 };
  for (const k of Object.keys(TABLE)) p[k] = table(k, wght);
  p.a = p.tv / 2; p.b = p.th / 2;
  p.w3 = (l, r, k) => (wght <= 400 ? lerp(l, r, (wght - 300) / 100) : lerp(r, k, (wght - 400) / 500));
  return p;
}

// ---------- centre lines ----------------------------------------------------
const at = (s, t) => {
  if (!s.c1) return [lerp(s.a[0], s.b[0], t), lerp(s.a[1], s.b[1], t)];
  const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => w[0] * s.a[i] + w[1] * s.c1[i] + w[2] * s.c2[i] + w[3] * s.b[i]);
};
// Segments remember the direction they were built with, so an edge that a
// heavier weight shrinks to nothing still has a tangent and stays in place.
const tan = (s, t) => {
  if (!s.c1) return s.d || unit(sub(s.b, s.a));
  if (t === 0 && s.d0) return s.d0;
  if (t === 1 && s.d1) return s.d1;
  const u = 1 - t;
  const d = [0, 1].map((i) => 3 * (u * u * (s.c1[i] - s.a[i]) + 2 * u * t * (s.c2[i] - s.c1[i]) + t * t * (s.b[i] - s.c2[i])));
  if (len(d) < 1e-6) return s.d0 ? unit(add(s.d0, s.d1)) : unit(sub(s.b, s.a));
  return unit(d);
};

// points are [x, y, r]. r rounds the corner; [rin, rout] gives separate
// tangent lengths for an elliptical turn. Radii shrink to fit short edges.
export function route(pts, closed = false, kf = 1) {
  const n = pts.length, P = pts.map((p) => [p[0], p[1]]);
  const C = P.map((V, i) => {
    if (!closed && (i === 0 || i === n - 1)) return { A: V, B: V, lin: 0, lout: 0 };
    const prev = P[(i + n - 1) % n], next = P[(i + 1) % n];
    const u = unit(sub(V, prev)), v = unit(sub(next, V));
    const tau = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
    const r = pts[i][2] || 0;
    let lin = 0, lout = 0;
    if (tau > 1e-3) { if (Array.isArray(r)) [lin, lout] = r; else lin = lout = r * Math.tan(tau / 2); }
    return { V, u, v, tau, lin, lout };
  });
  const edges = closed ? n : n - 1;
  for (let i = 0; i < edges; i++) {
    const j = (i + 1) % n, L = len(sub(P[j], P[i])), total = C[i].lout + C[j].lin;
    if (total > L) { const s = L / total; C[i].lout *= s; C[j].lin *= s; }
  }
  // A plain radius is a true circular arc: both tangents stay the same length.
  C.forEach((c, i) => { if (c.u && !Array.isArray(pts[i][2])) c.lin = c.lout = Math.min(c.lin, c.lout); });
  // The result depends only on what was written: one curve for each rounded
  // corner and one line for each edge, at every weight.
  const segs = [];
  for (let i = 0; i < n; i++) {
    const c = C[i];
    if (!c.u) continue;
    c.A = add(c.V, c.u, -c.lin); c.B = add(c.V, c.v, c.lout);
    if (pts[i][2]) {
      const kk = c.tau > 1e-3 ? Math.min(.98, (4 / 3) * Math.tan(c.tau / 4) / Math.tan(c.tau / 2) * kf) : .5;
      c.seg = { a: c.A, c1: add(c.A, sub(c.V, c.A), kk), c2: add(c.B, sub(c.V, c.B), kk), b: c.B, d0: c.u, d1: c.v };
    }
  }
  for (let i = 0; i < n; i++) {
    if (C[i].seg) segs.push(C[i].seg);
    if (i < edges) { const j = (i + 1) % n; segs.push({ a: C[i].B, b: C[j].A, d: unit(sub(P[j], P[i])) }); }
  }
  return segs;
}

// ---------- pen --------------------------------------------------------------
const penOffset = (d, a, b) => {
  const nx = -d[1], ny = d[0], q = Math.hypot(a * nx, b * ny) || 1;
  return [a * a * nx / q, b * b * ny / q];
};
function offsetSeg(s, side, a, b) {
  const t0 = tan(s, 0), t1 = tan(s, 1);
  const p0 = add(s.a, penOffset(t0, a, b), side), p3 = add(s.b, penOffset(t1, a, b), side);
  if (!s.c1) return { a: p0, b: p3, t0, t1, d: t0 };
  const m = add(at(s, .5), penOffset(tan(s, .5), a, b), side);
  const R = [(8 / 3) * (m[0] - (p0[0] + p3[0]) / 2), (8 / 3) * (m[1] - (p0[1] + p3[1]) / 2)];
  const det = -t0[0] * t1[1] + t1[0] * t0[1];
  const ratio = len(sub(p3, p0)) / (len(sub(s.b, s.a)) || 1);
  let al = len(sub(s.c1, s.a)) * ratio, be = len(sub(s.b, s.c2)) * ratio;
  if (Math.abs(det) > .2) {
    const x = (R[0] * -t1[1] + t1[0] * R[1]) / det, y = (t0[0] * R[1] - t0[1] * R[0]) / det;
    if (x > 0 && y > 0) { al = x; be = y; }
  }
  return { a: p0, c1: add(p0, t0, al), c2: add(p3, t1, -be), b: p3, t0, t1, d0: t0, d1: t1 };
}
const moveEnd = (s, end, to) => {
  if (end) { const d = sub(to, s.b); s.b = to; if (s.c2) s.c2 = add(s.c2, d); }
  else { const d = sub(to, s.a); s.a = to; if (s.c1) s.c1 = add(s.c1, d); }
};
const meet = (p, d, q, e) => {
  const det = d[0] * -e[1] + e[0] * d[1];
  if (Math.abs(det) < 1e-6) return null;
  const r = sub(q, p), t = (r[0] * -e[1] + e[0] * r[1]) / det;
  return add(p, d, t);
};
const revSeg = (s) => (s.c1 ? { a: s.b, c1: s.c2, c2: s.c1, b: s.a } : { a: s.b, b: s.a });
const strip = ({ a, b, c1, c2 }) => (c1 ? { a, c1, c2, b } : { a, b });
const close = (parts) => parts.map(strip);
const polygon = (pts) => pts.map((q, i) => ({ a: q, b: pts[(i + 1) % pts.length] }));
const flat = (segs, n = 8) => segs.flatMap((s) => Array.from({ length: n }, (_, i) => at(s, i / n)));
export const area = (segs) => {
  const pts = flat(segs); let A = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }
  return A / 2;
};
const wind = (segs, hole) => ({ hole, segs: (area(segs) > 0) === !hole ? segs : segs.slice().reverse().map(revSeg) });

// caps: 'h' or 'v' cut the end level or plumb; ext lengthens the end.
export function expand(path, closed, a, b, { capS, capE, extS = 0, extE = 0, land, landW = a, butt = false } = {}) {
  path = path.map((s) => ({ ...s }));
  if (!closed) {
    // A level or plumb end is written where the ink stops, so it projects
    // half a pen past its centre point. Slanted ends stay square to the stroke.
    const reach = (t) => (butt || (Math.abs(t[0]) > .05 && Math.abs(t[1]) > .05) ? 0 : Math.hypot(a * t[0], b * t[1]));
    const t0 = tan(path[0], 0), l0 = path[path.length - 1], t1 = tan(l0, 1);
    const es = extS + reach(t0), ee = extE + (land === undefined ? reach(t1) : 0);
    if (es) { const p = add(path[0].a, t0, -es); if (path[0].c1) path.unshift({ a: p, b: path[0].a, d: t0 }); else path[0].a = p; }
    if (ee) { const p = add(l0.b, t1, ee); if (l0.c1) path.push({ a: l0.b, b: p, d: t1 }); else l0.b = p; }
  }
  // land: the end rests on a stem. Raise it until the lower edge of the
  // stroke meets the given height at the stem's centre, then cut it plumb.
  if (land !== undefined && !path[path.length - 1].c1) {
    const l = path[path.length - 1];
    for (let i = 0; i < 4; i++) {
      const d = unit(sub(l.b, l.a)), o = penOffset(d, a, b);
      if (Math.abs(d[0]) < .05) break;
      l.b = [l.b[0], land + Math.abs(o[1] - o[0] * d[1] / d[0]) + landW * Math.abs(d[1] / d[0])];
      l.d = unit(sub(l.b, l.a));
    }
    capE = 'land';
  }
  const sides = [1, -1].map((side) => path.map((s) => offsetSeg(s, side, a, b)));
  const n = path.length;
  sides.forEach((off, k) => {
    const side = k ? -1 : 1;
    // Inside a turn tighter than the pen, the offset curve would fold back on
    // itself. Collapse it to the corner where its two neighbours meet.
    off.forEach((s, i) => {
      const src = path[i];
      if (!s.c1) return;
      const chord = sub(src.b, src.a), now = sub(s.b, s.a);
      const lost = chord[0] * now[0] + chord[1] * now[1] <= 0 || len(now) < .12 * len(chord);
      if (!lost) return;
      const m = meet(s.a, s.t0, s.b, s.t1) || s.a;
      s.a = s.b = s.c1 = s.c2 = m; s.folded = true;
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const s = off[i], q = off[(i + 1) % n];
      const cross = s.t1[0] * q.t0[1] - s.t1[1] * q.t0[0];
      if (Math.abs(cross) < .02) {
        const m = s.folded ? s.b : q.folded ? q.a : [(s.b[0] + q.a[0]) / 2, (s.b[1] + q.a[1]) / 2];
        if (!s.folded) moveEnd(s, 1, m);
        if (!q.folded) moveEnd(q, 0, m);
        continue;
      }
      // The turn alone decides how a corner is joined, so every weight agrees:
      // the inside goes through the corner of the centre line, the outside is
      // mitred, or bevelled when the turn is very sharp.
      const inner = cross * side > 0;
      const m = meet(s.b, s.t1, q.a, q.t0), turn = Math.atan2(Math.abs(cross), s.t1[0] * q.t0[0] + s.t1[1] * q.t0[1]);
      if (inner) s.pivot = path[i].b;
      else if (m && turn < 2.2) { moveEnd(s, 1, m); moveEnd(q, 0, m); } else s.bevel = true;
    }
  });
  const [L, R] = sides.map((off) => off.flatMap((s, i) => {
    const q = off[(i + 1) % n];
    if (s.pivot) return [s, { a: s.b, b: s.pivot }, { a: s.pivot, b: q.a }];
    return s.bevel ? [s, { a: s.b, b: q.a }] : [s];
  }));
  if (closed) {
    const A = close(L), B = close(R);
    const big = Math.abs(area(A)) > Math.abs(area(B));
    return [wind(big ? A : B, false), wind(big ? B : A, true)];
  }
  const cap = (kind, end) => {
    if (!kind) return;
    const i = end ? n - 1 : 0, c = end ? path[i].b : path[i].a;
    if (kind === 'land') {
      // lower edge to the foot of the stem, upper edge to the stem's centre
      const ends = sides.map((off) => off[i]), low = ends[0].b[1] < ends[1].b[1] ? 0 : 1;
      ends.forEach((s, k) => {
        const axis = k === low ? 1 : 0, value = k === low ? land : c[0];
        if (Math.abs(s.t1[axis]) > .05) moveEnd(s, 1, add(s.b, s.t1, (value - s.b[axis]) / s.t1[axis]));
      });
      return;
    }
    for (const off of sides) {
      const [axis, value] = Array.isArray(kind) ? kind : [kind];
      const s = off[i], t = end ? s.t1 : s.t0, p = end ? s.b : s.a, k = axis === 'h' ? 1 : 0;
      if (Math.abs(t[k]) < .05) continue;
      moveEnd(s, end, add(p, t, ((value ?? c[k]) - p[k]) / t[k]));
    }
  };
  cap(capS, 0); cap(capE, 1);
  const back = R.slice().reverse().map(revSeg);
  return [wind(close([...L, { a: L[L.length - 1].b, b: back[0].a }, ...back, { a: back[back.length - 1].b, b: L[0].a }]), false)];
}

export const ovalSegs = (cx, cy, rx, ry, k = .5523) => {
  const T = [cx, cy + ry], Rt = [cx + rx, cy], B = [cx, cy - ry], Lf = [cx - rx, cy];
  const q = (a, b, corner) => ({ a, c1: add(a, sub(corner, a), k), c2: add(b, sub(corner, b), k), b });
  return [q(T, Rt, [Rt[0], T[1]]), q(Rt, B, [Rt[0], B[1]]), q(B, Lf, [Lf[0], B[1]]), q(Lf, T, [Lf[0], T[1]])];
};

// ---------- glyph builder ------------------------------------------------------
// Coordinates are written for the outer box of the Regular: x 0..W, y 0..H.
// They are inset by half the pen, so a stroke at y = H ends exactly on the
// headline and a stem at x = W ends exactly on the right edge at any weight.
export function builder(p, W, { raw = false, sx = p.sx } = {}) {
  const { a, b, H } = p;
  const X = raw || !W ? (x) => x : (x) => a + (x / W) * (W * sx - 2 * a);
  const Y = raw ? (y) => y : (y) => b + (y / H) * (H - 2 * b);
  const width = raw || !W ? W : W * sx;
  const contours = [], anchors = {};
  let bar = null;
  const g = {
    X, Y, width,
    s(pts, o = {}) {
      const t = o.t || 1;
      const mapped = pts.map(([x, y, r]) => [X(x), Y(y), r]);
      const named = (c) => (c === 'base' ? ['h', 0] : c === 'head' ? ['h', H] : c);
      contours.push(...expand(route(mapped, o.closed), o.closed, a * t * (o.tx || 1), b * t * (o.ty || 1),
        { ...o, capS: named(o.capS), capE: named(o.capE), landW: a }));
      return g;
    },
    ring(cx, cy, rx, ry, o = {}) {
      const t = o.t || 1;
      // rx, ry are outer radii; the ring keeps them whatever the box width
      // the pen thins rather than close the counter in the heavy weights
      const ox = rx * (o.fixed === false ? sx : 1), pa = Math.min(a * t, (ox - 12) / 2), pb = Math.min(b * t, (ry - 12) / 2);
      contours.push(...expand(ovalSegs(X(cx), Y(cy), ox - pa, ry - pb, o.k), true, pa, pb));
      return g;
    },
    dot(x, y, d = p.dot, o = {}) {
      const cx = o.raw ? x : X(x), cy = o.raw ? y : Y(y);
      contours.push(wind(ovalSegs(cx, cy, d / 2, d / 2), false));
      return g;
    },
    poly(pts) { contours.push(wind(polygon(pts), false)); return g; },
    // headline: null spans the whole advance; otherwise [from, to] in box x,
    // where 'L' and 'R' reach the edges of the advance.
    matra(from = 'L', to = 'R') { bar = [from, to]; return g; },
    anchor(name, x, y, o = {}) { anchors[name] = [o.raw ? x : X(x), o.rawY || o.raw ? y : Y(y)]; return g; },
    done(l = 50, r = 50, o = {}) {
      l *= p.sb; r *= p.sb;
      if (o.zero) { l = 0; r = -width; }
      const shift = (pt) => [pt[0] + l, pt[1]];
      const moved = contours.map((c) => ({ hole: c.hole, segs: c.segs.map((s) => (s.c1 ? { a: shift(s.a), c1: shift(s.c1), c2: shift(s.c2), b: shift(s.b) } : { a: shift(s.a), b: shift(s.b) })) }));
      const adv = o.zero ? 0 : l + width + r;
      if (bar) {
        const over = 2;
        const x0 = bar[0] === 'L' ? -over : l + X(bar[0]) - a, x1 = bar[1] === 'R' ? adv + over : l + X(bar[1]) + a;
        moved.unshift(wind(polygon([[x0, H - p.th], [x1, H - p.th], [x1, H], [x0, H]]), false));
      }
      const out = {};
      for (const [k, v] of Object.entries(anchors)) out[k] = [v[0] + l, v[1]];
      return { adv, contours: moved, anchors: out };
    },
  };
  return g;
}
