// Type of Joy — drawing engine. Every glyph is drawn from parameters; nothing is traced.
// Units: 1000 per em, y up, baseline at 0. Shapes may overlap (nonzero fill).

const lerp = (a, b, t) => a + (b - a) * t;
const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const K = 0.5523;

// ---------- segments -------------------------------------------------------
export const ln = (a, b) => ({ a, b });
// quarter-style arc from a to b. start = 'h': leaves a horizontally, arrives vertically.
export const arc = (a, b, start, k = K, k2 = k) => {
  const corner = start === 'h' ? [b[0], a[1]] : [a[0], b[1]];
  return { a, c1: mixp(a, corner, k), c2: mixp(b, corner, k2), b };
};
const revSeg = (s) => (s.c1 ? { a: s.b, c1: s.c2, c2: s.c1, b: s.a } : { a: s.b, b: s.a });
export const rev = (path) => path.slice().reverse().map(revSeg);
const cub = (s) => (s.c1 ? s : { a: s.a, c1: mixp(s.a, s.b, 1 / 3), c2: mixp(s.a, s.b, 2 / 3), b: s.b });
export const at = (s, t) => {
  const c = cub(s), u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => w[0] * c.a[i] + w[1] * c.c1[i] + w[2] * c.c2[i] + w[3] * c.b[i]);
};
export const split = (s, t) => {
  if (!s.c1) { const m = mixp(s.a, s.b, t); return [ln(s.a, m), ln(m, s.b)]; }
  const p01 = mixp(s.a, s.c1, t), p12 = mixp(s.c1, s.c2, t), p23 = mixp(s.c2, s.b, t);
  const p012 = mixp(p01, p12, t), p123 = mixp(p12, p23, t), m = mixp(p012, p123, t);
  return [{ a: s.a, c1: p01, c2: p012, b: m }, { a: m, c1: p123, c2: p23, b: s.b }];
};
// parameter where the segment crosses axis (0 = x, 1 = y) value v; segment must be monotonic there
export const solve = (s, axis, v) => {
  let lo = 0, hi = 1;
  const f0 = at(s, 0)[axis] - v;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if ((at(s, mid)[axis] - v > 0) === (f0 > 0)) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
export const cut = (s, axis, v) => split(s, solve(s, axis, v));
export const poly = (...pts) => pts.slice(1).map((p, i) => ln(pts[i], p));

// ---------- contours -------------------------------------------------------
const same = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
const mk = (hole, parts) => {
  const segs = [];
  for (const s of parts.flat(Infinity)) {
    if (segs.length && !same(segs[segs.length - 1].b, s.a)) segs.push(ln(segs[segs.length - 1].b, s.a));
    if (!same(s.a, s.b)) segs.push(s);
  }
  if (!same(segs[segs.length - 1].b, segs[0].a)) segs.push(ln(segs[segs.length - 1].b, segs[0].a));
  return { segs, hole };
};
export const solid = (...parts) => mk(false, parts);
export const hole = (...parts) => mk(true, parts);
export const rect = (x0, y0, x1, y1) => solid(poly([x0, y0], [x1, y0], [x1, y1], [x0, y1]));
export const oval = (T, R, B, L, k = K) => [arc(T, R, 'h', k), arc(R, B, 'v', k), arc(B, L, 'h', k), arc(L, T, 'v', k)];

const flat = (segs, n = 10) => segs.flatMap((s) => Array.from({ length: n }, (_, i) => at(s, i / n)));
const area = (segs) => {
  const pts = flat(segs); let A = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }
  return A / 2;
};
const mapC = (c, f) => ({ hole: c.hole, segs: c.segs.map((s) => (s.c1 ? { a: f(s.a), c1: f(s.c1), c2: f(s.c2), b: f(s.b) } : { a: f(s.a), b: f(s.b) })) });
export const move = (cs, dx, dy = 0) => cs.map((c) => mapC(c, ([x, y]) => [x + dx, y + dy]));
export const mirror = (cs, w) => cs.map((c) => mapC(c, ([x, y]) => [w - x, y]));
export const turn = (cs, w, h) => cs.map((c) => mapC(c, ([x, y]) => [w - x, h - y])); // 180°
const bbox = (cs) => {
  let x0 = Infinity, x1 = -Infinity;
  for (const c of cs) if (!c.hole) for (const [x] of flat(c.segs, 16)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  return [x0, x1];
};
// final glyph: set sidebearings from the real outline, fix winding (solids CCW, holes CW)
const glyph = (lsb, rsb, cs) => {
  const [x0, x1] = bbox(cs);
  const out = move(cs, lsb - x0).map((c) => ((area(c.segs) > 0) === !c.hole ? c : { hole: c.hole, segs: rev(c.segs) }));
  return { adv: lsb + (x1 - x0) + rsb, contours: out };
};
// ---------- parameters -----------------------------------------------------
// m: 0 = grotesque pole (compact, calm, squarer joins) … 1 = geometric pole (circular, monoline).
// wght: 300 light, 400 regular, 900 black.
export function makeParams({ m = 0.5, wght = 400, alt = {} } = {}) {
  const w3 = (l, r, b) => (wght <= 400 ? lerp(l, r, (wght - 300) / 100) : lerp(r, b, (wght - 400) / 500));
  const P = (g0, g1 = g0) => lerp(w3(...g0), w3(...g1), m);
  const c = (v) => [v, v, v];
  const p = { m, wght, alt, w3 };
  p.caph = 700; p.asc = 732; p.desc = -192; p.os = 11; p.osc = 12;
  p.xh = P([496, 506, 522], [504, 516, 532]);
  // stroke weights
  p.V = P([46, 86, 196], [46, 86, 190]);       // lowercase stems
  p.Vc = P([50, 95, 214], [50, 94, 204]);      // cap stems
  p.Vr = P([48, 90, 192], [46, 87, 176]);      // round sides, lowercase
  p.H = P([43, 74, 126], [44, 79, 148]);       // round tops/bottoms, lowercase
  p.Vrc = P([52, 99, 208], [50, 95, 190]);
  p.Hc = P([46, 81, 140], [48, 86, 160]);
  p.bar = P([42, 72, 126], [43, 76, 140]);
  p.barc = P([45, 80, 146], [46, 83, 158]);
  p.diag = P([48, 90, 210], [48, 90, 204]);    // horizontal thickness of diagonals
  // curve character
  p.k = P(c(0.59), c(0.553));
  // widths
  p.ow = P([476, 492, 600], [520, 536, 590]);
  p.ew = P([462, 476, 580], [498, 512, 574]);
  p.nw = P([400, 424, 588], [422, 446, 576]);
  p.bw = P([446, 462, 606], [486, 502, 600]);
  p.aw = P([404, 428, 582], [422, 442, 568]);
  p.yw = P([440, 452, 590], [458, 472, 598]);
  // spacing
  p.sbS = P([70, 56, 30], [78, 66, 40]);
  p.sbR = P([36, 27, 15], [40, 32, 21]);
  p.space = P([230, 216, 190], [244, 232, 204]);
  // joins: how bowls and arches meet stems
  p.notch = P([0, 0, 0.59], [0, 0.02, 0.69]);  // outer curve starts this far inside the stem
  p.flat = P([0.20, 0.18, 0.15], [0, 0, 0.1]);   // counter flattened against the stem
  p.bk = P(c(0.59), c(0.553));                 // outer tension on the stem side
  p.bki = P(c(0.58), c(0.553));                 // counter tension on the stem side
  p.ak = P(c(0.58), c(0.553));
  p.aki = P(c(0.66), c(0.553));
  p.archY = P(c(0.84), c(1));                  // shoulder: vertical / horizontal radius
  p.archYL = P(c(0.9), c(1));
  p.archShift = P(c(0.03), c(0));
  p.branch = P([15, 16, 80], [0, 0, 54]);
  // e
  p.eGap = P([86, 66, 30], [96, 78, 36]);
  // dots
  p.dot = P([60, 104, 204], [68, 116, 216]);
  p.dotGap = P([84, 72, 34], [86, 74, 34]);
  // caps
  p.Ow = P([668, 682, 772], [724, 736, 784]);
  p.Cw = P([630, 644, 716], [684, 696, 736]);
  p.Gw = P([660, 674, 752], [700, 714, 762]);
  p.Tw = P([544, 560, 616], [556, 570, 620]);
  p.Rw = P([512, 532, 656], [516, 536, 644]);
  p.Jw = P([390, 410, 540], [318, 340, 486]);
  p.Fw = P([440, 456, 520], [430, 448, 510]);
  p.sbSc = P([82, 68, 32], [90, 76, 36]);
  p.sbRc = P([44, 36, 19], [48, 40, 25]);
  return p;
}

// ---------- shared parts ---------------------------------------------------
// bowl on a left stem occupying x 0..V; right extreme at x = W
function bowl(p, W, top = p.xh + p.os, bot = -p.os) {
  const V = p.V, cy = (top + bot) / 2, k = p.k;
  const xL = V * p.notch, cxo = (xL + W) / 2;
  const To = [cxo, top], Ro = [W, cy], Bo = [cxo, bot], Lo = [xL, cy];
  const xLi = V * (1 - p.flat), xRi = W - p.Vr, cxi = (V + xRi) / 2;
  const Ti = [cxi, top - p.H], Ri = [xRi, cy], Bi = [cxi, bot + p.H], Li = [xLi, cy];
  return [
    solid(arc(To, Ro, 'h', k), arc(Ro, Bo, 'v', k), arc(Bo, Lo, 'h', p.bk), arc(Lo, To, 'v', p.bk)),
    hole(arc(Ti, Ri, 'h', k), arc(Ri, Bi, 'v', k), arc(Bi, Li, 'h', p.bki), arc(Li, Ti, 'v', p.bki)),
  ];
}
// arch springing from a left stem at x0..x0+V, landing on a right leg x1-V..x1
function arch(p, x0, x1) {
  if (p.geometric) return geometricArch(p,x0,x1);
  const V = p.V, top = p.xh + p.os, Ha = p.H;
  const xL = x0 + V * p.notch, xto = lerp(xL, x1, 0.5 + p.archShift);
  const ys = top - (x1 - xto) * p.archY, yL = top - (xto - xL) * p.archYL;
  const To = [xto, top], Ro = [x1, ys], Lo = [xL, yL];
  const Ti = [xto, top - Ha], Ri = [x1 - V, ys], Li = [x0 + V * (1 - p.flat), yL - p.branch];
  return solid(ln([x1, 0], Ro), rev([arc(To, Ro, 'h', p.k)]), arc(To, Lo, 'h', p.ak),
    rev([arc(Ti, Li, 'h', p.aki)]), arc(Ti, Ri, 'h', p.k), ln(Ri, [x1 - V, 0]));
}
// stem on the right (xr-V..xr) that curls left at the bottom and ends in a flat, upward-facing cut.
// ext: where the cut sits relative to the hook's leftmost point (negative = before it, positive = above it)
function hook(p, { xr, V, ytop, bot, xl, ry, ext, Hh, Vt, k = p.k }) {
  const cx = (xl + xr) / 2, ys = bot + ry;
  const yt = Math.max(ys + ext, bot + Hh + (ry - Hh) * 0.4);
  const Bo = [cx, bot], Lo = [xl, ys], Bi = [cx, bot + Hh], Li = [xl + Vt, ys];
  const oA = arc(Bo, Lo, 'h', k), iA = arc(Bi, Li, 'h', k);
  const o2 = yt < ys ? [cut(oA, 1, yt)[0]] : [oA, ln(Lo, [xl, yt])];
  const i2 = yt < ys ? [cut(iA, 1, yt)[0]] : [iA, ln(Li, [xl + Vt, yt])];
  return solid(ln([xr, ytop], [xr, ys]), arc([xr, ys], Bo, 'v', k), o2, rev(i2),
    rev([arc([xr - V, ys], Bi, 'v', k)]), ln([xr - V, ys], [xr - V, ytop]));
}

// ---------- glyphs ---------------------------------------------------------
const G = {};

G.o = (p) => {
  const W = p.ow, cy = p.xh / 2, cx = W / 2, top = p.xh + p.os, bot = -p.os;
  return glyph(p.sbR, p.sbR, [
    solid(oval([cx, top], [W, cy], [cx, bot], [0, cy], p.k)),
    hole(oval([cx, top - p.H], [W - p.Vr, cy], [cx, bot + p.H], [p.Vr, cy], p.k)),
  ]);
};

// Use a short convex end on the open curves in the soft cut.
function softEnd(from, to, rise) {
  const a=from.b, b=to.b, dx=(b[0]-a[0])*.13;
  return {a, c1:[a[0]+dx,a[1]+rise], c2:[b[0]-dx,b[1]+rise], b};
}

G.e = (p) => {
  const W = p.ew, top = p.xh + p.os, bot = -p.os, cx = W / 2, k = p.k, Vr = p.Vr;
  const H = p.H * p.w3(1, 1, 0.88), bar = p.bar * p.w3(1, 1, 0.72);
  const ybb = p.xh * p.w3(0.5, 0.5, 0.515) - bar / 2, ybt = ybb + bar, cy = p.xh / 2, yt = p.hooks ? p.hooks.lower : ybb - p.eGap - (p.soft ? Vr*.09 : 0);
  const To = [cx, top], Bo = [cx, bot], Lo = [0, cy], Ro = [W, ybb];
  const Ti = [cx, top - H], Bi = [cx, bot + H];
  const xe = W * 0.985;
  const oBR = cut(arc(Bo, [xe, cy], 'h', k), 1, yt)[0];
  const iBR = cut(arc(Bi, [xe - Vr * 0.96, cy], 'h', k), 1, yt+(p.grotesk ? Vr*.12 : p.soft ? Vr*.06 : p.text&&!p.mono?Vr*p.w3(.2,.2,.04):0))[0];
  return glyph(p.sbR, p.sbR * 0.96, [
    solid(ln(Ro, [Vr, ybb]), arc([Vr, ybb], Bi, 'v', k), iBR, p.soft?softEnd(iBR,oBR,Vr*.18):[], rev([oBR]), arc(Bo, Lo, 'h', k), arc(Lo, To, 'v', k), arc(To, Ro, 'h', k)),
    hole(arc([Vr, ybt], Ti, 'v', k), arc(Ti, [W - Vr, ybt], 'h', k)),
  ]);
};

G.p = (p) => glyph(p.sbS, p.sbR, [rect(0, p.desc, p.V, p.xh), ...bowl(p, p.bw)]);
G.b = (p) => glyph(p.sbS, p.sbR, [rect(0, 0, p.V, p.asc), ...bowl(p, p.bw)]);
G.q = (p) => glyph(p.sbR, p.sbS, mirror([rect(0, p.desc, p.V, p.xh), ...bowl(p, p.bw)], p.bw));
G.d = (p) => glyph(p.sbR, p.sbS, mirror([rect(0, 0, p.V, p.asc), ...bowl(p, p.bw)], p.bw));
// single-storey a
G.a1 = (p) => glyph(p.sbR, p.sbS, mirror([rect(0, 0, p.V, p.xh), ...bowl(p, p.bw)], p.bw));

G.n = (p) => glyph(p.sbS, p.sbS * 0.94, [rect(0, 0, p.V, p.xh), arch(p, 0, p.nw)]);
G.h = (p) => glyph(p.sbS, p.sbS * 0.94, [rect(0, 0, p.V, p.asc), arch(p, 0, p.nw)]);
G.u = (p) => glyph(p.sbS * 0.94, p.sbS, turn([rect(0, 0, p.V, p.xh), arch(p, 0, p.nw)], p.nw, p.xh));
G.l = (p) => glyph(p.sbS, p.sbS, [rect(0, 0, p.V, p.asc)]);

G.i = (p) => {
  const D = p.dot, cx = p.V / 2, y0 = p.xh + p.dotGap, r = D / 2;
  return glyph(p.sbS, p.sbS, [rect(0, 0, p.V, p.xh),
    solid(oval([cx, y0 + D], [cx + r, y0 + r], [cx, y0], [cx - r, y0 + r], K))]);
};

G.y = (p) => {
  const W = p.yw, s = p.diag, xh = p.xh, d = p.desc, cx = W * 0.5;
  const tap = p.w3(1, 0.97, 0.84);                          // strokes thin a little into the join
  const a = cx - s / 2, slope = (W - cx - s / 2) / xh;      // dx per unit y on the right arm
  const xr = (y) => cx + s / 2 + y * slope;                 // right arm, outer edge
  const yc = (s * (2 * tap - 1)) / (slope + a / xh);        // crotch height
  if (p.hooked) {
    // Let the diagonal turn into a short horizontal foot, echoing the Q.
    const tip = W * .055, h = p.H * .96, exit = xr(0), joint = [xr(-22),-22];
    const outside = { a:joint, c1:[exit-66*slope,-66], c2:[exit-80,d], b:[tip,d] };
    const inside = { a:[tip,d+h], c1:[a-34,d+h], c2:[a-16*slope,-16], b:[a,0] };
    return glyph(p.sbS*.34,p.sbS*.34,[solid(poly(
      [0,xh],[s,xh],[xr(yc)-s*tap,yc],[W-s,xh],[W,xh],joint),outside,inside,ln([a,0],[0,xh]))]);
  }
  return glyph(p.sbS * 0.34, p.sbS * 0.34, [solid(poly(
    [0, xh], [s, xh], [xr(yc) - s * tap, yc], [W - s, xh], [W, xh], [xr(d), d], [xr(d) - s, d], [a, 0], [0, xh]))]);
};

G.f = (p) => {
  const V = p.V, k = p.k, top = p.asc + p.os, Hf = p.H * p.w3(1, 0.98, 0.9);
  const over = p.w3(50, 80, 96), right = p.w3(62, 98, 112);   // crossbar overhangs
  const x0 = over, rin = p.w3(112, 108, 90), rx = V + rin, ry = rx * p.w3(0.98, 0.94, 0.86);
  const xto = x0 + rx, ys = top - ry, xend = xto + Math.min(rx * 0.3, rin * 0.6);
  const To = [xto, top], Ti = [xto, top - Hf];
  if (p.flatF) {
    // A horizontal shelf above the crossbar, with the same turn as J.
    const end = xto + p.w3(26,32,28);
    return glyph(p.sbS*.42, p.sbS*.23, [
      solid(ln([x0,0],[x0,ys]), arc([x0,ys],To,'v',k),
        poly(To,[end,top],[end,top-Hf],Ti),
        arc(Ti,[x0+V,ys],'h',k),ln([x0+V,ys],[x0+V,0])),
      rect(0,p.xh-p.bar,end,p.xh),
    ]);
  }
  const oR = cut(arc(To, [xto + rx, ys], 'h', k), 0, xend)[0];
  const iR = cut(arc(Ti, [xto + rin, ys], 'h', k), 0, xend)[0];
  return glyph(p.sbS * 0.46, p.sbS * 0.1, [
    solid(ln([x0, 0], [x0, ys]), arc([x0, ys], To, 'v', k), oR, rev([iR]), rev([arc([x0 + V, ys], Ti, 'v', k)]), ln([x0 + V, ys], [x0 + V, 0])),
    rect(0, p.xh - p.bar, x0 + V + right, p.xh),
  ]);
};

// double-storey a
G.a2 = (p) => {
  const W = p.aw, V = p.V, xh = p.xh, top = xh + p.os, bot = -p.os, k = p.k, Vr = p.Vr, w3 = p.w3;
  const xs = W - V;
  const Ht = p.H * w3(1, 1, 0.86), Hbot = p.H * w3(1, 1, 0.8), Hb = p.H * w3(0.92, 0.92, 0.62);
  // stem + top arch, ending in a flat cut on the left
  const xto = W * 0.5, ys = top - (W - xto) * (p.geometric ? .88 : .8);
  const To = [xto, top], Ro = [W, ys], Ti = [xto, top - Ht], Ri = [xs, ys];
  const xlt = W * 0.07, ryT = (xto - xlt) * 0.86, yt = xh * w3(0.71, 0.705, 0.7);
  const oL = cut(arc(To, [xlt, top - ryT], 'h', k), 1, yt)[0];
  const iL = cut(arc(Ti, [xlt + Vr * w3(0.98, 0.98, 0.9), top - ryT], 'h', k), 1, yt)[0];
  const top_ = solid(ln([W, 0], Ro), rev([arc(To, Ro, 'h', k)]), oL, rev([iL]), arc(Ti, Ri, 'h', k), ln(Ri, [xs, 0]));
  // bowl
  const ybt = xh * w3(0.6, 0.595, 0.585), ybc = (ybt + bot) / 2 - xh * 0.012, VrB = Vr * w3(1, 1, 0.92);
  // the top stroke leaves the stem flat, then turns into a round left side
  const cw = xs - VrB;
  const Tb = [W * (p.geometric ? .392 : .47), ybt], Lb = [0, ybc], Bb = [W * (p.geometric ? .392 : .385), bot], Rb = [xs + V * 0.24, ybc + xh * 0.055];
  const Tc = [VrB + cw * 0.46, ybt - Hb], Tc2 = [xs - cw * 0.16, ybt - Hb], Lc = [VrB, ybc], Bc = [W * 0.43, bot + Hbot], Rc = [xs + V * 0.12, ybc];
  return glyph(p.sbR * 1.15, p.sbS, [top_,
    solid(ln([xs + V * 0.3, ybt], Tb), arc(Tb, Lb, 'h', k), arc(Lb, Bb, 'v', k), arc(Bb, Rb, 'h', 0.54)),
    hole(ln(Tc2, Tc), arc(Tc, Lc, 'h', k), arc(Lc, Bc, 'v', k), arc(Bc, Rc, 'h', p.geometric ? .56 : .64), arc(Rc, Tc2, 'v', p.geometric ? .60 : .72)),
  ]);
};
G.a = (p) => (p.alt.a === 1 ? G.a1(p) : G.a2(p));

G.g = (p) => {
  const W = p.bw, V = p.V, bot = p.desc - p.w3(4, 4, 14);
  const ry = p.w3(146, 150, 166);
  const tail = hook(p, { xr: W, V, ytop: p.xh, bot, xl: W * 0.05, ry, ext: -ry * p.w3(0.22, 0.2, 0.05), Hh: p.H * p.w3(1, 1, 0.88), Vt: p.Vr });
  return glyph(p.sbR, p.sbS, [...mirror(bowl(p, W), W), tail]);
};

// ---------- capitals -------------------------------------------------------
G.T = (p) => {
  const W = p.Tw, x0 = (W - p.Vc) / 2;
  return glyph(p.sbSc * 0.32, p.sbSc * 0.32, [rect(0, p.caph - p.barc, W, p.caph), rect(x0, 0, x0 + p.Vc, p.caph)]);
};
G.F = (p) => {
  const W = p.Fw, V = p.Vc, ym = p.caph * 0.545;
  return glyph(p.sbSc, p.sbSc * 0.3, [rect(0, 0, V, p.caph), rect(0, p.caph - p.barc, W, p.caph), rect(0, ym - p.barc, W * 0.92, ym)]);
};
G.J = (p) => {
  const W = p.Jw, V = p.Vc, bot = -p.osc;
  if (p.shortJ) {
    const radius = V + p.w3(130,125,94), x = W-radius, y = bot+radius;
    return glyph(p.sbRc*.55,p.sbSc,[
      solid(ln([W,p.caph],[W,y]), arc([W,y],[x,bot],'v',p.k),
        poly([x,bot],[0,bot],[0,bot+p.Hc],[x,bot+p.Hc]),
        arc([x,bot+p.Hc],[W-V,y],'h',p.k),ln([W-V,y],[W-V,p.caph])),
    ]);
  }
  const ry = (W / 2) * lerp(1, 0.92, p.m);
  return glyph(p.sbRc * 0.5, p.sbSc, [hook(p, { xr: W, V, ytop: p.caph, bot, xl: 0, ry, ext: ry * lerp(0.06, 0.16, p.m), Hh: p.Hc, Vt: p.Vrc * 0.98 })]);
};
const capRing = (p, W) => {
  const top = p.caph + p.osc, bot = -p.osc, cy = p.caph / 2, cx = W / 2, k = p.k;
  return {
    top, bot, cy, cx, k,
    To: [cx, top], Ro: [W, cy], Bo: [cx, bot], Lo: [0, cy],
    Ti: [cx, top - p.Hc], Ri: [W - p.Vrc, cy], Bi: [cx, bot + p.Hc], Li: [p.Vrc, cy],
  };
};
G.O = (p) => {
  const r = capRing(p, p.Ow);
  return glyph(p.sbRc, p.sbRc, [solid(oval(r.To, r.Ro, r.Bo, r.Lo, r.k)), hole(oval(r.Ti, r.Ri, r.Bi, r.Li, r.k))]);
};
G.C = (p) => {
  const r = capRing(p, p.Cw), k = r.k;
  const ytt = p.caph * (p.mono ? .658 : p.text ? p.w3(.743,.743,.695) : lerp(0.7, 0.685, p.m)), ytb = p.caph-ytt;
  const angle = p.grotesk ? p.Hc*.13 : 0;
  const oT = cut(arc(r.To, r.Ro, 'h', k), 1, ytt-angle*.5)[0], iT = cut(arc(r.Ti, r.Ri, 'h', k), 1, ytt+angle*.5)[0];
  const oB = cut(arc(r.Bo, r.Ro, 'h', k), 1, ytb+angle*.5)[0], iB = cut(arc(r.Bi, r.Ri, 'h', k), 1, ytb-angle*.5)[0];
  return glyph(p.sbRc, p.sbRc * 0.7, [solid(rev([oT]), arc(r.To, r.Lo, 'h', k), arc(r.Lo, r.Bo, 'v', k), oB,
    p.soft?softEnd(oB,iB,p.Vrc*.32):[], rev([iB]), arc(r.Bi, r.Li, 'h', k),
    arc(r.Li, r.Ti, 'v', k), iT, p.soft?softEnd(iT,oT,-p.Vrc*.32):[])]);
};
// G without a spur: the bowl runs straight up into the bar
G.G1 = (p) => {
  const W = p.Gw, r = capRing(p, W), k = r.k, bar = p.barc * p.w3(1, 1, 0.8);
  const ytt = p.caph * 0.69, ybt = p.caph * p.w3(0.47, 0.47, 0.52), xbl = W * p.w3(0.5, 0.5, 0.47);
  const oT = cut(arc(r.To, r.Ro, 'h', k), 1, ytt)[0], iT = cut(arc(r.Ti, r.Ri, 'h', k), 1, ytt)[0];
  const Rb = [W, ybt], Rbi = [W - p.Vrc, ybt - bar];
  return glyph(p.sbRc, p.sbSc * 0.7, [solid(rev([oT]), arc(r.To, r.Lo, 'h', k), arc(r.Lo, r.Bo, 'v', k), arc(r.Bo, Rb, 'h', k),
    poly(Rb, [xbl, ybt], [xbl, ybt - bar], Rbi), arc(Rbi, r.Bi, 'v', k), arc(r.Bi, r.Li, 'h', k), arc(r.Li, r.Ti, 'v', k), iT)]);
};
// G with a spur: a short upright stem carries the bar
G.G2 = (p) => {
  const W = p.Gw * 0.985, r = capRing(p, W), k = r.k, bar = p.barc * p.w3(1, 1, 0.8), Vs = p.Vc * 0.96;
  const ytt = p.caph * 0.7, ybt = p.caph * p.w3(0.47, 0.475, 0.51), xbl = W * p.w3(0.54, 0.53, 0.5);
  const oT = cut(arc(r.To, r.Ro, 'h', k), 1, ytt)[0], iT = cut(arc(r.Ti, r.Ri, 'h', k), 1, ytt)[0];
  const yri = lerp(r.Bi[1], ybt - bar, 0.62);
  const Rs = [W - Vs * 0.3, yri + p.Hc * 0.5], Rsi = [W - Vs * 0.92, yri];
  return glyph(p.sbRc, p.sbSc * 0.9, [
    solid(rev([oT]), arc(r.To, r.Lo, 'h', k), arc(r.Lo, r.Bo, 'v', k), arc(r.Bo, Rs, 'h', k),
      rev([arc(r.Bi, Rsi, 'h', k)]), arc(r.Bi, r.Li, 'h', k), arc(r.Li, r.Ti, 'v', k), iT),
    rect(W - Vs, 0, W, ybt), rect(xbl, ybt - bar, W, ybt),
  ]);
};
G.G = (p) => (p.alt.G === 1 ? G.G1(p) : G.G2(p));
G.Q = (p) => {
  const W = p.Ow, r = capRing(p, W), s = p.Vc * 1.42;
  const ring = [solid(oval(r.To, r.Ro, r.Bo, r.Lo, r.k)), hole(oval(r.Ti, r.Ri, r.Bi, r.Li, r.k))];
  if (p.alt.Q === 1) { // diagonal tail, through the bowl
    const y1 = p.caph * (p.longQ ? p.w3(.31,.31,.375) : p.w3(.29,.28,.3));
    const start = W * (p.longQ ? p.w3(.49,.49,.42) : .52);
    return glyph(p.sbRc, p.sbRc * 0.6, [...ring,
      solid(poly([start, y1], [start + s, y1], [W * 0.95 + s * 0.42, 0], [W * 0.95 - s * 0.58, 0]))]);
  }
  if (p.flatQ) {
    // Set the foot on the overshoot, tangent to the lower bowl.
    return glyph(p.sbRc,p.sbRc*1.15,[...ring,rect(r.cx,r.bot,W*1.015,r.bot+p.Hc)]);
  }
  // flat tail: a foot along the baseline that grows out of the bowl
  const th = p.barc * 0.98, iBR = arc(r.Bi, r.Ri, 'h', r.k);
  const x1 = at(iBR, solve(iBR, 1, th))[0];
  return glyph(p.sbRc, p.sbSc * 0.78 + p.w3(0, 0, 34), [...ring, rect(x1, 0, W * 1.0, th)]);
};
G.R = (p) => {
  const W = p.Rw, V = p.Vc, k = p.k, Hc = p.Hc * p.w3(0.98, 0.98, 0.86);
  const yw = p.caph * p.w3(0.455, 0.455, 0.44), ry = (p.caph - yw) / 2, ym = yw + ry;   // bowl spans yw..caph
  const Wb = W * lerp(0.954, 0.95, p.m), rx = ry * lerp(0.9, 1, p.m), xa = Wb - rx;
  const ryi = ry - Hc, rxi = Math.max(rx - p.Vrc, ryi * 0.55), xai = Wb - p.Vrc - rxi;
  const s = V * p.w3(1.12, 1.12, 1.01), oBR = arc([Wb, ym], [xa, yw], 'v', k);
  const xmax = at(oBR, solve(oBR, 1, yw + Hc * 0.5))[0] - s - 4, xlt = Math.min(V + (Wb - V) * lerp(0.31, 0.22, p.m) - p.w3(0,0,0.075), xmax);
  // The curved leg starts in the lower stroke of the bowl. Keeping the two
  // arcs concentric at the foot avoids a pinch in the light weights.
  const x = V + (W - V) * .27, y = p.w3(140,132,110);
  const leg = p.curvedR
    ? solid(arc([x,yw+Hc],[W,y],'h',.60),poly([W,y],[W,0],[W-V,0],[W-V,y]),
        arc([W-V,y],[x,yw],'v',.58))
    : solid(poly([xlt,yw+Hc*.5],[xlt+s,yw+Hc*.5],[W,0],[W-s,0]));
  return glyph(p.sbSc, p.curvedR ? p.sbSc*.86 : p.sbSc * 0.42, [
    rect(0, 0, V, p.caph),
    solid(ln([V * 0.5, p.caph], [xa, p.caph]), arc([xa, p.caph], [Wb, ym], 'h', k), arc([Wb, ym], [xa, yw], 'v', k), ln([xa, yw], [V * 0.5, yw])),
    hole(ln([V, p.caph - Hc], [xai, p.caph - Hc]), arc([xai, p.caph - Hc], [Wb - p.Vrc, ym], 'h', k), arc([Wb - p.Vrc, ym], [xai, yw + Hc], 'v', k), ln([xai, yw + Hc], [V, yw + Hc])),
    leg,
  ]);
};

// The remaining lowercase
G.m = (p) => {
  const w = p.nw * (p.pick?p.pick(.903,.9,.899,.904):p.w3(.9,.91,.94));
  return glyph(p.sbS,p.sbS,[rect(0,0,p.V,p.xh),arch(p,0,w),arch(p,w-p.V,2*w-p.V)]);
};
G.r = (p) => {
  const x = p.nw * .72, y = p.xh + p.os;
  const left = [p.V * p.notch, y - x * .91];
  return glyph(p.sbS,p.sbR,[rect(0,0,p.V,p.xh),solid(
    arc(left,[x,y],'v',p.ak), arc([x,y-p.V],[p.V*.96,left[1]-p.branch],'h',p.aki))]);
};
G.c = p => G.C({...p,caph:p.xh,osc:p.os,Cw:p.ow*.965,Vrc:p.Vr,Hc:p.H,sbRc:p.sbR});
G.j = p => {
  const x=p.V, y=p.desc, r=p.w3(144,168,250);
  const dot=G.i(p).contours[1];
  return glyph(-p.sbR, p.sbS, [
    solid(ln([x,p.xh],[x,y+r]),arc([x,y+r],[x-r,y],'v',p.k),
          arc([x-r,y+p.H],[0,y+r],'h',p.k),ln([0,y+r],[0,p.xh])),
    ...move([dot],-p.sbS-(p.dot-x)/2)]);
};
G.t = p => {
  const x=p.w3(80,85,91), r=p.V+(p.pick?p.pick(56,50,45,41):p.w3(78,74,60));
  const w=x+r+(p.pick?p.pick(61,65,68,70):32);
  return glyph(p.sbS*.3,p.sbR,[rect(0,p.xh-p.bar,w,p.xh),
    solid(ln([x,p.xh+124],[x,r]),arc([x,r],[x+r,0],'v',p.k),
      poly([w,0],[w,p.H],[x+r,p.H]),arc([x+r,p.H],[x+p.V,r],'h',p.k),
      ln([x+p.V,r],[x+p.V,p.xh+124]))]);
};

// Original spine for the capital, dollar sign and early studies.
function snake(w,h,v,b,os,sb) {
  const x=w/2, t=h+os, m=h/2, l=h*.72, r=h*.285;
  const curve = (a,c1,c2,end) => ({a,c1,c2,b:end});
  return glyph(sb,sb,[solid(
    arc([w*.97,l],[x,t],'v',.6), arc([x,t],[w*.03,l],'h',.59),
    curve([w*.03,l],[w*.03,m-b*.75],[w-v,m+b*.01],[w-v,r]),
    arc([w-v,r],[x,b-os],'v',.59),arc([x,b-os],[v,r],'h',.6),
    arc([0,r],[x,-os],'v',.6),arc([x,-os],[w,r],'h',.58),
    curve([w,r],[w,m+b*.78],[w*.03+v,m-b*.01],[w*.03+v,l]),
    arc([w*.03+v,l],[x,t-b],'v',.58),arc([x,t-b],[w*.97-v,l],'h',.59)
  )]);
}
G.s = p => snake(p.ew*.91,p.xh,p.Vr*.92,p.H*p.w3(.98,.95,.8),p.os,p.sbR);
G.S = p => snake(p.Rw,p.caph,p.Vrc*.96,p.Hc,p.osc,p.sbRc);

function vee(w,h,s,sb) {
  const x=w/2, a=s*.62;
  return glyph(sb,sb,[solid(poly([0,h],[s,h],[x,h*(1-(x-s)/(x-a))],
    [w-s,h],[w,h],[x+a,0],[x-a,0]))]);
}
G.v=p=>vee(p.yw,p.xh,p.diag,p.sbS*.32);
G.V=p=>vee(p.Tw+p.Vc*.5,p.caph,p.Vc*1.07,p.sbSc*.2);
function doubleV(w,h,s,sb){
  const x=w/2, a=s*.58, y=h*(s-a)/(x/2-a);
  const half=solid(poly([0,h],[s,h],[x/2,y],[x-s*.55,h],[x+s*.55,h],[x/2+a,0],[x/2-a,0]));
  return glyph(sb,sb,[half,...mirror([half],w)]);
}
// Text w has a single outline. Intersect the parallel stroke edges so the
// two upper counters and the lower notch stay open at small UI sizes.
function textW(w,h,s,sb) {
  const mid=w/2, foot=w*.258, halfFoot=s*.60, halfPeak=s*.56;
  const left=foot-halfFoot, right=foot+halfFoot, inner=s*.94;
  const outerSlope=left/h;
  const innerSlope=(mid-halfPeak-right+inner)/h;
  const y=(s+inner-2*halfFoot)/(outerSlope+innerSlope);
  const x=s+left-outerSlope*y;
  const notch=(mid-right)/innerSlope;
  return glyph(sb,sb,[solid(poly(
    [0,h],[s,h],[x,y],[mid-halfPeak,h],[mid+halfPeak,h],[w-x,y],[w-s,h],[w,h],
    [w-left,0],[w-right,0],[mid,notch],[right,0],[left,0]
  ))]);
}
G.w=p=>(p.text&&!p.mono ? textW : doubleV)(
  p.yw*p.w3(1.56,1.56,1.66),p.xh,p.diag*p.w3(.94,.94,.83),p.sbS*.32);
G.W=p=>doubleV(p.Ow*p.w3(1.23,1.23,1.34),p.caph,p.Vc*p.w3(1,1,.88),p.sbSc*.24);
function cross(w,h,s,sb) {
  const stroke=solid(poly([0,h],[s,h],[w,0],[w-s,0]));
  return glyph(sb,sb,[stroke,...mirror([stroke],w)]);
}
G.x=p=>cross(p.yw,p.xh,p.diag*1.11,p.sbS*.36);
G.X=p=>cross(p.Tw+p.Vc*.42,p.caph,p.Vc*1.19,p.sbSc*.24);
function zig(w,h,s,b,sb) {
  return glyph(sb,sb,[solid(poly([0,0],[w,0],[w,b],[s*1.13,b],[w,h-b*.92],[w,h],
    [w*.025,h],[w*.025,h-b],[w-s*1.13,h-b],[0,b*.92]))]);
}
G.z=p=>zig(p.ew*.9,p.xh,p.V,p.bar,p.sbR);
G.Z=p=>zig(p.Tw,p.caph,p.Vc,p.barc,p.sbRc);
function fork(w,h,asc,s,sb) {
  const arm = s*1.33;
  const start = h*.43 - s*.61;
  const lower = x => start + (h-start)*(x-s)/(w-s);
  const left = w*.52-s*.46, right = w*.52+s*.36;
  return glyph(sb,sb*.42,[rect(0,0,s,asc),solid(poly(
    [s,h*.43+s*.35],[w-arm,h],[w,h],[right,lower(right)],
    [w,0],[w-s*1.24,0],[left,lower(left)],[s,start]))]);
}
G.k=p=>fork(p.nw*1.04,p.xh,p.asc,p.V,p.sbS);
G.K=p=>fork(p.Tw,p.caph,p.caph,p.Vc,p.sbSc);

G.I=p=>glyph(p.sbSc,p.sbSc,[rect(0,0,p.Vc,p.caph)]);
G.H=p=>{
  const w=p.Rw, v=p.Vc, y=(p.caph-p.barc)/2;
  return glyph(p.sbSc,p.sbSc,[rect(0,0,v,p.caph),rect(w-v,0,w,p.caph),rect(0,y,w,y+p.barc)]);
};
G.L=p=>glyph(p.sbSc,p.sbRc*.62,[rect(0,0,p.Vc,p.caph),rect(0,0,p.Fw,p.barc)]);
G.E=p=>glyph(p.sbSc,p.sbRc,[...G.F(p).contours,rect(p.sbSc,0,p.sbSc+p.Fw,p.barc)]);
G.U=p=>{
  const w=p.Rw*1.03;
  return glyph(p.sbSc,p.sbSc,[hook(p,{xr:w,V:p.Vc,ytop:p.caph,bot:-p.osc,xl:0,ry:w*.49,
    ext:p.caph+p.osc-w*.49,Hh:p.Hc,Vt:p.Vc})]);
};
G.A=p=>{
  const w=p.Tw+p.Vc*.62,x=w/2,v=p.Vc*1.08,a=v*.67,h=p.caph;
  const y=h*p.w3(.23,.22,.155), inset=(x-a)*(y+p.barc*.95)/h+v*.32;
  return glyph(p.sbSc*.2,p.sbSc*.2,[solid(poly([0,0],[x-a,h],[x+a,h],[w,0],[w-v,0],
    [x,h*(x-v)/(x-a)],[v,0])),rect(inset,y,w-inset,y+p.barc*.95)]);
};
G.Y=p=>{
  const w=p.Tw+p.Vc*.42, x=w/2,v=p.Vc,h=p.caph;
  return glyph(p.sbSc*.2,p.sbSc*.2,[solid(poly([0,h],[v*1.18,h],[x,h*.4+v*.63],[w-v*1.18,h],
    [w,h],[x+v/2,h*.4-v*.21],[x+v/2,0],[x-v/2,0],[x-v/2,h*.4-v*.21]))]);
};
G.N=p=>{
  const w=p.Rw*1.06, v=p.Vc,h=p.caph;
  return glyph(p.sbSc,p.sbSc,[rect(0,0,v,h),rect(w-v,0,w,h),
    solid(poly([0,h],[v,h],[w,0],[w-v,0]))]);
};
G.M=p=>{
  const w=p.Ow*1.06+p.Vc*.28, v=p.Vc*.94, h=p.caph,x=w/2;
  const arm=solid(poly([0,h],[v*1.25,h],[x+v*.52,0],[x-v*.52,0]));
  return glyph(p.sbSc,p.sbSc,[rect(0,0,v,h),rect(w-v,0,w,h),arm,...mirror([arm],w)]);
};
G.P=p=>{
  const r=G.R(p);
  return glyph(p.sbSc,p.sbRc,r.contours.slice(0,3));
};
function lobe(p,w,y0,y1,th){
  const mid=(y1+y0)/2, x=w-Math.min((y1-y0)/2,w*.49), v=p.Vc, k=p.k;
  const xi=Math.max(v+10,x-p.Vrc*.15);
  return [
    solid(ln([0,y1],[x,y1]),arc([x,y1],[w,mid],'h',k),arc([w,mid],[x,y0],'v',k),ln([x,y0],[0,y0])),
    hole(ln([v,y1-th],[xi,y1-th]),arc([xi,y1-th],[w-p.Vrc,mid],'h',k),
      arc([w-p.Vrc,mid],[xi,y0+th],'v',k),ln([xi,y0+th],[v,y0+th]))];
}
G.D=p=>glyph(p.sbSc,p.sbRc,lobe(p,p.Ow*.88,0,p.caph,p.Hc));
G.B=p=>{
  const th=p.barc*p.w3(.98,.98,.85), mid=p.caph*.515;
  return glyph(p.sbSc,p.sbRc,[...lobe(p,p.Rw*.94,mid-th/2,p.caph,th),
    ...lobe(p,p.Rw,0,mid+th/2,th)]);
};
G.period=p=>{
  const d=p.dot, r=d/2;
  return glyph(p.sbS,p.sbS,[solid(oval([r,d],[d,r],[r,0],[0,r]))]);
};
G.hyphen=p=>glyph(p.sbS,p.sbS,[rect(0,(p.xh-p.bar)/2,p.ew*.66,(p.xh+p.bar)/2)]);
G.exclam=p=>glyph(p.sbSc,p.sbSc,[...G.period(p).contours,rect(p.sbS+(p.dot-p.Vc)/2,p.dot+p.dotGap,p.sbS+(p.dot+p.Vc)/2,p.caph)]);
G.space=p=>({adv:p.space,contours:[]});

export const kern = {Ty:-76,Te:-80,To:-78,Ta:-78,Tr:-50,Tu:-55,Tw:-64,Ti:-8,yp:-6,of:-6,Jo:-8,oy:-20,
  Fo:-40,ey:-18,AV:-66,VA:-66,AW:-40,WA:-40,AT:-54,TA:-54,LT:-64,LY:-70,Yo:-78,Ya:-76,Vo:-46,Ve:-46,
  Wo:-30,Ro:-10,ry:-12,ro:-22,re:-22,ov:-20,vo:-20,ay:-12,yo:-15,ye:-15,Fa:-34,Pa:-30};
// Keep the first proofs reproducible alongside the second round.
const family = { m: 0, geometric: true, curvedR: true, flatQ: true };
const cuts = {
  Compact: { m: 0, width: .94 },
  Blend: { m: w => w < 400 ? .36 : .48+(w-400)*.00072, width: 1, hooked: true },
  Round: { m: 1, width: 1.04, alt: {a:1,G:1,Q:1} },
  Text: { ...family, width: .958, text: true },
  Mono: { ...family, width: 1, text: true, mono: true },
  'Chunky A': { ...family, width: .952, chunky: true, grotesk: true },
  'Chunky B': { ...family, width: 1.01, chunky: true, soft: true },
  'Chunky C': { ...family, width: .735, chunky: true, tall: true },
  Chunky: { ...family, width: 1.105, chunky: true, poster: true },
  Display: { ...family, width: .95 },
  Circle: { m: 1, width: 1, shortJ: true, flatF: true, longQ: true, alt: {a:1,G:1,Q:1} },
  Mix: { m: .33, width: .945, flatQ: true, hooked: true, alt: {G:1} },
};

function parameters(style, wght) {
  const {m, width, alt, ...traits} = cuts[style];
  const p = makeParams({m: typeof m === 'function' ? m(wght) : m, wght, alt});
  const w = p.w3;
  if (traits.geometric) {
    // Upright oval bowls, narrow shoulders and an ample return on the J.
    p.Jw = w(454,488,560);
    p.Ow = w(712,724,770);
    p.Gw = w(682,697,750);
    p.Cw = w(687,699,745);
    p.Rw = w(494,514,635);
    p.aw = w(434,452,584);
    p.bw = w(454,470,591);
    p.Hc = w(48,87,146);
    p.k = K;
  } else if (style === 'Circle') {
    // Match optical heights with round widths. Add a little lateral room
    // in the heaviest master to protect the small counters.
    p.xh = w(487,496,517);
    p.asc = p.caph;
    p.desc = -207;
    p.ow = p.xh + 2*p.os + w(0,0,43);
    p.Ow = p.caph + 2*p.osc + w(0,0,32);
    p.Cw = p.Ow*.985;
    p.Gw = p.Ow;
    p.bw = p.ow + w(0,0,18);
    p.ew = p.ow*.965;
    p.Jw = w(237,268,354);
    p.yw = w(488,502,600);
    p.H = w(45,82,145);
    p.Hc = w(49,90,168);
    p.dot = w(77,123,217);
    p.dotGap = w(89,71,35);
    p.notch = w(.12,.22,.71);
    p.sbS = w(69,53,32);
    p.sbSc = w(80,65,33);
    p.sbR = w(37,29,18);
  } else if (style === 'Mix') {
    // Keep Compact's rhythm in running text. Give the open G, O and Q
    // more room and use a circular counter in the lowercase rounds.
    p.ow = w(493,511,597);
    p.bw = w(472,484,600);
    p.nw = w(400,426,582);
    p.k = .556;
    p.Ow = w(715,727,768);
    p.Gw = p.Ow*.984;
    p.Jw = w(355,384,507);
    p.dot = w(74,119,215);
    p.sbS = w(70,55,31);
    p.sbR = w(35,26,16);
    p.notch = w(.06,.14,.66);
    p.flat = .055;
  }
  if (traits.text) {
    // At small sizes open the apertures, preserve counters, and reduce
    // stroke contrast. Keep enough air between the dot and the stem.
    p.xh = w(532,540,552);
    p.asc = 750;
    p.os = 9;
    p.H = w(56,80,124);
    p.Hc = w(59,88,139);
    p.bar = w(54,75,116);
    p.barc = w(58,82,135);
    p.dotGap = w(79,71,48);
    p.aw = w(450,469,590);
    p.yw = w(460,476,587);
    p.k = .566;
    p.sbSc = w(88,76,45);
    p.sbRc = w(55,47,30);
    p.space = w(276,263,245);
  }
  if (traits.geometric) {
    // Limit growth of the verticals at the top end. Grow round sides
    // more slowly so the counters stay close to circular.
    p.V = traits.text ? w(61,90,160) : w(46,86,174);
    p.Vr = traits.text ? w(63,93,152) : w(48,90,166);
    p.Vc = traits.text ? w(65,97,170) : w(50,95,183);
    p.Vrc = traits.text ? w(67,100,166) : w(52,99,178);
    p.diag = traits.text ? w(64,95,165) : w(48,90,181);
    p.dot = traits.text ? w(84,108,171) : w(58,96,182);
    p.eGap = traits.text ? w(110,101,83) : w(86,72,65);
    p.ow = traits.text ? w(526,541,594) : w(536,548,605);
    p.ew = traits.text ? w(513,527,576) : w(518,528,585);
    p.nw = traits.text ? w(444,467,548) : w(435,460,565);
    p.sbS = traits.text ? w(80,67,48) : w(70,56,36);
    p.sbR = traits.text ? w(50,41,30) : w(36,27,19);
  }
  if (traits.mono) {
    p.xh=w(501,510,529); p.asc=700; p.desc=-198; p.os=7;
    p.V=w(57,84,143); p.Vr=w(59,88,138);
    p.Vc=w(61,92,151); p.Vrc=w(63,95,147);
    p.H=w(53,76,117); p.Hc=w(55,81,126);
    p.bar=w(51,72,108); p.barc=w(54,77,119);
    p.diag=w(60,91,148); p.dot=w(89,124,162); p.dotGap=w(91,83,56);
    p.ow=w(482,499,532); p.ew=p.ow*.986; p.eGap=w(84,74,60);
    p.nw=w(433,452,507); p.yw=w(471,488,533);
    p.Ow=w(510,525,555); p.Cw=p.Gw=p.Ow;
    p.Rw=w(458,473,515); p.Fw=w(404,426,472);
    p.Tw=w(504,514,540); p.Jw=w(422,449,482);
    p.k=.554;
  }
  if (traits.chunky) {
    // A broad, soft square with a short ascender and dense fit.
    p.xh=w(543,552,575); p.asc=760; p.os=8;
    p.V=w(104,141,222); p.Vr=w(101,136,208);
    p.H=w(89,111,157); p.bar=w(86,105,143);
    p.Vc=w(110,152,232); p.Vrc=w(108,149,224);
    p.Hc=w(95,123,169); p.barc=w(91,117,158);
    p.diag=w(109,146,224); p.dot=w(120,151,216);
    p.dotGap=w(56,48,37); p.eGap=w(72,69,55);
    p.ow=w(556,588,656); p.ew=w(534,570,638);
    p.nw=w(474,515,616); p.yw=w(482,538,665);
    p.Ow=w(717,749,810); p.Rw=w(540,571,676);
    p.Cw=w(683,715,788); p.Gw=p.Cw;
    p.Jw=w(507,532,595); p.Tw=w(555,585,655);
    p.sbS=w(48,39,30); p.sbR=w(25,23,20);
    p.sbSc=w(59,45,27); p.sbRc=w(34,26,17);
    p.space=w(218,202,183); p.k=.656;
  }
  if (traits.poster) {
    p.k=.684; p.V=w(108,150,233); p.Vr=w(106,146,224);
    p.nw=w(481,530,648); p.ow=w(571,613,701); p.ew=w(551,592,680);
    p.H=w(94,117,166); p.bar=w(87,109,148); p.dot=w(121,160,231);
    p.os=9; p.yw=w(493,559,693); p.diag=w(112,155,234);
  }
  if (traits.grotesk || traits.soft) {
    // Circular rounds and deep joins. The softer study has an oversized
    // dot and longer ascenders, with extra space at the curved ends.
    p.k=K;
    p.os=12; p.xh=w(510,520,547); p.asc=traits.soft?766:732;
    p.V=w(91,126,207); p.Vr=w(94,123,195);
    p.Vc=w(98,134,215); p.Vrc=w(98,133,209);
    p.H=w(78,100,147); p.Hc=w(85,109,160);
    p.bar=w(74,92,139); p.barc=w(82,104,151);
    p.dot=w(108,140,205)+(traits.soft?13:0);
    p.diag=w(96,129,211); p.dotGap=w(72,59,38);
    p.ow=w(534,560,624); p.ew=w(509,540,601);
    p.nw=w(450,485,585); p.yw=w(463,511,626);
    p.Rw=w(514,548,644); p.eGap=w(90,83,73);
    p.sbS=w(54,44,34); p.sbR=w(26,21,17);
    p.sbSc=w(62,48,36); p.sbRc=w(34,28,21);
    p.space=w(215,211,198);
    if (traits.soft) {
      p.V+=8; p.Vr+=8; p.H+=6; p.ow+=30; p.ew+=25;
      p.nw+=22; p.xh+=17; p.k=.566; p.sbR+=6;
    }
  }
  if (traits.tall) {
    // Upright, high-waisted poster letters. Keep bars lighter than stems.
    p.xh=w(559,572,595); p.asc=748; p.k=.743;
    p.V=w(116,149,220); p.Vr=w(116,147,211);
    p.H=w(74,91,133); p.Hc=w(80,98,146);
    p.bar=w(66,86,120); p.barc=w(74,99,132);
    p.ow=w(495,522,595); p.ew=p.ow*.98;
    p.nw=w(461,488,584); p.yw=w(465,502,613);
    p.eGap=w(89,80,74); p.dotGap=w(50,41,28);
    p.Rw=w(509,540,617); p.Ow=w(604,635,719);
    p.Cw=p.Gw=p.Ow*.97; p.space=w(242,233,218);
    p.sbS=w(53,45,34); p.sbR=w(33,28,22);
  }
  Object.assign(p, traits, {width});
  if (traits.geometric && !traits.chunky && [600,700,800,900].includes(wght)) heavyMaster(p);
  // Match the existing c cut. Round the upper tip first, then reflect it
  // for the lower tip so the two heights still add up to the x-height.
  if (style === 'Display') {
    const upper=Math.round(p.xh*.7);
    p.hooks={upper,lower:Math.round(p.xh-upper)};
  }
  return p;
}

// The columns are independent Semibold, Bold, ExtraBold and Heavy masters.
// The three cuts have different proportions and limits on stroke growth.
// Each point set below uses the same contour order as the lighter masters.
function heavyMaster(p) {
  const {wght,mono,text}=p;
  const pick=(semi,bold,extra,heavy)=>[semi,bold,extra,heavy][(wght-600)/100];
  const values=mono ? {
    V:[104,116,129,143], Vr:[106,118,131,144], H:[91,101,110,121],
    Vc:[111,124,138,152], Vrc:[113,126,140,154], Hc:[97,108,119,130],
    bar:[85,93,102,111], barc:[92,102,112,123], diag:[111,124,138,152],
    dot:[134,144,153,165], dotGap:[74,68,62,54],
    xh:[513,517,521,526], ow:[514,522,532,542], ew:[509,517,527,537],
    nw:[477,491,507,522], yw:[503,515,529,544],
    Ow:[539,545,553,561], Rw:[492,506,521,537], Fw:[442,454,465,476],
    eGap:[83,79,74,68], k:[.568,.573,.579,.586],
  } : text ? {
    V:[113,128,144,162], Vr:[116,131,147,164], H:[98,110,122,135],
    Vc:[121,137,154,172], Vrc:[124,140,157,175], Hc:[108,121,134,148],
    bar:[91,102,113,125], barc:[101,112,124,137], diag:[120,136,153,172],
    dot:[128,142,158,174], dotGap:[69,63,56,48],
    xh:[541,544,547,551], ow:[561,575,591,610], ew:[548,563,581,601],
    nw:[491,507,528,552], yw:[500,517,539,564],
    Ow:[742,755,770,788], Rw:[543,565,589,618], Fw:[473,486,500,516],
    eGap:[104,100,95,88], k:[.562,.565,.568,.571],
    sbS:[63,60,56,52], sbR:[40,39,37,35], sbSc:[70,65,60,55], sbRc:[46,44,41,38],
    space:[263,262,261,261],
  } : {
    V:[116,135,156,179], Vr:[119,138,159,182], H:[98,113,129,146],
    Vc:[125,145,166,189], Vrc:[128,148,169,192], Hc:[109,125,141,159],
    bar:[90,104,118,133], barc:[101,116,132,149], diag:[124,144,166,190],
    dot:[124,143,164,186], dotGap:[65,58,50,42],
    xh:[510,514,519,525], ow:[562,577,596,619], ew:[548,565,586,612],
    nw:[489,509,534,564], yw:[492,514,542,575],
    Ow:[739,751,766,786], Rw:[547,572,601,637], Fw:[472,487,505,526],
    eGap:[85,81,75,67], k:[.553,.555,.558,.563],
    sbS:[52,48,44,40], sbR:[28,28,27,26], sbSc:[61,55,49,43], sbRc:[34,32,30,28],
    space:[222,224,226,228],
  };
  for (const [key,column] of Object.entries(values)) p[key]=pick(...column);
  if(mono) p.Cw=p.Gw=p.Ow;
  p.pick=pick;
  return p;
}

// A higher entrance into the bottom bowl at the two lightest joins,
// and a progressively steeper terminal where the aperture gets tight.
function heavyE(p) {
  const {pick:q,ew:W,Vr:v,H,xh:t,os,k}=p;
  const top=t+os, x=W*.506, cy=t*.492;
  const bar=p.bar*q(.90,.86,.81,.76);
  const mid=t*q(.505,.508,.514,.518), y=mid-bar/2;
  const roof=top-H*q(.946,.916,.876,.825), base=H*q(.963,.937,.9,.851)-os;
  const bevel=q(14,18,22,25);
  const exit=p.hooks ? p.hooks.lower-bevel : y-p.eGap, edge=W*q(.974,.97,.966,.96);
  const out=cut(arc([x,-os],[edge,cy],'h',.583),1,exit)[0];
  const inn=cut(arc([x,base],[edge-v*.91,cy],'h',.585),1,exit+bevel)[0];
  const wall=v*q(.972,.958,.945,.931);
  return glyph(p.sbR,p.sbR*1.03,[
    solid(ln([W,y],[wall,y]),arc([wall,y],[x,base],'v',.579),inn,rev([out]),
      arc([x,-os],[0,cy],'h',k),arc([0,cy],[W*.495,top],'v',k),
      arc([W*.495,top],[W,y],'h',k+.014)),
    hole(arc([wall,y+bar],[W*.495,roof],'v',.567),
      arc([W*.495,roof],[W-wall,y+bar],'h',.558))]);
}

// The left shoulder springs from lower on the stem at each increase of
// weight. The inside has its own centre rather than a concentric offset.
function heavyArch(p,x0,x1) {
  const {pick:q,xh,V,H,os}=p, span=x1-x0;
  const top=xh+os, left=x0+V*q(.51,.592,.667,.731);
  const crest=x0+span*q(.558,.567,.577,.588);
  const narrow=p.mono&&span<400;
  const y=top-xh*(narrow?q(.321,.335,.35,.37):q(.443,.452,.466,.481));
  const inside=x0+span*.504, spring=xh*(narrow?q(.64,.632,.625,.615):q(.542,.533,.521,.507));
  const high=top-H*q(1.015,1.008,.993,.974);
  return solid(ln([x1,0],[x1,y]),arc([x1,y],[crest,top],'v',.632,.593),
    arc([crest,top],[left,y],'h',.566,.59),ln([left,y],[x0+V,y]),
    ln([x0+V,y],[x0+V,spring]),arc([x0+V,spring],[inside,high],'v',.636,.566),
    arc([inside,high],[x1-V,spring],'h',.62,.585),ln([x1-V,spring],[x1-V,0]));
}

// Keep the bridge level, taper the join above the baseline, and keep the
// small foot clear of the following letter. The mono has its own turn.
function heavyA(p) {
  const {pick:q,xh:t,H,V:v,os}=p;
  const W=p.nw-q(12,13,13,12), x=W-v, top=t+os;
  const cx=W*.505, y=t*q(.635,.63,.625,.62);
  const cap=t*q(.586,.578,.568,.557), mid=(cap-os)*.5;
  const lip=t*q(.71,.705,.7,.694), crown=top-H*q(.93,.90,.86,.81);
  const upper=solid(ln([W,0],[W,y]),arc([W,y],[cx,top],'v',.647,.597),
    arc([cx,top],[W*.034,lip],'h',.586,.47),
    arc([W*.034+v*.94,lip+q(3,4,5,6)],[cx,crown],'v',.59),
    arc([cx,crown],[x,y],'h',.649),ln([x,y],[x,0]));
  const bridge=H*q(.852,.811,.765,.704), base=H*q(.904,.87,.82,.755)-os;
  const edge=v*q(.957,.945,.925,.9), R=W*q(.406,.409,.416,.425);
  const end=x+v*q(.257,.226,.194,.163), pivot=(x+edge)*.492;
  return glyph(p.sbR,p.sbS*.79,[upper,
    solid(ln([end,cap],[R,cap]),arc([R,cap],[0,mid],'h',.625),
      arc([0,mid],[R,-os],'v',.59),arc([R,-os],[end,mid+23],'h',.547)),
    hole(ln([x,cap-bridge],[pivot,cap-bridge]),arc([pivot,cap-bridge],[edge,mid],'h',.586),
      arc([edge,mid],[pivot,base],'v',.592),arc([pivot,base],[x,mid+14],'h',.557)),
    rect(x,0,W+q(16,12,9,6),q(68,71,75,78))]);
}

function heavyK(p) {
  const {pick:q,V:v,xh:h}=p;
  const W=p.mono?q(482,495,511,529):p.nw+q(7,10,14,20);
  const low=h*q(.307,.292,.277,.262), high=h*q(.577,.584,.592,.603);
  const rise=(h-low)/(W-v), edge=x=>h-rise*(W-x);
  const knee=W*q(.567,.581,.595,.61), heel=W-v*q(1.234,1.207,1.183,1.16);
  const join=knee-(W-heel)/(1+(W-knee)*rise/edge(knee));
  return glyph(p.sbS,p.sbS*.39,[rect(0,0,v,p.asc),solid(poly(
    [v,high],[W-(high-low)/rise,h],[W,h],[knee,edge(knee)],
    [W,0],[heel,0],[join,edge(join)],[v,low]))]);
}

// The two counters in B are different sizes. Bring the waist inward,
// avoiding the flat-sided slots of the old heavy B.
function heavyB(p) {
  const {pick:q,Vc:v,Rw:W}=p, waist=q(363,365,367,369);
  const th=p.barc*q(.942,.93,.91,.889);
  function half(w,y0,y1,lower) {
    const mid=(y1+y0)/2, c=w-W*(lower?.417:.397);
    const edge=w-p.Vrc*(lower?.975:.956);
    const x=edge-(edge-v)*q(.494,.51,.526,.55);
    return [
      solid(ln([0,y1],[c,y1]),arc([c,y1],[w,mid],'h',.64,.58),
        arc([w,mid],[c,y0],'v',.57,.632),ln([c,y0],[0,y0])),
      hole(ln([v,y1-th],[x,y1-th]),arc([x,y1-th],[edge,mid],'h',.618),
        arc([edge,mid],[x,y0+th],'v',.603),ln([x,y0+th],[v,y0+th]))];
  }
  return glyph(p.sbSc,p.sbRc,[...half(W*.945,waist-th/2,700,false),...half(W,0,waist+th/2,true)]);
}

function heavyR(p) {
  const {pick:q,Rw:w,Vc:v,Vrc,Hc}=p;
  const right=w*.975, low=q(294,283,272,264), y=(700+low)/2;
  const th=Hc*q(.952,.932,.918,.897);
  const shoulder=right-w*.421, wall=right-Vrc;
  const x=v+(wall-v)*q(.497,.49,.482,.47);
  const knee=v+(w-v)*.236, heel=q(125,119,111,103);
  return glyph(p.sbSc,p.sbSc*.86,[
    rect(0,0,v,700),
    solid(ln([v*.5,700],[shoulder,700]),arc([shoulder,700],[right,y],'h',.618),
      arc([right,y],[shoulder,low],'v',.61),ln([shoulder,low],[v*.5,low])),
    hole(ln([v,700-th],[x,700-th]),arc([x,700-th],[wall,y],'h',.606),
      arc([wall,y],[x,low+th],'v',.606),ln([x,low+th],[v,low+th])),
    solid(arc([knee,low+th],[w,heel],'h',.639),
      poly([w,heel],[w,0],[w-v,0],[w-v,heel]),arc([w-v,heel],[knee,low],'v',.62))]);
}

// The open ends rise to the right. Their strokes start at a slight
// angle too, so both cuts sit across the curve instead of along it.
function lowerS(w,h,v,b,os,sb,hooks) {
  const top=h+os, low=-os, upper=w*.492, lower=w*.507;
  const left=w*.025, right=w*.977;
  // In Display the inner tips share the c aperture and the lower e terminal.
  // Offset the outer corners to keep the slant of the cuts at every weight.
  const bevel=v*.188, high=h*.705, deep=h*.292;
  const tip=hooks ? hooks.upper+bevel : h*.754;
  const foot=hooks ? hooks.lower-bevel : h*.234;
  const inset=v*.985, spread=b*.493;
  const tilt=.217-.345*b/h;
  const spine=(x0,y0,x1,y1,mx,my)=>{
    const dx=mx-x0, ex=x1-mx;
    return [
      {a:[x0,y0],c1:[x0,y0+(my-y0)*.657],c2:[mx-dx*.49,my+dx*.49*tilt],b:[mx,my]},
      {a:[mx,my],c1:[mx+ex*.49,my-ex*.49*tilt],c2:[x1,y1+(my-y1)*.604],b:[x1,y1]}
    ];
  };
  const lip=(x,y,cx,cy)=>{
    const rise=(cy-y)*.62;
    return {a:[x,y],c1:[x-rise*.21,y+rise],c2:[cx+(x-cx)*.58,cy],b:[cx,cy]};
  };
  return glyph(sb,sb,[solid(
    lip(right,tip,upper,top),
    arc([upper,top],[left,high],'h',.585,.574),
    spine(left,high,w-inset,deep,w*.46,h*.502-spread),
    arc([w-inset,deep],[lower,low+b],'v',.6,.587),
    rev([lip(v,foot+bevel,lower,low+b)]),
    lip(0,foot,lower,low),
    arc([lower,low],[w,deep],'h',.588,.571),
    spine(w,deep,left+inset,high,w*.54,h*.502+spread),
    arc([left+inset,high],[upper,top-b],'v',.6,.587),
    rev([lip(right-v,tip-bevel,upper,top-b)])
  )]);
}

function heavyLowerS(p) {
  const q=p.pick;
  const w=p.mono?q(427,440,457,473):p.ew*q(.804,.811,.828,.848);
  const v=p.Vr*q(.925,.919,.911,.903);
  const b=p.H*q(.905,.865,.833,.79);
  return lowerS(w,p.xh,v,b,p.os,p.sbR,p.hooks);
}

function heavyCapitalS(p) {
  const {pick:q,osc:os,Rw:w,sbRc:sb}=p, h=700;
  const v=p.Vrc*q(.925,.919,.911,.903);
  const b=p.Hc*q(.94,.924,.901,.885);
  const x=w*.502, t=h+os, l=h*q(.708,.71,.713,.716), r=h*.285;
  const sweep=h*q(.253,.276,.302,.327), edge=q(.044,.041,.039,.037)*w;
  return glyph(sb,sb,[solid(
    arc([w-edge,l],[x,t],'v',.535,.628),arc([x,t],[edge,l],'h',.599,.548),
    {a:[edge,l],c1:[edge,l-sweep],c2:[w-v,r+sweep*.535],b:[w-v,r]},
    arc([w-v,r],[x,b-os],'v',.666),arc([x,b-os],[v,r],'h',.619),
    arc([0,r],[x,-os],'v',.57,.638),arc([x,-os],[w,r],'h',.632,.56),
    {a:[w,r],c1:[w,r+sweep],c2:[edge+v,l-sweep*.535],b:[edge+v,l]},
    arc([edge+v,l],[x,t-b],'v',.625),arc([x,t-b],[w-edge-v,l],'h',.609)
  )]);
}

// The Grotesk alternates share a circular counter. Compensate for the cut's
// horizontal compression here so that the two radii match at text weights.
function roundLower(p, letter) {
  const descender = letter === 'g';
  const {w3:w, V, xh, os} = p;
  const bottom = descender ? w(10,12,30) : -os;
  const top = xh + os, mid = (top+bottom)/2;
  const W = p.pick ? p.ow+p.pick(1,3,6,9)-(descender?12:0) :
    p.grotesk||p.soft||p.tall||p.poster ? p.ow+w(5,12,16) : p.mono ? w(477,499,538) : p.chunky ? w(555,593,670) :
    (top-bottom)/p.width + (p.text?w(-35,-32,32):w(0,0,68));
  const x = W-V, H = p.H*w(1,1.04,1.04);
  const ri = (mid-bottom-H)/p.width;
  const center = (x+p.Vr)/2;
  const inset = Math.max(p.Vr*w(1,1,.93), center-ri);
  const cx = (x+inset)/2;
  const right = W - V*(p.pick?p.pick(.42,.483,.545,.604):p.grotesk||p.soft?w(.32,.43,.57):p.chunky?w(.24,.35,.51):w(.14,.20,.38));
  const outer = solid(oval([right/2,top],[right,mid],[right/2,bottom],[0,mid],p.chunky?p.k:.556));
  const inner = hole(oval([cx,top-H],[x,mid],[cx,bottom+H],[inset,mid],p.tall?.69:p.grotesk||p.soft?K:p.chunky?.62:K));
  if (!descender) {
    const asc = letter==='d'||letter==='b';
    const low = letter==='p'||letter==='q';
    const shapes=[outer,inner,rect(x,low?p.desc:0,W,asc?p.asc:xh)];
    return letter==='p'||letter==='b'
      ? glyph(p.sbS,p.sbR,mirror(shapes,W))
      : glyph(p.sbR,p.sbS,shapes);
  }

  // The return starts just above the baseline. Cut the tip at a rising
  // angle and keep the aperture open when the stroke gets heavy.
  const floor = p.pick?p.pick(-220,-226,-234,-242):p.chunky?w(-220,-235,-248):w(-202,-212,-237);
  const turn = w(26,32,28);
  const base = [W*.51,floor], inside = [W*.51,floor+H*(p.pick?p.pick(.926,.903,.878,.85):.97)];
  const tip = [W*w(.036,.042,.058),w(-76,-84,-97)];
  const end = [tip[0]+p.Vr*.96,tip[1]+p.Vr*w(.38,.37,.31)];
  const tail = solid(ln([W,xh],[W,turn]), arc([W,turn],base,'v',.57),
    {a:base,c1:[W*.28,floor],c2:[tip[0]+W*.07,tip[1]-w(83,86,94)],b:tip},
    ln(tip,end),
    {a:end,c1:[end[0]+W*.04,end[1]-w(52,52,32)],c2:[inside[0]-w(69,62,47),inside[1]],b:inside},
    arc(inside,[x,turn],'h',.575),ln([x,turn],[x,xh]));
  return glyph(p.sbR,p.sbS,[outer,inner,tail]);
}

function compactF(p) {
  const {w3:w,V,xh,bar} = p;
  const left=w(72,79,92), top=p.asc, roof=p.H*w(1,1,.92);
  const turn=top-w(145,164,203), shoulder=left+V+w(84,72,48);
  const edge=shoulder+w(37,39,48);
  const stem=solid(ln([left,0],[left,turn]),arc([left,turn],[shoulder,top],'v',.62),
    poly([shoulder,top],[edge,top],[edge,top-roof],[shoulder,top-roof]),
    arc([shoulder,top-roof],[left+V,turn],'h',.60),ln([left+V,turn],[left+V,0]));
  return glyph(p.sbS*.4,p.sbS*.12,[stem,rect(0,xh-bar,edge,xh)]);
}

// Three shoulder endings, all with the same upright and baseline.
function shoulderR(p, type) {
  const {w3:w,V,xh,os} = p;
  const top=xh+os, join=[V*w(.46,.51,.76), xh-w(226,240,278)];
  const inner=[V,xh-w(269,276,311)], th=p.H*1.08;
  const stem=rect(0,0,V,xh);
  if (type==='flat') {
    const x=V+w(198,180,128), tip=x+w(32,34,32);
    return glyph(p.sbS,p.sbR*.9,[stem,solid(
      arc([join[0],top-(x-join[0])*.98],[x,top],'v',K),poly([x,top],[tip,top],[tip,top-th],[x,top-th]),
      arc([x,top-th],[V,top-th-(x-V)*.99],'h',K))]);
  }
  if (type==='angle') {
    const x=V+w(151,149,111), end=[x+w(87,92,84),top-w(20,22,25)];
    const cut=[end[0]-th*.36,end[1]-th];
    return glyph(p.sbS,p.sbR*.55,[stem,solid(
      arc(join,[x,top],'v',.59),{a:[x,top],c1:[x+36,top],c2:[end[0]-24,end[1]+10],b:end},
      ln(end,cut),{a:cut,c1:[cut[0]-18,cut[1]+9],c2:[x+22,top-th],b:[x,top-th]},
      arc([x,top-th],inner,'h',.545))]);
  }
  const x=V+w(185,162,94), r=th*.55;
  return glyph(p.sbS,p.sbR,[stem,solid(
    arc(join,[x,top],'v',.54),arc([x,top],[x+r,top-r],'h'),
    arc([x+r,top-r],[x,top-2*r],'v'),arc([x,top-2*r],inner,'h',.58))]);
}

// Quarter-circle shoulders with a shallow notch above the stem.
function geometricArch(p,x0,x1) {
  if(p.pick)return heavyArch(p,x0,x1);
  const {V,os,xh,H,w3:w} = p;
  const left=x0+V*(p.grotesk||p.soft?w(.41,.6,.81):p.chunky?w(.3,.51,.78):w(.12,.22,.68)), top=xh+os;
  const x=(left+x1)/2, y=top-(x1-x)*p.width;
  const innerX=(x0+x1)/2, innerY=top-H-(x1-x0-2*V)*p.width/2;
  if(p.tall) {
    const bend=top-184;
    return solid(ln([x1,0],[x1,bend]),arc([x1,bend],[x,top],'v',.72),
      arc([x,top],[left,bend],'h',.64),ln([left,bend],[x0+V,bend]),
      arc([x0+V,bend],[innerX,top-H],'v',.62),
      arc([innerX,top-H],[x1-V,bend],'h',.62),ln([x1-V,bend],[x1-V,0]));
  }
  return solid(ln([x1,0],[x1,y]),arc([x1,y],[x,top],'v'),
    arc([x,top],[left,y],'h'),ln([left,y],[x0+V,y]),
    ln([x0+V,y],[x0+V,innerY]),arc([x0+V,innerY],[innerX,top-H],'v'),
    arc([innerX,top-H],[x1-V,innerY],'h'),ln([x1-V,innerY],[x1-V,0]));
}

function geometricK(p) {
  // Specify both edges of the arm with one slope; resolve the two leg
  // intersections on its lower edge to keep the knee sharp.
  const {V,xh:h,w3:w} = p;
  const width=w(424,450,602), stroke=V*w(1.43,1.42,1.23);
  const rise=(h*.60+stroke*.5)/(width-V);
  const lower=x=>h-(width-x)*rise;
  const knee=width*.56, slope=(width-knee)/lower(knee);
  const heel=width-V*w(1.27,1.26,1.18);
  const inside=knee-(width-heel)/(1+slope*rise);
  return glyph(p.sbS,p.sbS*.36,[rect(0,0,V,p.asc),solid(poly(
    [V,lower(V)+stroke*rise],[width-stroke,h],[width,h],[knee,lower(knee)],
    [width,0],[heel,0],[inside,lower(inside)],[V,lower(V)]))]);
}

function disc(x,y,d) {
  const r=d/2;
  return solid(oval([x,y+r],[x+r,y],[x,y-r],[x-r,y]));
}

function capitalJ(p,style) {
  const {Vc:v,Hc:h,caph:t,w3:w}=p;
  // Shorten the head and foot together. Leave the stem and inset radii intact.
  const right=(p.Jw+w(0,0,45))*(style==='step'?.93:1), x=right-v;
  if (style==='step') {
    // Inset the lower corners around a short flat foot.
    const inset=w(62,78,100), tip=w(225,243,302);
    const head=w(90,95,115), r=w(35,42,45);
    return glyph(p.sbRc*.65,p.sbSc,[solid(
      poly([head,t],[right,t],[right,inset]),
      arc([right,inset],[right-inset,0],'h',.72),
      ln([right-inset,0],[inset,0]),arc([inset,0],[0,inset],'v',.72),
      poly([0,inset],[0,tip],[v,tip],[v,h+r]),
      arc([v,h+r],[v+r,h],'v'),ln([v+r,h],[x-r,h]),
      arc([x-r,h],[x,h+r],'h'),poly([x,h+r],[x,t-h],[head,t-h]))]);
  }
  const radius=right*.48, y=radius-p.osc;
  const stroke=hook(p,{xr:right,V:v,ytop:t,bot:-p.osc,xl:0,ry:radius,
    ext:0,Hh:h,Vt:v,k:K});
  if (style==='shelf') {
    return glyph(p.sbRc*.56,p.sbSc,[stroke,rect(right*.22,t-h,right,t)]);
  }
  return glyph(p.sbRc*.4,p.sbSc,[stroke,disc(v/2,y+v*.12,v*w(1.65,1.49,1.21))]);
}

// Alternate a studies. Keep the two bowls separable even in Black.
function doubleA(p,loop) {
  const {w3:w,V:v,H:h,xh,os}=p;
  // Keep the full stem weight. Fit the bridge to the n, saving a little
  // width for the short baseline foot. Mono retains its fixed advance.
  const W=loop ? (p.chunky?w(482,522,629):p.mono?w(420,433,487):w(419,448,568))
    : p.mono?w(391,408,455):p.nw-w(11,10,5);
  const foot=w(30,34,30);
  const x=W-v, top=xh+os, floor=-os;
  const cx=W*.505, y=top-W*w(.462,.444,.37);
  const archTop=[cx,top], inside=[cx,top-h*w(1,1,.86)];
  const endY=xh*w(.718,.72,.722);
  const arch=solid(
    ln([W,0],[W,y]),arc([W,y],archTop,'v'),
    cut(arc(archTop,[W*.02,y],'h'),1,endY)[0],
    rev([cut(arc(inside,[W*.02+v,y],'h'),1,endY+(loop?v*.13:0))[0]]),
    arc(inside,[x,y],'h'),ln([x,y],[x,0]));
  const cap=xh*w(.608,.605,.575), mid=(cap+floor)/2;
  const thick=h*(p.chunky?w(.86,.82,.72):w(.96,.93,.79)), edge=v*w(1,1,.91);
  const right=W-v*w(.36,.36,.19), center=right/2, c=(edge+x)/2;
  if (loop) return glyph(p.sbR,p.sbS,[arch,
    solid(oval([center,cap],[right,mid],[center,floor],[0,mid])),
    hole(oval([c,cap-thick],[x,mid],[c,floor+thick],[edge,mid]))]);
  // Semicircular left edge, flat bridge and a short horizontal foot.
  const R=Math.min((cap-floor)/2/p.width,W*.395), innerX=edge+(x-edge)*.4;
  return glyph(p.sbR,p.sbR,[arch,
    solid(ln([right,cap],[R,cap]),arc([R,cap],[0,mid],'h'),
      arc([0,mid],[R,floor],'v'),arc([R,floor],[right,mid+28],'h',.60)),
    hole(ln([x,cap-thick],[innerX,cap-thick]),arc([innerX,cap-thick],[edge,mid],'h'),
      arc([edge,mid],[innerX,floor+thick],'v'),arc([innerX,floor+thick],[x,mid+8],'h',.60)),
    rect(x,0,W+foot,thick)]);
}

function singleA(p,tangent) {
  const {w3:w,V:v,H:h,xh,os}=p;
  const cy=xh/2, ry=cy+os, rx=ry/p.width+w(0,0,41);
  const x=2*rx, stem=x-v, vert=h*w(1.02,1.05,1.05);
  const ring=solid(oval([rx,xh+os],[x,cy],[rx,-os],[0,cy]));
  const counter=hole(oval([rx,xh+os-vert],[stem,cy],[rx,vert-os],[v,cy]));
  if (tangent) return glyph(p.sbR,p.sbR*1.35,[ring,counter,
    rect(stem,0,x,cy),rect(stem,0,x+w(49,62,54),vert)]);
  // Angled notches where the stem breaks the circular outline.
  const rise=w(46,62,90);
  return glyph(p.sbR,p.sbS,[ring,counter,solid(poly(
    [stem,rise],[x,0],[x,xh],[stem,xh-rise]))]);
}

function lowerJ(p,style) {
  const {V:v,xh:t,w3:w,H:h,desc:d}=p;
  const cx=v/2, bottom=t+p.dotGap, dot=disc(cx,bottom+p.dot/2,p.dot);
  const reach=w(98,102,92);
  if(style==='step') {
    const inset=w(48,64,69), ledge=t-h;
    return glyph(p.sbS*.58,p.sbS,[
      solid(poly([-reach,t],[v,t],[v,d],[-reach,d],[-reach,d+h],[0,d+h],[0,ledge-inset]),
        arc([0,ledge-inset],[-inset,ledge],'v'),ln([-inset,ledge],[-reach,ledge])),
      rect(0,bottom,v,bottom+p.dot)]);
  }
  if(style==='shelf') {
    const r=w(80,82,62);
    return glyph(p.sbS*.54,p.sbS,[dot,
      solid(poly([-reach,t],[v,t],[v,d+h+r]),arc([v,d+h+r],[-r,d],'v'),
        poly([-r,d],[-reach,d],[-reach,d+h],[-r,d+h]),
        arc([-r,d+h],[0,d+h+r],'h'),poly([0,d+h+r],[0,t-h],[-reach,t-h]))]);
  }
  if (style==='inset') {
    // Match the recessed outside corner of Step J, without its top flag.
    const tip=-w(93,100,91), cut=w(44,59,80), r=w(25,33,32);
    return glyph(p.sbS+tip,p.sbS,[dot,solid(
      ln([v,t],[v,d+cut]),arc([v,d+cut],[v-cut,d],'h',.72),
      poly([v-cut,d],[tip,d],[tip,d+h],[-r,d+h]),
      arc([-r,d+h],[0,d+h+r],'h'),ln([0,d+h+r],[0,t]))]);
  }
  if (style==='sweep') {
    // A long diagonal exit with a square dot.
    const l=-w(105,119,128), floor=d-19, y=w(-43,-30,4);
    const start=[v,y], end=[l,floor], inside=[l-h*.16,floor+h];
    return glyph(p.sbS+inside[0],p.sbS,[rect(0,bottom,v,bottom+p.dot),
      solid(ln([v,t],start),
        {a:start,c1:[v,y-123],c2:[l+85,floor+15],b:end},
        ln(end,inside),
        {a:inside,c1:[l+50,floor+h+13],c2:[0,y-57],b:[0,y]},
        ln([0,y],[0,t]))]);
  }
  if (style==='hook') {
    // Open return with a flat cut just below the baseline.
    const l=-w(185,203,261), floor=w(-194,-204,-231), y=w(-66,-58,-58);
    return glyph(p.sbS*.84+l+reach,p.sbS,[dot,rect(-reach,t-h,v,t),
      hook(p,{xr:v,V:v,ytop:t,bot:floor,xl:l,ry:y-floor,
        ext:12,Hh:h*.90,Vt:v*.87,k:K})]);
  }
  // The hook turns back up into a second dot, tucked under the preceding letter.
  const end=-w(96,112,151), y=w(-99,-95,-104);
  const radius=v*w(.68,.62,.415);
  const bowl=hook(p,{xr:v,V:v,ytop:t,bot:w(-201,-212,-240),xl:end-radius,
    ry:y+w(201,212,240),ext:0,Hh:h*.80,Vt:radius*1.52,k:K});
  return glyph(-p.sbR*.26,p.sbS,[dot,bowl,disc(end,y,2*radius)]);
}

// Alternate r skeletons. The join and the outside shoulder are drawn
// together so their curvature and the depth of the notch can vary.
function newR(p, type) {
  const {w3:w, V:v, H:h, xh:t} = p;
  const top = t + p.os;
  const stroke = h * 1.07;
  const make = (outline, side = 1) => glyph(p.sbS,p.sbR*side,[outline]);
  if (type === 'arc') {
    // Tall round shoulder with a low spring point, cut before the apex.
    const tip = v + (p.pick?p.pick(183,182,181,180):w(196,180,158));
    const y = t - (p.pick?p.pick(119,111,103,96):w(140,126,77));
    const foot = t - (p.pick?p.pick(298,300,306,313):w(304,303,329));
    return make(solid(poly([v,0],[0,0],[0,t],[v*.94,t],[v*.94,y]),
      {a:[v*.94,y],c1:[v+22,y+76],c2:[tip-96,top],b:[tip,top]},
      arc([tip,top-stroke],[v,foot],'h',.58),ln([v,foot],[v,0])));
  }
  if (type === 'bend') {
    // Tight quarter turn followed by a horizontal shelf.
    const x = v + w(125,112,86), tip = x + w(87,87,64);
    const y = t-w(85,77,59), knee = top-stroke-w(128,115,93);
    return make(solid(poly([v,0],[0,0],[0,t],[v,t],[v,y]),
      {a:[v,y],c1:[v+15,y+60],c2:[x-65,top],b:[x,top]},
      poly([x,top],[tip,top],[tip,top-stroke],[x,top-stroke]),
      arc([x,top-stroke],[v,knee],'h',.68),ln([v,knee],[v,0])));
  }
  if (type === 'ramp') {
    // Two straight diagonals share a slope, with a clipped top corner.
    const tip = v+w(210,205,174), x = tip-w(62,60,44);
    const drop = w(141,136,97), bend = w(19,32,63);
    return make(solid(poly([0,0],[0,t],[v,t],[v,t-drop],[x,t],[tip,t],
      [tip,t-stroke],[x+bend,t-stroke],[v,t-drop-stroke-bend],[v,0])));
  }
  if (type === 'drop') {
    // Downturned shoulder with a circular terminal.
    const x=v+w(152,143,120), y=t-w(113,108,76);
    const d=w(73,119,190), end=x+w(91,83,70), cy=top-d*.52;
    const branch=solid(poly([0,0],[0,t],[v,t],[v,y]),
      {a:[v,y],c1:[v+22,y+69],c2:[x-72,top],b:[x,top]},
      arc([x,top],[end,cy],'h',.62),
      ln([end,cy],[end,top-stroke]),
      arc([x,top-stroke],[v,t-w(285,280,318)],'h',.53),
      ln([v,t-w(285,280,318)],[v,0]));
    return glyph(p.sbS,p.sbR*.72,[branch,disc(end,cy,d)]);
  }
  // An uninterrupted arch, with the stem following the outside curve.
  const x = v+w(122,118,92), tip=x+w(80,76,71);
  const y = top-x;
  return make(solid(ln([0,0],[0,y]),arc([0,y],[x,top],'v'),
    poly([x,top],[tip,top],[tip,top-stroke],[x,top-stroke]),
    arc([x,top-stroke],[v,y],'h'),ln([v,y],[v,0])));
}

// Alternate figures share the same advance. Keep the slash inside the
// zero's outer contour, including at the thin and extra-wide extremes.
function zeroForms(g,base,rx,ry) {
  const x=base.adv/2, y=350;
  const corner=(u,v)=>[x+rx*u,y+ry*v];
  // base already has normalized winding. Overlap the ring in its positive
  // direction so rasterizers never knock a notch out of the junction.
  const pen=Math.min(.215,Math.max(.066,(360-ry)*.00146));
  const a=.862+pen, b=.862-pen;
  const slash=solid(poly(corner(-a,-b),corner(-b,-a),corner(a,b),corner(b,a)));
  g['zero.plain']=base;
  g['zero.dot']={adv:base.adv,contours:[...base.contours,disc(x,y,Math.min(rx*.62,ry*.51))]};
  g.zero={adv:base.adv,contours:[...base.contours,slash]};
}

function sevenForms(g,W,top,leg,bar,sb) {
  const left=W*.316-leg*.50, right=left+leg;
  const tip=700-top, mid=tip*.49;
  const path=solid(poly([0,700],[W,700],[W,tip],[right,0],
    [left,0],[W-leg*1.04,tip],[0,tip]));
  g['seven.plain']=glyph(sb,sb,[path]);
  const cx=lerp(left+leg/2,W-leg*.52,mid/tip);
  const reach=leg*.5+W*.16;
  const flag=rect(0,tip-W*.17,top*.97,tip+top/2);
  g['seven.tip']=glyph(sb,sb,[path,flag]);
  g.seven=glyph(sb,sb,[path,flag,
    rect(cx-reach,mid-bar/2,cx+reach,mid+bar/2)]);
}

// The usual Bridge a pinches at poster weights. A continuous contour
// controls the two openings separately and tucks the foot under the stem.
function posterA(p) {
  const {w3:w,xh:t,os}=p;
  const W=p.nw+w(24,22,10), v=p.V, x=W-v, top=t+os;
  const roof=p.H*w(.92,.9,.81), lip=t*.713, bar=t*.563;
  const mid=(bar-os)/2, thick=p.H*w(.90,.84,.68);
  const heel=t*.118, edge=v*.90, pivot=W*.505;
  const y=bar+18, insideX=edge+(x-edge)*.47;
  return glyph(p.sbR,p.sbS*.81,[
    solid(ln([W,0],[W,y]),arc([W,y],[pivot,top],'v',.646),
      arc([pivot,top],[W*.037,lip],'h',.639),
      arc([W*.037+v*.904,lip],[pivot,top-roof],'v',.60),
      arc([pivot,top-roof],[x,y],'h',.644),poly([x,y],[x,bar],[W*.433,bar]),
      arc([W*.433,bar],[0,mid],'h',.652),
      arc([0,mid],[W*.362,-os],'v',.64),
      {a:[W*.362,-os],c1:[W*.55,-os],c2:[x-v*.06,heel*.45],b:[x+v*.09,heel]},
      ln([x+v*.09,heel],[x+v*.09,0])),
    hole(ln([x,bar-thick],[insideX,bar-thick]),arc([insideX,bar-thick],[edge,mid],'h',.657),
      arc([edge,mid],[insideX,thick-os],'v',.64),
      arc([insideX,thick-os],[x,mid+14],'h',.612))]);
}

// Lining figures share a skeleton. The poster cut has a compact capsule
// zero, a steeper flag on the seven and a squared entry to the two.
function liningFigures(p,g) {
  const {w3:w,poster,mono}=p;
  const W=p.pick?(mono?p.pick(494,505,519,535):p.pick(512,530,552,578)):
    poster?w(545,579,683):mono?w(454,472,537):p.chunky?w(499,539,639):w(456,482,571);
  const x=W/2, sb=poster?w(43,38,28):p.sbRc+5;
  const v=poster?w(108,141,219):p.Vc*(p.pick?p.pick(.971,.954,.934,.913):w(1,1,.913));
  const h=poster?w(100,127,178):p.Hc*(p.pick?p.pick(.969,.955,.933,.919):w(1.02,1.04,.98));
  const k=poster?.602:.557, bottom=-10, top=710;
  const num=(...cs)=>glyph(sb,sb,cs);
  const ovalAt=(cx,cy,rx,ry,f=k)=>oval([cx,cy+ry],[cx+rx,cy],[cx,cy-ry],[cx-rx,cy],f);
  function ring(low,high,rx,wall,cap) {
    const y=(low+high)/2, ry=(high-low)/2;
    return [solid(ovalAt(x,y,rx,ry)),hole(ovalAt(x,y,rx-wall,ry-cap))];
  }
  const zr=poster?x+14:mono?x+10:x+30;
  const zv=poster?v*.965:v, zh=poster?h:h*.99, zK=poster?.695:.593;
  zeroForms(g,num(solid(ovalAt(zr,350,zr,360,zK)),
    hole(ovalAt(zr,350,zr-zv,360-zh,zK))),zr-zv,360-zh);

  // The flag rises from a level shelf, leaving the baseline unadorned.
  const flag=poster?w(165,180,185):p.pick?p.pick(156,161,166,171):w(159,151,134), shelf=flag*.49;
  const ledgeY=p.pick?p.pick(604,600,596,592):610;
  g.one=glyph(sb*1.31,sb*1.45,[solid(
    poly([flag,0],[flag+v,0],[flag+v,700],[flag,700]),
    arc([flag,700],[shelf,ledgeY],'v',.71),
    poly([shelf,ledgeY],[0,ledgeY],[0,ledgeY-h],[flag,ledgeY-h]))]);

  const y=poster?483:488, lip=v*.982, peak=top-h;
  if(poster) {
    const ledge=lip*.95;
    g.two=num(solid(
      arc([W*.017,y+18],[x,top],'v',k),arc([x,top],[W,y],'h',k),
      {a:[W,y],c1:[W,339],c2:[W*.81,309],b:[W*.685,276]},
      poly([W*.685,276],[ledge,h+20],[ledge,h],[W,h],[W,0],[0,0],[0,h+95]),
      ln([0,h+95],[W*.476,384]),
      {a:[W*.476,384],c1:[W*.586,410],c2:[W-v,436],b:[W-v,y]},
      arc([W-v,y],[x,peak],'v'),arc([x,peak],[lip,y-42],'h')));
  } else {
    // Keep both edges of the diagonal parallel and meet each curve
    // tangentially. The inside bend tightens as the stroke gets heavier.
    const slope=p.pick?p.pick(.794,.766,.739,.711):w(.85,.815,.68), stroke=v*.956;
    const entry=stroke*Math.hypot(1,1/slope);
    const ox=W*.785, ix=ox-stroke*slope/Math.hypot(1,slope);
    const outer=[ox,h+(ox-entry)*slope], inside=[ix,h+ix*slope];
    const bend=(start,end)=>[start[0]+(end-start[0])*.625,start[1]+(end-start[0])*.625*slope];
    g.two=num(solid(
      arc([0,y],[x,top],'v',k),arc([x,top],[W,y],'h',k),
      {a:[W,y],c1:[W,lerp(y,outer[1],.46)],c2:bend(outer,W),b:outer},
      poly(outer,[entry,h],[W,h],[W,0],[0,0],[0,h],inside),
      {a:inside,c1:bend(inside,W-v),c2:[W-v,lerp(y,inside[1],.46)],b:[W-v,y]},
      arc([W-v,y],[x,peak],'v',k),arc([x,peak],[lip,y],'h',k)));
  }

  const mid=362, bh=h*w(.972,.946,.803), yi=mid+bh/2, bi=mid-bh/2;
  const upper=W*.964, cx=x*.99, end=W*.363, cy=193;
  const bifurcate=W*w(.672,.729,.786);
  g.three=num(solid(
    arc([W*.024,498],[cx,top],'v',k),arc([cx,top],[upper,516],'h',k),
    {a:[upper,516],c1:[upper,438],c2:[W*.852,mid+23],b:[bifurcate,mid]},
    {a:[bifurcate,mid],c1:[W*.91,mid-23],c2:[W,292],b:[W,cy]},
    arc([W,cy],[x,bottom],'v',k),arc([x,bottom],[0,194],'h',k),
    arc([lip,194],[x,bh-10],'v',k),arc([x,bh-10],[W-v,cy],'h',k),
    arc([W-v,cy],[cx,bi],'v',k),poly([cx,bi],[end,bi],[end,yi],[cx,yi]),
    arc([cx,yi],[upper-v,516],'h',k),arc([upper-v,516],[cx,top-bh],'v',k),
    arc([cx,top-bh],[W*.024+lip,498],'h',k)));

  const fw=W*1.125, post=fw*.84, width=v*.966;
  const rail=p.pick?p.pick(141,135,128,121):w(149,139,112);
  const level=rail+h*(p.pick?p.pick(.95,.937,.92,.903):1);
  g.four=num(solid(poly([0,rail],[0,level],[post-width*1.29,700],[post,700],
    [post,level],[fw,level],[fw,rail],[post,rail],[post,0],[post-width,0],[post-width,rail])),
    hole(poly([post-width,level],[post-width,700-width*(p.pick?p.pick(1.01,.961,.909,.856):1.11)],
      [width*(p.pick?p.pick(1.114,1.083,1.059,1.03):1.15),level])));

  // A straight ledge and a round bowl distinguish 5 from S.
  const cap=450, thick=h*w(.99,.97,.862), arch=220, stem=lip*.954;
  g.five=num(solid(poly([W*.077,700],[W*.954,700],[W*.954,700-thick],[stem+W*.067,700-thick],
    [stem+W*.049,cap],[x,cap]),arc([x,cap],[W,arch],'h',k),
    arc([W,arch],[x,bottom],'v',k),arc([x,bottom],[0,202],'h',k),
    arc([lip,202],[x,thick-10],'v',k),arc([x,thick-10],[W-v,arch],'h',k),
    arc([W-v,arch],[x,cap-thick],'v',k),ln([x,cap-thick],[W*.034,cap-thick])));

  const high=w(449,454,439), waist=w(329,352,374), tipY=513;
  const six=[solid(arc([W*.515,bottom],[0,332],'h',.665),
    arc([0,332],[W*.533,top],'v',.619),arc([W*.533,top],[W*.978,tipY],'h'),
    arc([W*.978-lip,tipY],[W*.533,top-bh],'v'),
    arc([W*.533,top-bh],[lip,waist],'h',.599),
    {a:[lip,waist],c1:[lip+W*.069,waist+54],c2:[W*.44,high],b:[W*.572,high]},
    arc([W*.572,high],[W,218],'h',k),arc([W,218],[W*.515,bottom],'v',k)),
    hole(ovalAt(W*.52,218,x-v*.95-9,(high+10)/2-bh,k))];
  g.six=num(...six);
  g.nine=num(...turn(six,W,700));
  sevenForms(g,W,h,v*1.12,h*.74,sb);
  const band=bh*.953;
  g.eight=num(...ring(bottom,mid+band/2,x,v*.97,band),
    ...ring(mid-band/2,top,x*.9,v*.907,band));
}

function operators(p,glyphs) {
  const {w3:w}=p;
  const W=p.mono?w(468,485,532):p.chunky?w(540,575,652):w(473,502,607);
  const x=W/2, v=p.Vc*.92, digit=(...parts)=>glyph(p.sbRc,p.sbRc,parts);
  const b=p.bar*.88;
  glyphs.plus=digit(rect(0,309-b/2,W,309+b/2),rect(x-b/2,309-x,x+b/2,309+x));
  glyphs.equal=digit(rect(0,368,W,368+b),rect(0,238-b,W,238));
  glyphs.slash=digit(solid(poly([0,-84],[302,745],[302+v*.72,745],[v*.72,-84])));
}

// Shared keyboard and editorial marks, drawn before width and pitch fitting.
function symbols(p,g) {
  const {w3:w, V:v, H:h, asc, xh, sbR, sbS, dot:d}=p;
  const sb=(sbR+sbS)/2+9, ink=p.bar*.88;
  const make=(...cs)=>glyph(sb,sb,cs);
  const polygon=(...pts)=>solid(poly(...pts));
  const pair=(left,right,cs)=>{
    g[left]=make(...cs);
    g[right]=make(...mirror(cs,0));
  };
  const heavy=p.chunky, tension=heavy?.64:K;
  const ring=(x,y,rx,ry,b,k=tension)=>[
    solid(oval([x,y+ry],[x+rx,y],[x,y-ry],[x-rx,y],k)),
    hole(oval([x,y+ry-b],[x+rx-b,y],[x,y-ry+b],[x-rx+b,y],k))];

  // Dots, quotes and operators share the shapes of the comma and slash.
  const tail=w(70,80,100);
  const comma=[disc(0,d/2,d),polygon([-d*.01,d*.5],[d*.5,d*.5],[d*.05,-tail],[-d*.46,-tail])];
  g.comma=glyph(sbR,sbS,comma);
  g.colon=glyph(sbS,sbS,[disc(0,d/2,d),disc(0,xh-d/2,d)]);
  g.semicolon=glyph(sbS,sbS,[...comma,disc(0,xh-d/2,d)]);
  const q=v*.89, depth=w(160,172,205);
  const quote=rect(0,asc-depth,q,asc);
  g.quotesingle=glyph(sbR,sbR,[quote]);
  g.quotedbl=make(quote,...move([quote],q+w(65,67,54)));
  const curl=comma.map(c=>mapC(c,([x,y])=>[x*.86,asc+(y-d)*.92]));
  const opening=turn(curl,0,2*asc-(d+tail)*.92);
  g.quoteright=make(...curl);
  g.quoteleft=make(...opening);
  g.quotedblright=make(...curl,...move(curl,d*.86+44));
  g.quotedblleft=make(...opening,...move(opening,d*.86+44));
  g.grave=make(polygon([0,asc+25],[v,asc+25],[v+98,xh+57],[v*.28+98,xh+57]));
  const gap=d+w(87,87,63);
  g.ellipsis=make(disc(0,d/2,d),disc(gap,d/2,d),disc(2*gap,d/2,d));
  g.bullet=make(disc(0,309,178+v*.54));
  const band=(length,y,b)=>rect(0,y-b/2,length,y+b/2);
  g.minus=make(band(p.mono?485:w(473,502,607),309,ink));
  g.endash=make(band(493,xh/2,ink));
  g.emdash=make(band(908,xh/2,ink));
  g.underscore=glyph(0,0,[band(p.mono?620:565,-116,ink)]);
  g.bar=make(rect(0,-153,v*.79,761));
  g.backslash=glyph(p.sbRc,p.sbRc,mirror(g.slash.contours,0));
  const angle=w(380,411,482), arm=ink*1.14;
  pair('less','greater',[polygon([0,309-arm/2],[angle,87-arm*.48],[angle,87+arm*.58],
    [arm*1.10,309],[angle,531-arm*.58],[angle,531+arm*.48],[0,309+arm/2])]);
  const hat=w(227,247,290);
  g.asciicircum=make(polygon([0,294],[hat-arm*.52,700],[hat+arm*.52,700],
    [2*hat,294],[2*hat-arm,294],[hat,700-arm*1.26],[arm,294]));
  const wave=w(449,482,551), amp=w(53,61,73);
  const sine=y=>[{a:[0,y-amp*.58],c1:[wave*.18,y+amp*1.07],c2:[wave*.29,y+amp*.85],b:[wave*.50,y]},
    {a:[wave*.50,y],c1:[wave*.71,y-amp*.85],c2:[wave*.82,y-amp*1.07],b:[wave,y+amp*.58]}];
  g.asciitilde=make(solid(sine(309-ink*.61),rev(sine(309+ink*.61))));

  // Matching bracket heights. Two lobes meet at the waist of each brace.
  const top=770, bottom=-159, center=(top+bottom)/2;
  const wall=v*.79, bar=ink*.95, reach=w(195,215,275);
  pair('bracketleft','bracketright',[polygon([0,bottom],[0,top],[reach,top],
    [reach,top-bar],[wall,top-bar],[wall,bottom+bar],[reach,bottom+bar],[reach,bottom])]);
  const bow=w(197,218,285);
  pair('parenleft','parenright',[solid(
    {a:[bow,top],c1:[bow*.39,top-97],c2:[0,center+221],b:[0,center]},
    {a:[0,center],c1:[0,center-221],c2:[bow*.39,bottom+97],b:[bow,bottom]},
    {a:[bow+wall,bottom],c1:[wall+bow*.37,bottom+129],c2:[wall,center-196],b:[wall,center]},
    {a:[wall,center],c1:[wall,center+196],c2:[wall+bow*.37,top-129],b:[bow+wall,top]})]);
  const bx=w(92,105,114), shoulder=bx+wall+58, end=shoulder+54;
  const upper=[arc([0,center+bar/2],[bx,center+138],'h',.68),
    ln([bx,center+138],[bx,top-174]),arc([bx,top-174],[shoulder,top],'v',.71),
    poly([shoulder,top],[end,top],[end,top-bar],[shoulder,top-bar]),
    arc([shoulder,top-bar],[bx+wall,top-174],'h',.69),
    ln([bx+wall,top-174],[bx+wall,center+147]),
    arc([bx+wall,center+147],[wall*.85,center],'v',.61)];
  const half=upper.flat();
  const lower=mapC({segs:rev(half)},([x,y])=>[x,2*center-y]).segs;
  pair('braceleft','braceright',[solid(half,lower)]);

  // The number sign uses two parallel slanted uprights and two crossbars.
  const stroke=ink*.93, sep=w(230,250,283), offset=112, len=sep+2*offset+stroke+85;
  const post=x=>polygon([x,0],[x+85,700],[x+85+stroke,700],[x+stroke,0]);
  g.numbersign=make(post(offset),post(offset+sep),band(len,219,stroke),band(len,481,stroke));
  const star=rect(-ink*.46,-160-v*.18,ink*.46,160+v*.18);
  g.asterisk=make(...[0,Math.PI/3,-Math.PI/3].map(a=>mapC(star,([x,y])=>
    [x*Math.cos(a)-y*Math.sin(a),526+x*Math.sin(a)+y*Math.cos(a)])));
  const sw=w(469,506,600)+(heavy?58:0);
  const dollar=snake(sw,642,p.Vr*.92,h*.91,10,0);
  const tick=v*.58;
  g.dollar=make(...move(dollar.contours,0,29),rect(sw/2-tick/2,644,sw/2+tick/2,794),
    rect(sw/2-tick/2,-94,sw/2+tick/2,56));
  const rad=w(134,148,174), dx=rad*1.56, part=Math.min(rad*.60,v*.64);
  g.percent=make(...ring(-dx,700-rad,rad,rad,part),...ring(dx,rad,rad,rad,part),
    polygon([-dx-part*.62,0],[dx-part*.62,700],[dx+part*.62,700],[-dx+part*.62,0]));

  // Question mark. Finish the hook above the same dot as the period.
  const Q=sw, x=Q/2, y=501, t=710, cap=h*.91, side=v*.93;
  const foot=d+Math.max(46,p.dotGap), jaw=foot+35;
  g.question=make(disc(x,d/2,d),solid(
    arc([0,y],[x,t],'v',tension),arc([x,t],[Q,y],'h',tension),
    {a:[Q,y],c1:[Q,355],c2:[x+side/2,jaw+79],b:[x+side/2,jaw]},
    poly([x+side/2,jaw],[x+side/2,foot],[x-side/2,foot],[x-side/2,jaw]),
    {a:[x-side/2,jaw],c1:[x-side/2,jaw+164],c2:[Q-side,436],b:[Q-side,y]},
    arc([Q-side,y],[x,t-cap],'v',K),arc([x,t-cap],[side,y],'h',K)));

  if(!p.mono && !p.chunky) {
    // An @ is one continuous return around a smaller, enclosed bowl.
    const aStroke=Math.min(94,v*.695), right=636, elbow=right-aStroke;
    const mark=solid(ln([right,501],[right,179]),
      arc([right,179],[690,117],'v'),arc([690,117],[900-aStroke,323],'h',.64),
      arc([900-aStroke,323],[450,739-aStroke],'v',.58),
      arc([450,739-aStroke],[aStroke,295],'h',.59),
      arc([aStroke,295],[450,-151+aStroke],'v',.59),
      {a:[450,-151+aStroke],c1:[554,-151+aStroke],c2:[584,-145+aStroke],b:[658,-117+aStroke]},
      {a:[689,-117],c1:[620,-145],c2:[555,-151],b:[450,-151]},
      arc([450,-151],[0,295],'h',.59),arc([0,295],[450,739],'v',.59),
      arc([450,739],[900,323],'h',.58),arc([900,323],[690,117-aStroke],'v',.61),
      arc([690,117-aStroke],[elbow,179],'h',.64),ln([elbow,179],[elbow,501]));
    const left=184, mid=(left+right)/2;
    g.at=make(mark,solid(oval([mid,515],[right-aStroke*.32,281],[mid,47],[left,281])),
      hole(oval([mid,515-aStroke],[elbow,281],[mid,47+aStroke],[left+aStroke,281])));
  } else g.at=compactAt(p,sb);
  g.ampersand=ampersand(p,sb,!!p.poster);
  g[p.poster?'ampersand.curved':'ampersand.straight']=ampersand(p,sb,!p.poster);
}

// Draw the spiral at its intended aspect ratio. The mono fits into the
// column without horizontal compression. Give the poster cut a larger
// return and enough clearance at the open end for both strokes.
function compactAt(p,sb) {
  const {mono,w3:w}=p;
  const W=mono?562:p.poster?865:p.tall?1030:926;
  const top=mono?634:747, base=mono?-30:-155, mid=(top+base)/2;
  const pen=mono?w(41,54,71):w(77,94,115);
  const wall=mono?pen*1.08:pen*1.07;
  const cx=W*.505, x=W*(mono?.705:.682), stem=x-wall;
  const shoulder=mono?456:520, floor=mono?144:82;
  const left=mono?105:W*.195, cy=(shoulder+floor)/2;
  const crown=(left+stem)/2+pen*.175;
  const turn=mono?247:253, join=mono?212:166;
  const tailX=x+W*.069, tailY=mono?197:176;
  const exit=W*(mono?.696:.681), lift=mono?24:34;
  const k=p.poster?.599:.561;
  const mark=solid(
    ln([x,shoulder-9],[x,turn]),
    arc([x,turn],[tailX,tailY],'v',.628),
    arc([tailX,tailY],[W-pen,mid+23],'h',.639),
    arc([W-pen,mid+23],[cx,top-pen],'v',k),
    arc([cx,top-pen],[pen,mid],'h',k),
    arc([pen,mid],[cx,base+pen],'v',k),
    {a:[cx,base+pen],c1:[W*.57,base+pen],c2:[exit-pen*.24-W*.043,base+pen+lift*.44],b:[exit-pen*.24,base+pen+lift]},
    {a:[exit+pen*.24,base+lift],c1:[exit+pen*.24-W*.06,base+lift*.32],c2:[W*.599,base],b:[cx,base]},
    arc([cx,base],[0,mid],'h',k),arc([0,mid],[cx,top],'v',k),
    arc([cx,top],[W,mid+23],'h',k),
    arc([W,mid+23],[tailX,tailY-pen],'v',.635),
    {a:[tailX,tailY-pen],c1:[tailX-(tailX-stem)*.55,tailY-pen],c2:[stem+pen*.28,join-(join-tailY+pen)*.63],b:[stem+pen*.06,join]},
    {a:[stem+pen*.06,join],c1:[stem-(stem-crown)*.245,floor+9],c2:[crown+(stem-crown)*.48,floor],b:[crown,floor]},
    arc([crown,floor],[left,cy],'h',k),arc([left,cy],[crown,shoulder],'v',k),
    {a:[crown,shoulder],c1:[crown+(stem-crown)*.48,shoulder],c2:[stem-(stem-crown)*.234,shoulder-19],b:[stem,shoulder-(mono?52:69)]},
    ln([stem,shoulder-(mono?52:69)],[stem,shoulder-9]));
  const center=(left+wall+stem)/2;
  return glyph(sb,sb,[mark,hole(oval([center,shoulder-pen],[stem,cy],
    [center,floor+pen],[left+wall,cy],p.poster?.576:K))]);
}

// Ampersand drawings in reading order, measured down from cap height.
// Each row holds corresponding on-curve points and cubic handles for one
// side of a loop. The two arms share the head and the left of the bowl.
const ampDrawings = [
  { // Light
    head: [
      [86,139], [86,52,155,-12,247,-12], [340,-12,405,52,405,139],
      [405,222,353,272,266,320]
    ],
    bow: [
      [444,518], [491,454,514,385,517,327], [565,327],
      [561,405,528,488,477,554], [608,700], [543,700], [445,591],
      [380,670,303,712,220,712]
    ],
    slash: [
      [448,522], [552,333], [607,333],
      [482,560], [608,700], [543,700], [456,603],
      [411,682,342,712,220,712]
    ],
    bowl: [
      [88,712,0,630,0,509], [0,409,72,363,191,309],
      [116,227,86,195,86,139]
    ],
    eye: [
      [235,285], [313,243,356,203,356,140], [356,79,309,32,247,32],
      [183,32,135,80,135,140], [135,185,158,199,235,285]
    ],
    lower: [
      [222,343], [114,393,50,434,50,510], [50,600,121,667,221,667]
    ],
    roundExit:[[295,667,360,621,413,556]],
    straightExit:[[317,667,383,633,422,565]]
  },
  { // Regular
    head: [
      [89,146], [89,53,166,-12,268,-12], [373,-12,446,55,446,146],
      [446,227,403,284,319,332]
    ],
    bow: [
      [457,484], [496,429,516,372,521,318], [610,318],
      [602,403,572,487,522,555], [654,700], [536,700], [466,623],
      [405,682,327,712,240,712]
    ],
    slash: [
      [464,491], [555,321], [654,321],
      [527,560], [654,700], [536,700], [475,633],
      [426,691,362,712,240,712]
    ],
    bowl: [
      [97,712,0,629,0,508], [0,411,65,353,178,307],
      [114,237,89,201,89,146]
    ],
    eye: [
      [253,259], [322,221,357,194,357,146], [357,97,320,66,268,66],
      [216,66,180,99,180,147], [180,182,201,202,253,259]
    ],
    lower: [
      [235,369], [146,410,93,444,93,506], [93,580,156,631,244,631]
    ],
    roundExit:[[310,631,365,605,408,559]],
    straightExit:[[331,631,374,608,412,564]]
  },
  { // Heavy
    head: [
      [92,154], [92,57,177,-12,313,-12], [451,-12,542,50,542,155],
      [542,239,502,299,429,345]
    ],
    bow: [
      [521,443], [549,401,565,347,570,295], [716,295],
      [710,388,679,479,628,556], [763,700], [552,700], [489,633],
      [429,685,356,712,273,712]
    ],
    slash: [
      [528,450], [604,306], [771,306],
      [637,566], [763,700], [552,700], [501,646],
      [446,692,383,712,273,712]
    ],
    bowl: [
      [101,712,0,633,0,508], [0,401,65,343,171,295],
      [117,237,92,202,92,154]
    ],
    eye: [
      [313,230], [356,207,390,185,390,149], [390,112,359,89,315,89],
      [275,89,242,113,242,149], [242,177,264,180,313,230]
    ],
    lower: [
      [271,401], [200,434,159,459,159,506], [159,556,206,589,274,589]
    ],
    roundExit:[[324,589,367,565,399,537]],
    straightExit:[[338,589,374,569,403,541]]
  }
];

function ampersand(p,sb,straight=false) {
  const weight=p.mono?p.w3(52,85,142):p.chunky?p.w3(93,119,166):Math.min(166,p.Vc*.96);
  const i=weight<92?0:1, t=i?(weight-92)/74:(weight-48)/44;
  const [a,b]=ampDrawings.slice(i,i+2);
  const points=(key)=>a[key].map((row,r)=>row.map((n,j)=>lerp(n,b[key][r][j],t)));
  const contour=(kind,start,...rows)=>{
    let point=start;
    return kind(rows.map(row=>{
      const next=row.slice(-2);
      const seg=row.length===2?ln(point,next):{a:point,c1:row.slice(0,2),c2:row.slice(2,4),b:next};
      point=next;
      return seg;
    }));
  };
  const path=[
    contour(solid,...points('head'),...points(straight?'slash':'bow'),...points('bowl')),
    contour(hole,...points('eye')),
    contour(hole,...points('lower'),...points(straight?'straightExit':'roundExit'))
  ];
  return glyph(sb,sb*.65,path.map(c=>mapC(c,([x,y])=>[x,700-y])));
}

// Ease the corners between straight strokes. Trim each edge by at most
// half its length, preserving the same point order at every master.
function soften(c,radius) {
  const edges=c.segs;
  const trim=edges.map((s,i)=>{
    const prev=edges[(i+edges.length-1)%edges.length];
    if(s.c1||prev.c1)return null;
    const distance=b=>Math.hypot(s.a[0]-b[0],s.a[1]-b[1]);
    const d1=distance(prev.a), d2=distance(s.b);
    const reach=Math.min(radius,d1*.48,d2*.48);
    const a=mixp(s.a,prev.a,reach/d1), b=mixp(s.a,s.b,reach/d2);
    return {a,b,c1:mixp(a,s.a,K),c2:mixp(b,s.a,K)};
  });
  const segs=[];
  edges.forEach((s,i)=>{
    const start=trim[i], end=trim[(i+1)%edges.length];
    if(start)segs.push(start);
    segs.push(s.c1?s:ln(start?.b||s.a,end?.a||s.b));
  });
  return {hole:c.hole,segs};
}

export function draw(style, wght) {
  const p = parameters(style, wght);
  const {width, alt} = p;
  const glyphs={};
  for(const name of Object.keys(G)){
    if(name.endsWith('1')||name.endsWith('2'))continue;
    glyphs[name]=G[name](p);
  }
  glyphs['a.alt']=alt.a?G.a2(p):G.a1(p);
  if(!p.poster)liningFigures(p,glyphs);
  operators(p,glyphs);
  symbols(p,glyphs);
  if (p.geometric) {
    for (const name of ['a.alt','g','b','d','p','q']) glyphs[name]=roundLower(p,name);
    glyphs['a.loop'] = doubleA(p,true);
    glyphs['a.original'] = glyphs.a;
    glyphs.a = p.poster ? posterA(p) : doubleA(p,false);
    glyphs['a.cut'] = singleA(p,false);
    glyphs['a.tangent'] = singleA(p,true);
    glyphs.k = geometricK(p);
    for (const variant of ['step','shelf','dot']) {
      glyphs['J.'+variant] = capitalJ(p,variant);
      glyphs['j.'+variant] = lowerJ(p,variant);
    }
    glyphs['J.original'] = glyphs.J;
    glyphs.J = glyphs['J.step'];
    delete glyphs['J.step'];
    for (const variant of ['inset','sweep','hook']) glyphs['j.'+variant]=lowerJ(p,variant);
    glyphs.f = compactF(p);
    glyphs['j.plain'] = glyphs.j;
    glyphs.j = glyphs['j.inset'];
    delete glyphs['j.inset'];
    // Retain the original advances and leave the archived studies intact.
    const sWidth = p.Rw*p.xh/p.caph + (p.mono ? p.w3(83,82,80) : p.w3(19,22,12));
    const drawS = p.chunky && !p.poster ? snake : lowerS;
    glyphs.s = drawS(sWidth,p.xh,p.Vr*.92,p.H*p.w3(.99,.97,.86),p.os,p.sbR,p.hooks);
    if (p.text) {
      // Distinguish capital I and lowercase l in names and short UI labels.
      const {Vc,V,H,barc,caph,asc}=p, arm=Vc+p.w3(168,167,134);
      glyphs.I = glyph(p.sbSc*.59,p.sbSc*.59,[
        rect((arm-Vc)/2,0,(arm+Vc)/2,caph),rect(0,0,arm,barc),rect(0,caph-barc,arm,caph)]);
      const x=V+(p.pick?p.pick(34,30,26,22):p.w3(46,45,38)), y=x*.93;
      glyphs.l = glyph(p.sbS,p.sbR,[solid(ln([0,asc],[0,y]),arc([0,y],[x,0],'v'),
        poly([x,0],[x+26,0],[x+26,H],[x,H]),arc([x,H],[V,y],'h'),ln([V,y],[V,asc]))]);
    }
    glyphs.r = newR(p,'arc');
    for (const style of ['bend','ramp','drop','sweep']) glyphs['r.'+style] = newR(p,style);
    glyphs['r.flat'] = shoulderR(p,'flat');
    glyphs['r.angle'] = shoulderR(p,'angle');
    glyphs['r.round'] = shoulderR(p,'round');
  }
  if(p.geometric && !p.chunky) {
    // Continuous outer edges keep antialiasing even where bars join stems.
    const {Fw:w,Vc:v,barc:b,caph:t,sbSc:l,pick:q}=p;
    const center=q?q(352,353,354,355):t*.545-b/2;
    const reach=w*(q?q(.921,.914,.905,.895):.92);
    const thick=b*(q?q(.971,.955,.94,.924):1);
    const bar=[[v,center+thick/2],[reach,center+thick/2],[reach,center-thick/2],[v,center-thick/2]];
    const top=[[0,0],[0,t],[w,t],[w,t-b],[v,t-b]];
    glyphs.E=glyph(l,p.sbRc,[solid(poly(...top,...bar,[v,b],[w,b],[w,0]))]);
    glyphs.F=glyph(l,l*.3,[solid(poly(...top,...bar,[v,0]))]);
    const W=p.Rw, y=(t-b)/2;
    glyphs.H=glyph(l,l,[solid(poly([0,0],[0,t],[v,t],[v,t-y],[W-v,t-y],[W-v,t],
      [W,t],[W,0],[W-v,0],[W-v,y],[v,y],[v,0]))]);
  }
  if(p.pick) {
    glyphs.e=heavyE(p);
    glyphs.S=heavyCapitalS(p);
    glyphs.B=heavyB(p);
    glyphs.R=heavyR(p);
    glyphs.P=glyph(p.sbSc,p.sbRc,glyphs.R.contours.slice(0,3));
    if(!p.mono) {
      glyphs.s=heavyLowerS(p);
      glyphs.a=heavyA(p);
      glyphs.k=heavyK(p);
    }
  }
  if (p.mono) return monospace(p, glyphs);
  for(const g of Object.values(glyphs)){
    if(p.soft)g.contours=g.contours.map(c=>soften(c,p.V*.41));
    g.adv*=width;
    g.contours=g.contours.map(c=>mapC(c,([x,y])=>[x*width,y]));
  }
  if(p.poster){
    posterCaps(p,glyphs);
    liningFigures(p,glyphs);
  }
  const pairs = Object.fromEntries(Object.entries(kern).map(([k,v])=>[k,Math.round(v*p.w3(1,1,.32))]));
  // The T can overhang the y until the crossbar approaches the x-height.
  // Leave the heavy end almost untouched to keep the terminals separate.
  if (p.geometric) {
    const adjust = (letters,light,regular,black) => {
      for (const pair of letters.split(' ')) pairs[pair]=Math.round(p.w3(light,regular,black));
    };
    adjust('Ty',-125,-114,-25);
    adjust('fo fe fc fg fq fd',-68,-54,-9);
    adjust('fa',-52,-42,-6);
    adjust('fs',-29,-22,-4);
    adjust('fi fl fh fb fk fj',-14,-9,4);
    adjust('ff ft',7,9,21);
    adjust('fr fn fm fu fp',-16,-11,7);
    adjust('ro re rc rg rd rq',-39,-30,-7);
    adjust('ra',-27,-19,-4);
    adjust('rr',-4,-3,3);
    adjust('rf rt',8,12,22);
    // Allow room for the returning j under a preceding descender.
    adjust('gj qj jj',22,42,110);
    if (p.chunky) {
      // The broad terminals need their own fit even at the light end.
      for (const key of Object.keys(pairs)) if (pairs[key]<0) pairs[key]=Math.round(pairs[key]*.36);
      adjust('Ty',-49,-25,7);
      adjust('Te To Ta Tr Tu Tw Ti',-26,-11,7);
      adjust('ff ft fi fl fh fb fk fj',10,16,24);
    }
    if (p.poster) {
      adjust('Ty Te To Ta Tr Tu Tw Ti',-33,0,14);
      adjust('LA',-20,-13,-6);
      adjust('AV VA',-54,-40,-20);
    }
    if (p.text) {
      for (const key of Object.keys(pairs)) if (pairs[key]<0) pairs[key]=Math.round(pairs[key]*.73);
    }
  }
  if (style === 'Circle') pairs.Ty = Math.round(p.w3(-130,-118,-34));
  if (style === 'Mix') pairs.Ty = Math.round(p.w3(-122,-110,-25));
  return {glyphs, kern:pairs};
}

// Fixed pitch. Give the narrow letters a longer reach, lighten the crowded
// diagonals and double arches, then fit every outline to a 620-unit cell.
function monospace(p, glyphs) {
  const {xh:t,w3:w} = p;
  monoDetails(p,glyphs);
  // Three uprights with two usable counters, even at weight 900.
  const pen={...p,V:p.pick?p.pick(82,90,98,106):w(47,69,106),
    H:p.pick?p.pick(82,90,97,105):w(49,70,102)};
  const span=((p.pick?p.pick(561,568,576,582):w(533,557,562))+pen.V)/2;
  glyphs.m=glyph(0,0,[rect(0,0,pen.V,t),arch(pen,0,span),arch(pen,span-pen.V,2*span-pen.V)]);
  glyphs.w=doubleV(w(541,565,589),t,w(49,72,109),0);
  glyphs.W=doubleV(w(553,571,590),p.caph,w(52,76,114),0);
  glyphs.M=G.M({...p,Ow:510,Vc:w(52,78,115)});
  glyphs.A=G.A({...p,Tw:576-p.Vc*.62,Vc:p.Vc*.9});
  for (const [name,g] of Object.entries(glyphs)) {
    if (g.contours.length) {
      const [l,r]=bbox(g.contours);
      const limit=/^[AVMWYw]/.test(name)?590:562;
      const scale=Math.min(1,limit/(r-l));
      const offset=name.startsWith('j') ? -16 : 0;
      g.contours=g.contours.map(c=>mapC(c,([x,y])=>[310+offset+(x-(l+r)/2)*scale,y]));
    }
    g.adv=620;
  }
  return {glyphs,kern:{}};
}

// Poster capitals. Draw at final width so the crossbars, diagonals and
// stacked counters can be balanced independently at the Black master.
function posterCaps(p,g) {
  const w=p.w3, t=700, os=10, top=t+os, floor=-os;
  const v=w(120,169,304), h=w(102,136,218), sb=w(45,34,25), round=w(26,21,15);
  const k=.663, ki=.62;
  const flat=(...cs)=>glyph(sb,sb,cs);
  const curved=(...cs)=>glyph(round,round,cs);
  const diag=(...cs)=>glyph(10,10,cs);
  const polygon=(...pts)=>solid(poly(...pts));
  const ring=(x,y,rx,ry,f)=>oval([x,y+ry],[x+rx,y],[x,y-ry],[x-rx,y],f);
  const W=w(761,798,889), cx=W/2, cy=t/2, side=v*.972;
  const outer=solid(ring(cx,cy,cx,cy+os,k));
  const inner=hole(ring(cx,cy,cx-side,cy+os-h,ki));
  g.O=curved(outer,inner);
  g.Q=curved(outer,inner,polygon([W*.62,182],[W*.88,182],[W*1.022,-57],[W*.76,-57]));

  // Flat-ended C with a squared opening. The G bar turns back into
  // its right wall above a shallower lower counter.
  const cW=W*.96, x=cW/2, r=cW-side, y1=cy+w(85,73,54), y0=t-y1;
  const outside=[arc([cW,y1],[x,top],'v',k),arc([x,top],[0,cy],'h',k),
    arc([0,cy],[x,floor],'v',k),arc([x,floor],[cW,y0],'h',k)];
  const inside=[arc([r,y0],[x,floor+h],'v',ki),arc([x,floor+h],[side,cy],'h',ki),
    arc([side,cy],[x,top-h],'v',ki),arc([x,top-h],[r,y1],'h',ki)];
  g.C=curved(solid(outside,inside));
  const barY=cy+w(0,8,16), barBase=barY-w(84,101,132), throat=cW*.52;
  const gRight=cW-side*.90;
  g.G=curved(solid(outside.slice(0,3),arc([x,floor],[cW,cy-24],'h',k),
    poly([cW,cy-24],[cW,barY],[throat,barY],[throat,barBase],[gRight,barBase]),
    arc([gRight,barBase],[x,floor+h*.79],'v',ki),
    arc([x,floor+h*.79],[side,cy],'h',ki),inside.slice(2)));

  const uW=w(692,741,835), u=uW/2;
  g.U=flat(solid(ln([0,t],[0,cy]),arc([0,cy],[u,floor],'v',.683),
    arc([u,floor],[uW,cy],'h',.683),ln([uW,cy],[uW,t]),
    ln([uW-v,t],[uW-v,cy]),arc([uW-v,cy],[u,floor+h],'v',.61),
    arc([u,floor+h],[v,cy],'h',.61),ln([v,cy],[v,t])));
  const jW=w(512,562,701), jv=v*.92, cut=w(65,80,96), rad=w(38,42,46);
  g.J=flat(solid(poly([jW*.21,t],[jW,t],[jW,cut]),
    arc([jW,cut],[jW-cut,0],'h',.72),ln([jW-cut,0],[cut,0]),
    arc([cut,0],[0,cut],'v',.72),poly([0,cut],[0,344],[jv,344],[jv,h+rad]),
    arc([jv,h+rad],[jv+rad,h],'v'),ln([jv+rad,h],[jW-v-rad,h]),
    arc([jW-v-rad,h],[jW-v,h+rad],'h'),poly([jW-v,h+rad],[jW-v,t-h],[jW*.21,t-h])));

  // The straight strokes share a common stem. Reduce the middle bars
  // where three horizontal bands must fit within cap height.
  const ew=w(601,639,714), eh=w(97,124,170), mid=w(92,112,151);
  g.E=flat(rect(0,0,v,t),rect(0,t-eh,ew,t),rect(0,cy-mid/2,ew*.941,cy+mid/2),rect(0,0,ew,eh));
  g.F=flat(rect(0,0,v,t),rect(0,t-eh*1.08,ew,t),rect(0,cy-mid*.82,ew*.935,cy+mid*.26));
  g.I=flat(rect(0,0,v,t));
  g.L=glyph(sb,12,[rect(0,0,v,t),rect(0,0,w(542,579,644),h)]);
  const hw=w(675,720,823);
  g.H=flat(rect(0,0,v,t),rect(hw-v,0,hw,t),rect(0,cy-h/2,hw,cy+h/2));
  const tw=w(641,694,779);
  g.T=diag(rect(0,t-h,tw,t),rect((tw-v)/2,0,(tw+v)/2,t));
  const nw=w(698,742,835), nv=v*.914;
  g.N=flat(polygon([0,0],[0,t],[nv,t],[nw-nv,w(190,232,375)],[nw-nv,t],
    [nw,t],[nw,0],[nw-nv,0],[nv,w(510,468,325)],[nv,0]));
  const mw=w(826,878,965), m=mw/2, mv=v*.874;
  g.M=flat(polygon([0,0],[0,t],[mv*1.08,t],[m,w(196,250,366)],[mw-mv*1.08,t],
    [mw,t],[mw,0],[mw-mv,0],[mw-mv,w(472,410,315)],[m+v*.19,40],
    [m-v*.19,40],[mv,w(472,410,315)],[mv,0]));

  // D, P, R and B have separate outer and inner radii. Keep the two
  // B counters open even at the heaviest weight.
  const lobe=(width,bottom,ceiling,rad,ink,wall,ir)=>{
    const y=(bottom+ceiling)/2, shoulder=width-rad, tip=width-wall;
    return [
      solid(ln([0,ceiling],[shoulder,ceiling]),arc([shoulder,ceiling],[width,y],'h',.54),
        arc([width,y],[shoulder,bottom],'v',.48),ln([shoulder,bottom],[0,bottom])),
      hole(ln([v,ceiling-ink],[tip-ir,ceiling-ink]),arc([tip-ir,ceiling-ink],[tip,y],'h',.59),
        arc([tip,y],[tip-ir,bottom+ink],'v',.59),ln([tip-ir,bottom+ink],[v,bottom+ink]))];
  };
  const bW=w(634,677,787), bh=w(85,106,139);
  g.B=glyph(sb,round,[...lobe(bW*.97,cy-bh*.5,t,209,bh,v*.926,w(124,99,63)),
    ...lobe(bW,0,cy+bh*.5,214,bh,v*.918,w(130,105,66))]);
  g.D=glyph(sb,round,lobe(W*.933,0,t,345,h*.922,v*.958,w(212,178,118)));
  const pw=w(638,692,795), base=w(259,237,201);
  const bowl=lobe(pw,base,t,246,w(101,123,171),v*.954,w(129,109,74));
  g.P=glyph(sb,round,[rect(0,0,v,t),...bowl]);
  // Echo the curved return of Text R. Keep the two arcs tangent to
  // the waist on the left and to the final upright on the right.
  const waist=w(302,288,259), ink=w(98,119,155), knee=w(310,337,375);
  const reach=w(650,703,805), bend=w(116,109,91), legInside=reach-v*.96;
  const returnLeg=solid(arc([knee,waist+ink],[reach,bend],'h',.639),
    poly([reach,bend],[reach,0],[legInside,0],[legInside,bend]),
    arc([legInside,bend],[knee,waist],'v',.628));
  g.R=glyph(sb,sb*.87,[rect(0,0,v,t),
    ...lobe(pw,waist,t,246,ink,v*.954,w(129,109,74)),returnLeg]);

  const aw=w(728,777,884), a=aw/2, peak=v*.546, leg=v*1.036;
  const crossY=w(142,129,109), crossH=w(90,119,164), nose=w(551,527,487);
  g.A=diag(polygon([0,0],[a-peak,t],[a+peak,t],[aw,0],[aw-leg,0],
    [aw-leg-crossY*.31,crossY],[leg+crossY*.31,crossY],[leg,0]),
    hole(poly([a,nose],[a+w(112,91,67),crossY+crossH],[a-w(112,91,67),crossY+crossH])));
  g.V=vee(aw,t,v*1.035,10);
  g.W=doubleV(w(981,1025,1160),t,v*.674,14);
  g.X=cross(w(721,777,881),t,v*1.066,20);
  const yW=aw, yy=w(280,268,217);
  g.Y=diag(polygon([0,t],[v*1.10,t],[a,yy+v*.66],[yW-v*1.1,t],[yW,t],
    [a+v/2,yy-v*.13],[a+v/2,0],[a-v/2,0],[a-v/2,yy-v*.13]));
  const kw=w(686,732,850);
  g.K=glyph(sb,10,[rect(0,0,v,t),polygon([v*.81,cy],[kw-v*1.25,t],[kw,t],
    [kw*.65,cy+29],[kw,0],[kw-v*1.28,0],[kw*.42,cy-98],[v*.81,cy-184])]);
  const zw=w(654,708,786), zh=h*.94;
  g.Z=glyph(19,19,[polygon([0,0],[0,zh*.91],[zw-v*1.14,t-zh],[17,t-zh],[17,t],
    [zw,t],[zw,t-zh*.91],[v*1.14,zh],[zw,zh],[zw,0])]);
  // Let the inside turns of S move independently from the terminals.
  // The spine arrives vertically at both turns, with matched handle
  // lengths on either side of each extremum.
  const sw=w(659,728,816), upper=sw*.491, lower=sw*.507;
  const entry=w(153,196,289), exit=sw-w(133,179,275);
  const cap=top-w(94,117,158), bottom=floor+w(94,117,158);
  const crown=w(514,513,501), trough=t-crown, radius=w(58,51,43);
  const tip=w(493,494,495), lip=t-tip;
  const left=sw*.022, right=sw*.978;
  const spread=w(49,62,91), handle=w(140,113,82);
  const slant=w(.22,.19,.16);
  // Split each edge of the spine at its inflection. Keep the two
  // handles collinear there so the middle of the stroke flows smoothly.
  const spine=(x0,y0,x1,y1,mx,my,dir)=>{
    const dx=dir*handle, dy=dx*slant;
    return [
      {a:[x0,y0],c1:[x0,y0-dir*w(135,148,174)],c2:[mx-dx*1.41,my+dy*1.41],b:[mx,my]},
      {a:[mx,my],c1:[mx+dx,my-dy],c2:[x1,y1+dir*radius],b:[x1,y1]}];
  };
  g.S=curved(solid(
    arc([right,tip],[upper,top],'v',.583,.638),
    arc([upper,top],[left,503],'h',.608,.568),
    spine(left,503,exit,trough,sw*.48,cy-spread,1),
    {a:[exit,trough],c1:[exit,trough-radius],c2:[sw*.48+handle,bottom],b:[lower,bottom]},
    arc([lower,bottom],[sw-exit,lip],'h',.619,.583),
    arc([0,lip],[lower,floor],'v',.58,.63),
    arc([lower,floor],[sw,197],'h',.613,.57),
    spine(sw,197,entry,crown,sw*.52,cy+spread,-1),
    {a:[entry,crown],c1:[entry,crown+radius],c2:[sw*.52-handle,cap],b:[upper,cap]},
    arc([upper,cap],[right-(entry-left),tip],'h',.614,.577)));
}


// Alternate construction for the fixed-pitch face. The cell stays at 620
// units. Keep the curves of the letters separate from the alignment bars.
function monoDetails(p,g) {
  const {V:v,H:h,Vc:vc,Hc:hc,caph:T,xh:t,w3:w,asc,desc}=p;
  const make=(...shapes)=>glyph(0,0,shapes);
  const W=p.ow, b=p.bar, flag=w(196,201,216), foot=flag;
  const slab=(height,dot)=>make(rect(-v/2,0,v/2,height),
    rect(-foot,0,foot,h),rect(-flag,height-h,0,height),
    ...(dot?[disc(0,t+p.dotGap+p.dot/2,p.dot)]:[]));
  g.i=slab(t,true);
  g.l=slab(asc,false);
  g.I=make(rect(-vc/2,0,vc/2,T),rect(-foot,0,foot,hc),rect(-foot,T-hc,foot,T));

  // Short quarter turns lead to extended horizontal shelves on f, t, j.
  const x=w(131,137,142), reach=w(393,403,444), radius=v+w(50,45,38);
  const atTop=asc-radius;
  const fStem=solid(ln([x,0],[x,atTop]),arc([x,atTop],[x+radius,asc],'v',.71),
    poly([x+radius,asc],[reach,asc],[reach,asc-h],[x+radius,asc-h]),
    arc([x+radius,asc-h],[x+v,atTop],'h',.61),ln([x+v,atTop],[x+v,0]));
  const crossbar=rect(0,t-b,reach,t);
  g.f=make(fStem,crossbar);
  g['f.slab']=make(fStem,crossbar,rect(0,0,reach,h));
  g.t=make(crossbar,solid(ln([x,t+139],[x,radius]),arc([x,radius],[x+radius,0],'v',.71),
    poly([x+radius,0],[reach,0],[reach,h],[x+radius,h]),
    arc([x+radius,h],[x+v,radius],'h',.61),ln([x+v,radius],[x+v,t+139])));
  const jWidth=w(305,323,369), jx=jWidth-v;
  g.j=make(disc(jWidth-v/2,t+p.dotGap+p.dot/2,p.dot),solid(
    poly([0,t],[jWidth,t],[jWidth,desc+radius]),
    arc([jWidth,desc+radius],[jWidth-radius,desc],'v',.73),
    poly([jWidth-radius,desc],[0,desc],[0,desc+h],[jWidth-radius,desc+h]),
    arc([jWidth-radius,desc+h],[jx,desc+radius],'h',.61),
    poly([jx,desc+radius],[jx,t-h],[0,t-h])));
  const stem=w(112,114,106), end=w(419,426,464), lead=stem+v;
  g.r=make(rect(stem,0,lead,t),rect(0,t-h,lead,t),rect(0,0,stem*2+v,h),
    solid(arc([stem+v*.63,t-270],[end-79,t],'v',.63),
      poly([end-79,t],[end,t],[end,t-h],[end-79,t-h]),
      arc([end-79,t-h],[lead,t-278],'h',.61)));

  // The tail of g and the optional curved y share a shallow, flat cut.
  const tailWidth=w(465,487,526), post=tailWidth-v;
  const base=desc-8, mid=tailWidth*.49, turn=20, tip=desc*.19;
  const tail=solid(ln([tailWidth,t],[tailWidth,turn]),
    arc([tailWidth,turn],[mid,base],'v',.616),arc([mid,base],[13,tip],'h',.566),
    arc([13+v,tip],[mid,base+h],'v',.55),arc([mid,base+h],[post,turn],'h',.61),
    ln([post,turn],[post,t]));
  const gy=w(13,17,34), top=t+p.os, cy=(top+gy)/2, extent=tailWidth-v*.37;
  g.g=make(solid(oval([extent/2,top],[extent,cy],[extent/2,gy],[0,cy])),
    hole(oval([tailWidth/2,top-h],[post,cy],[tailWidth/2,gy+h],[v,cy])),tail);
  g['y.curve']=make(tail,solid(ln([0,t],[0,cy]),arc([0,cy],[mid,gy],'v'),
    arc([mid,gy],[tailWidth,cy],'h'),arc([post,cy],[mid,gy+h],'v'),
    arc([mid,gy+h],[v,cy],'h'),ln([v,cy],[v,t])));
  const d=p.diag, width=w(512,533,562);
  const elbow=width*.43, tipX=width*.18;
  g.y=make(solid(poly([0,t],[d,t],[width*.52,d*1.14],[width-d,t],[width,t],[elbow+d*.55,desc*.45]),
    {a:[elbow+d*.55,desc*.45],c1:[elbow,desc],c2:[elbow-23,desc],b:[tipX,desc]},
    ln([tipX,desc],[tipX,desc+h]),
    {a:[tipX,desc+h],c1:[elbow-d*.70,desc+h],c2:[elbow-d*.65,desc+h],b:[elbow,0]},
    ln([elbow,0],[0,t])));

  // The bridge meets a short upturned foot without widening the bowl.
  const aw=p.pick?p.pick(457,468,480,495):w(427,443,493), ax=aw-v, aY=t*.624, crown=aw*.50;
  const lip=t*.695, bridge=t*w(.60,.59,.56), middle=(bridge-p.os)/2;
  const ah=h*(p.pick?p.pick(.881,.837,.79,.745):w(.98,.96,.80)), lipThick=v*w(.95,.94,.87), baseX=aw*.38;
  const counterX=(ax+lipThick)/2, heel=w(45,42,36);
  g.a=make(solid(ln([aw,h+heel],[aw,aY]),arc([aw,aY],[crown,top],'v',.596),
    arc([crown,top],[20,lip],'h'),arc([20+v,lip],[crown,top-ah],'v'),
    arc([crown,top-ah],[ax,aY],'h',.575),ln([ax,aY],[ax,h+heel]),
    arc([ax,h+heel],[aw+heel,0],'v',.726),poly([aw+heel,0],[aw+heel+20,0],[aw+heel+20,h],[aw+heel,h]),
    arc([aw+heel,h],[aw,h+heel],'h',.65)),
    solid(ln([aw,bridge],[baseX,bridge]),arc([baseX,bridge],[0,middle],'h',.60),
      arc([0,middle],[baseX,-p.os],'v',.59),arc([baseX,-p.os],[aw,middle+55],'h',.54)),
    hole(ln([ax,bridge-ah],[counterX,bridge-ah]),arc([counterX,bridge-ah],[lipThick,middle],'h'),
      arc([lipThick,middle],[counterX,ah-p.os],'v'),arc([counterX,ah-p.os],[ax,middle+38],'h',.60)));

  // Round cap J with a compact top bar. The earlier stepped J is ss10.
  const jw=w(460,483,522), rise=jw*.513;
  g['J.original']=g.J;
  g.J=make(rect(jw*.285,T-hc,jw,T),hook(p,{xr:jw,V:vc,ytop:T,bot:-p.osc,xl:0,
    ry:rise,ext:18,Hh:hc,Vt:vc,k:.582}));
  const qWidth=p.Ow, qx=qWidth*.48, qy=w(204,214,220), qEnd=qWidth+15;
  const curve=solid(ln([qx-61,qy],[qx,qy]),
    {a:[qx,qy],c1:[qx+159,qy],c2:[qEnd-150,hc-p.osc],b:[qEnd-37,hc-p.osc]},
    poly([qEnd-37,hc-p.osc],[qEnd,hc-p.osc],[qEnd,-p.osc],[qEnd-37,-p.osc]),
    {a:[qEnd-37,-p.osc],c1:[qEnd-191,-p.osc],c2:[qx+109,qy-hc],b:[qx,qy-hc]},
    ln([qx,qy-hc],[qx-61,qy-hc]));
  g.Q=make(...g.O.contours.map(c=>mapC(c,([u,y])=>[u-p.sbRc,y])),curve);
  const rv=vc*.95, rw=w(482,498,538), knee=287;
  g.R=make(...lobe({...p,Vc:rv},rw,knee,T,hc*.914),rect(0,0,rv,T),
    solid(poly([rw*.49-rv*.52,knee+13],[rw*.49+rv*.64,knee+13],[rw,0],[rw-1.17*rv,0])));
  const mw=w(505,519,559), mv=vc*w(.95,.92,.84);
  g.M=make(solid(poly([0,0],[0,T],[mv,T],[mw/2,w(329,350,409)],
    [mw-mv,T],[mw,T],[mw,0],[mw-mv,0],[mw-mv,w(498,488,407)],
    [mw/2+mv*.32,198],[mw/2-mv*.32,198],[mv,w(498,488,407)],[mv,0])));
  const kw=w(457,478,525);
  const reachY=211-v*.88, slope=(t-reachY)/(kw-v), arm=v*1.37;
  const lower=u=>t-(kw-u)*slope, joint=kw*.56;
  g.k=make(rect(0,0,v,asc),solid(poly([v,reachY+slope*arm],[kw-arm,t],[kw,t],
    [joint,lower(joint)],[kw,0],[kw-v*1.23,0],[joint-v*.72,lower(joint-v*.72)],[v,reachY])));
  g.s=p.pick?heavyLowerS(p):lowerS(W*.853,t,v*.94,h*.94,p.os,0);
  if(p.pick)g.k=heavyK(p);
}
