// Type of Joy Bangla — letters. Geometric Bengali drawn on the Type of Joy
// Text proportions: one pen, round turns, straight diagonals, flat ends.
// Every letter is original centre-line geometry; nothing is traced.
// Curves are circular arcs: R asks for the largest circle that fits, so two
// neighbouring R corners make an exact half-circle.
import { bparams, builder, MASTERS } from './bangla-engine.mjs';

export { MASTERS };
const H = 640, TOP = 645;       // headline, and the height of unbarred round tops
const N = 14;                    // radius of a pointed "nose"
const R = 999;                   // the largest circle that fits
const B = {};                    // base letters and signs
// anchors: top (candrabindu), reph, bottom (u, uu, ri, hasanta, nukta) and
// phala (the subjoined ra and ba, which hang from the foot of a stem)
// p.half draws the first member of a conjunct: the same letter without its
// right stem, ending where the next letter begins. p.bare leaves the headline
// off, for the small letters that hang under another.
const base = (p, W, o) => {
  const g = builder(p, W, o);
  g.W = W; g.half = !!p.half;
  g.anchor('top', W / 2, H, { rawY: true }).anchor('reph', W * .66, H, { rawY: true });
  g.anchor('bottom', W / 2, 0, { rawY: true }).anchor('phala', W / 2, 0, { rawY: true });
  const { s, done, matra } = g;
  if (p.bare) g.matra = () => g;
  if (p.half) {
    g.s = (pts, opts = {}) => {
      if (opts.land === undefined) return s(pts, opts);
      const { land, ...rest } = opts;
      return s(pts, { ...rest, capE: 'v' });
    };
    g.done = (l, r, opts) => done(l, (-p.a - 6) / p.sb, opts);
  }
  return g;
};
const stem = (g, x, y0 = 0, y1 = H) => {
  if (g.half && x === g.W) return g;
  g.s([[x, y1], [x, y0]]);
  if (y0 === 0) g.anchor('phala', x, 0, { rawY: true }).anchor('bottom', x - 70, 0, { rawY: true }).anchor('reph', x - 20, H, { rawY: true });
  return g;
};
// a pointed belly on the left of a stem: down to the tip, back to the foot
const belly = (g, x, top = 440, tip = 220, foot = 0, x0 = 0) => g.s([[x, top], [x0, tip, N], [x, foot]], { land: 0 });
// hook above the headline, from a free end at xe to the headline at xs
const flag = (g, xs, xe, y = 752, lift = 84) => g.s([[xe, y + lift], [xe, y, 60], [xs, y, R], [xs, H]]);
const below = (g, x, y = -150) => g.dot(x, y, undefined).anchor('bottom', x, y - 90, { rawY: true });

// ---------- vowels -------------------------------------------------------------
const bowlA = (g, x1) => g.s([[50, H], [50, 0, R], [x1, 0, R], [x1, 420, R], [x1 - 190, 420, R], [x1 - 190, 290]]);
B.a = (p) => { const W = 590, g = base(p, W).matra(); bowlA(g, 390); g.s([[372, 100], [W, 0]], { land: 0 }); stem(g, W); return g.done(46, 60); };
B.aa = (p) => { const W = 760, g = base(p, W).matra(); bowlA(g, 390); g.s([[372, 100], [590, 0]], { land: 0 }); stem(g, 590); stem(g, W); return g.done(46, 60); };
const bodyI = (g, x0 = 0) => g.s([[x0 + 140, H], [x0 + 140, 500, N], [x0 + 400, 500, R], [x0 + 400, 276, R], [x0 + 110, 276, N], [x0 + 420, 0]], { capE: 'base' });
B.i = (p) => { const W = 430, g = base(p, W).matra(); bodyI(g); flag(g, 330, 70); return g.done(50, 44); };
B.ii = (p) => {
  const W = 520, g = base(p, W).matra();
  g.s([[130, H], [130, 520, N], [330, 520, R], [330, 336, R], [70, 336, R], [70, 110, R], [270, 110]]);
  g.s([[470, H], [410, 0]], { capE: 'base' }); flag(g, 330, 70);
  return g.done(50, 44);
};
const bodyU = (g) => g.s([[40, 470], [40, 0, R], [430, 0, R], [430, 470, 120], [235, 470, N], [235, H]]);
B.u = (p) => { const W = 470, g = base(p, W).matra(); bodyU(g); flag(g, 340, 80); return g.done(46, 46); };
B.uu = (p) => { const W = 470, g = base(p, W).matra(); bodyU(g); flag(g, 340, 80); g.s([[330, 40], [330, -130, 84], [150, -130]]); return g.done(46, 46); };
B.ri = (p) => {
  const W = 640, g = base(p, W).matra('L', 330);
  belly(g, 330, 440, 220, 0, 0); stem(g, 330); g.ring(95, 548, 66, 66, { t: .8 });
  g.s([[330, 230], [W, 90, 10], [W, 760]]); g.matra('L', 330);
  return g.done(44, 60);
};
const bodyE = (g, W) => { g.s([[W, 622], [236, 622, 70], [40, 160, N], [W, 160]]); g.ring(206, 508, 60, 60, { t: .8, fixed: true }); };
B.e = (p) => { const W = 440, g = base(p, W); stem(g, W, 0, H); bodyE(g, W); return g.done(44, 60); };
B.ai = (p) => { const W = 440, g = base(p, W); stem(g, W, 0, H); bodyE(g, W); flag(g, W, 150, 762, 90); return g.done(44, 60); };
const bodyO = (g, top = 520) => g.s([[245, 400], [245, 600, R], [40, 600, R], [40, 0, R], [430, 0, R], [430, top]]);
B.o = (p) => { const W = 490, g = base(p, W); bodyO(g); return g.done(44, 50); };
B.au = (p) => { const W = 470, g = base(p, W); bodyO(g, 640); g.s([[430, 600], [430, 762, 100], [190, 762, 60], [190, 846]]); return g.done(44, 50); };

// ---------- consonants -----------------------------------------------------------
B.ka = (p) => {
  const W = 610, x = 340, g = base(p, W).matra();
  belly(g, x); stem(g, x);
  g.s([[x, 420], [596, 420, 130], [596, 160, 130], [466, 160]]);
  return g.done(42, 40);
};
B.kha = (p) => {
  const W = 520, g = base(p, W).matra(W, 'R');
  g.s([[30, 505], [30, TOP, 138], [306, TOP, 138], [306, 500, 70], [10, 250, N], [W, 0]], { land: 0 });
  stem(g, W, 0, 690);
  return g.done(44, 60);
};
B.ga = (p) => {
  const W = 420, g = base(p, W).matra(190, 'R');
  g.s([[30, 430], [30, TOP, R], [300, TOP, R], [300, 330, 120], [150, 330]]);
  stem(g, W, 0, 690);
  return g.done(46, 60);
};
B.gha = (p) => {
  const W = 480, g = base(p, W).matra();
  g.s([[110, H], [110, 540, N], [300, 540, R], [300, 360, R], [12, 360, N], [W, 0]], { land: 0 });
  stem(g, W);
  return g.done(42, 60);
};
B.nga = (p) => {
  const W = 460, g = base(p, W);
  g.s([[40, 300], [40, 0, R], [430, 0, R], [430, 330, 110], [285, 330, N], [285, 500]]);
  g.ring(285, 565, 75, 75, { t: .82 }); g.s([[235, 610], [40, 640]], { t: .9 });
  return g.done(44, 46);
};
B.ca = (p) => {
  const W = 440, g = base(p, W).matra();
  g.s([[70, H], [70, 0, 60], [430, 0, 150], [430, 300, 90], [70, 480]]);
  return g.done(58, 40);
};
B.cha = (p) => {
  const W = 500, g = base(p, W).matra();
  g.s([[70, H], [70, 330, 96], [330, 330, 96], [330, 545, 96], [200, 545]]);
  g.s([[300, 545], [486, 545, 150], [486, 180, 150], [70, 180, 10], [470, -80]]);
  return g.done(58, 40);
};
B.ja = (p) => {
  const W = 620, g = base(p, W).matra();
  g.s([[40, 450], [40, 0, R], [400, 0, R], [400, 360, 40], [280, 500, 40], [410, H]]);
  g.s([[400, 360], [W, 360, 70], [570, 0]], { capE: 'base' });
  return g.done(44, 44);
};
B.jha = (p) => {
  const W = 640, g = base(p, W).matra('L', 330);
  belly(g, 330, 440, 235, 0, 0); stem(g, 330);
  g.s([[330, 240], [W, 100, 10], [W, 700]]);
  g.s([[W, H - 1], [W + 70, H - 1]], { capE: 'v' });
  return g.done(42, 6);
};
B.nya = (p) => {
  const W = 650, x = 380, g = base(p, W);
  g.s([[246, 440], [246, 632, 100], [40, 632, 100], [40, 250, 126], [x, 250]]);
  stem(g, x, 0, 632);
  g.s([[x, 632], [600, 632, 92], [600, 448, 92], [460, 448]], { t: .94 });
  g.s([[460, 448], [636, 448, 99], [636, 250, 99], [x, 250]], { t: .94 });
  return g.done(44, 44);
};
const bowlTa = (g, top = 365) => g.s([[70, H], [70, 0, 60], [430, 0, R], [430, top, R], [196, top]]);
B.tta = (p) => { const W = 440, g = base(p, W).matra(); bowlTa(g); flag(g, 330, 80); return g.done(58, 42); };
B.ttha = (p) => {
  const W = 440, g = base(p, W).matra();
  g.ring(220, 222, 222, 222); stem(g, 220, 430, H); g.s([[340, 840], [225, 840, 80], [225, H]]);
  return g.done(46, 46);
};
B.dda = (p) => { const W = 470, g = base(p, W).matra(); bodyU(g); return g.done(46, 46); };
B.ddha = (p) => { const W = 440, g = base(p, W).matra(); bowlTa(g); return g.done(58, 42); };
B.nna = (p) => {
  const W = 440, g = base(p, W).matra(W, 'R');
  g.s([[W, TOP], [40, TOP, R], [40, 330, R], [296, 330]]);
  stem(g, W, 0, 690);
  return g.done(46, 60);
};
B.ta = (p) => { const W = 500, g = base(p, W).matra(); bowlA(g, 470); return g.done(46, 44); };
B.tha = (p) => {
  const W = 520, g = base(p, W).matra(W, 'R');
  g.ring(150, 520, 125, 125); g.s([[250, 590], [316, 500, 60], [10, 250, N], [W, 0]], { land: 0 });
  stem(g, W, 0, 690);
  return g.done(44, 60);
};
B.da = (p) => {
  const W = 440, g = base(p, W).matra();
  g.s([[70, H], [70, 300, 14], [430, 520, 36], [384, 0]], { capE: 'base' });
  return g.done(58, 44);
};
B.dha = (p) => {
  const W = 470, g = base(p, W).matra(W, 'R');
  g.s([[214, 616], [40, 616, 85], [40, 446, 80], [W, 520]]);
  g.s([[124, 462], [0, 250, N], [W, 0]], { land: 0 });
  stem(g, W);
  return g.done(42, 60);
};
B.na = (p) => {
  const W = 450, g = base(p, W).matra();
  g.s([[62, 290], [62, 440, 104], [250, 440, 90], [W, 70]]); g.dot(70, 300, p.dot * .98);
  stem(g, W);
  return g.done(40, 60);
};
B.pa = (p) => {
  const W = 440, g = base(p, W).matra(W, 'R');
  g.s([[W, TOP], [70, TOP, 150], [70, 440, 120], [196, 292]]);
  g.s([[56, 186], [W, 476]]);
  stem(g, W, 0, 690);
  return g.done(46, 60);
};
B.pha = (p) => {
  const W = 620, x = 380, g = base(p, W).matra();
  g.s([[90, H], [200, 480, 16], [20, 340, N], [x, 0]], { land: 0 });
  stem(g, x);
  g.s([[x, 440], [606, 440, 120], [606, 200, 120], [486, 200]]);
  return g.done(44, 40);
};
B.ba = (p) => { const W = 440, g = base(p, W).matra(); belly(g, W); stem(g, W); return g.done(42, 60); };
B.bha = (p) => {
  const W = 520, g = base(p, W).matra();
  g.s([[40, 480], [40, 0, R], [486, 0, R], [486, 410, 150], [340, H]]);
  g.s([[416, 520], [300, 330, 56], [186, 330, 66], [186, 476]]);
  return g.done(46, 44);
};
B.ma = (p) => {
  const W = 470, g = base(p, W).matra();
  g.s([[120, H], [120, 236, 16], [W, 236]]); g.dot(100, 250, p.dot * 1.04);
  stem(g, W);
  return g.done(46, 60);
};
B.ya = (p) => {
  const W = 460, g = base(p, W).matra();
  g.s([[80, H], [220, 470, 16], [10, 330, N], [W, 0]], { land: 0 });
  stem(g, W);
  return g.done(44, 60);
};
B.ra = (p) => { const W = 440, g = base(p, W).matra(); belly(g, W); stem(g, W); below(g, 215, -138); return g.done(42, 60); };
B.la = (p) => {
  const W = 520, g = base(p, W).matra();
  g.s([[262, 330], [262, 170, R], [40, 170, R], [40, 452, 111], [W, 452]]);
  stem(g, W);
  return g.done(46, 60);
};
B.sha = (p) => {
  const W = 500, g = base(p, W).matra(W, 'R');
  g.s([[10, 606], [250, 606, 130], [250, 300, 120], [50, 300, N], [50, 362]]);
  g.s([[W, 640], [250, 640, 140], [250, 300, 130], [420, 300, N], [420, 362]]);
  stem(g, W, 0, 690);
  return g.done(46, 60);
};
B.ssa = (p) => {
  const W = 450, g = base(p, W).matra();
  belly(g, W); stem(g, W); g.s([[70, 610], [W, 250]], { t: .92 });
  return g.done(42, 60);
};
B.sa = (p) => {
  const W = 480, g = base(p, W).matra();
  g.s([[90, H], [250, 440, 50], [250, 170, 100], [66, 170, 70], [66, 262]]);
  g.s([[250, 300], [250, 410, 104], [W, 410]]);
  stem(g, W);
  return g.done(46, 60);
};
B.ha = (p) => { const W = 430, g = base(p, W).matra(); bodyI(g); return g.done(50, 44); };
// Assamese ra and wa, and the avagraha
B.raAssamese = (p) => { const W = 440, g = base(p, W).matra(); belly(g, W); stem(g, W); g.s([[120, 96], [250, -70]], { t: .9 }); return g.done(42, 60); };
B.waAssamese = (p) => { const W = 440, g = base(p, W).matra(); belly(g, W); stem(g, W); g.s([[70, -96], [330, -96]], { t: .9 }); return g.done(42, 60); };
B.avagraha = (p) => { const W = 360, g = base(p, W); g.s([[330, TOP], [60, TOP, 120], [60, 340, 120], [320, 340, 10], [150, 0]], { capE: 'base' }); return g.done(44, 40); };
B.rra = (p) => { const W = 470, g = base(p, W).matra(); bodyU(g); below(g, 235, -138); return g.done(46, 46); };
B.rha = (p) => { const W = 440, g = base(p, W).matra(); bowlTa(g); below(g, 250, -138); return g.done(58, 42); };
B.yya = (p) => {
  const W = 460, g = base(p, W).matra();
  g.s([[80, H], [220, 470, 16], [10, 330, N], [W, 0]], { land: 0 }); stem(g, W); below(g, 200, -138);
  return g.done(44, 60);
};
B.khandata = (p) => {
  const W = 340, g = base(p, W);
  g.ring(150, 540, 100, 100, { t: .9 }); g.s([[76, 480], [40, 380, 40], [40, 300, 46], [320, 20]], { capE: 'base' });
  return g.done(44, 40);
};
B.anusvara = (p) => {
  const W = 300, g = base(p, W);
  g.ring(150, 470, 132, 132, { t: .92 }); g.s([[60, 250], [280, 10]], { capS: 'h', capE: 'h' });
  return g.done(50, 46);
};
B.visarga = (p) => { const W = 230, g = base(p, W); g.ring(115, 500, 112, 112, { t: .9 }); g.ring(115, 150, 112, 112, { t: .9 }); return g.done(52, 52); };

// the rare letters: vocalic l, long vocalic r and l, and their signs
const bodyNine = (g) => { g.ring(140, 484, 136, 136); g.s([[250, 400], [420, 230, 60], [420, 0, 190], [60, 0, 190], [60, 200]]); };
const tailBelow = (g, x) => g.s([[x + 40, -40], [x - 90, -150, 12], [x + 110, -262]], { t: .88 });
B.li = (p) => { const W = 440, g = base(p, W); bodyNine(g); return g.done(44, 44); };
B.rri = (p) => {
  const W = 640, g = base(p, W).matra('L', 330);
  belly(g, 330, 440, 220, 0, 0); stem(g, 330); g.ring(95, 548, 66, 66, { t: .8 });
  g.s([[330, 230], [W, 90, 10], [W, 760]]); g.matra('L', 330); tailBelow(g, 330);
  return g.done(44, 60);
};
B.lli = (p) => { const W = 440, g = base(p, W); bodyNine(g); tailBelow(g, 240); return g.done(44, 44); };
B.isshar = (p) => { const W = 330, g = base(p, W); g.s([[40, 644], [40, 520, R], [290, 520, R], [290, 644]], { t: .9 }); g.dot(165, 668, p.dot * .9); g.s([[165, 470], [165, 330]], { t: .9 }); return g.done(44, 44); };
B.rupeeMark = (p) => { const W = 430, g = base(p, W); g.s([[20, 600], [110, 660, 30], [110, 0, 120], [420, 0, 160], [420, 300, 160], [250, 300]]); g.s([[110, 300], [-10, 150]], { t: .9 }); return g.done(48, 44); };
const numerator = (p, n) => { const W = 190 + 130 * (n - 1), g = base(p, W); for (let i = 0; i < n; i++) g.s([[30 + 130 * i, 250], [160 + 130 * i, 520]], { t: .9, capS: 'h', capE: 'h' }); return g.done(50, 50); };
B.numOne = (p) => numerator(p, 1);
B.numTwo = (p) => numerator(p, 2);
B.numThree = (p) => numerator(p, 3);
B.numFour = (p) => { const g = base(p, 0); g.s([[0, p.b], [0, 560]], { t: .9 }); return g.done(74 + p.a, 74 + p.a); };
B.numLess = (p) => { const W = 230, g = base(p, W); g.s([[10, 420], [10, 560, 90], [W, 560, 90], [W, 0]], { t: .9 }); return g.done(50, 64); };
B.denomSixteen = (p) => { const W = 240, g = base(p, W); g.ring(120, 330, 120, 120, { t: .85 }); return g.done(50, 50); };

// ---------- digits and punctuation ---------------------------------------------
const D = 650;
B.zero = (p) => { const W = 400, g = base(p, W); g.ring(200, D / 2, 200, D / 2 + 8); return g.done(44, 44); };
B.one = (p) => { const W = 340, g = base(p, W); g.ring(165, 165, 165, 165); g.s([[320, 165], [320, 330, 60], [70, D]], { capE: 'h' }); return g.done(44, 40); };
B.two = (p) => { const W = 420, g = base(p, W); g.s([[40, 500], [40, TOP, 136], [380, TOP, 150], [380, 470, 70], [20, 215, N], [410, 0]], { capE: 'base' }); return g.done(44, 40); };
B.three = (p) => { const W = 470, g = base(p, W); bodyO(g, D); return g.done(44, 52); };
B.four = (p) => { const W = 400, g = base(p, W); g.ring(200, 479, 171, 171); g.ring(200, 188, 188, 188); return g.done(44, 44); };
B.five = (p) => {
  const W = 420, g = base(p, W);
  g.s([[330, TOP], [40, TOP, R], [40, 0, 204], [330, 0, 86], [330, 150]]);
  g.s([[200, TOP], [384, TOP, 96], [384, 410, 96], [250, 410]]);
  return g.done(44, 40);
};
B.six = (p) => { const W = 440, g = base(p, W); g.s([[290, TOP], [40, TOP, 200], [40, 0, R], [410, 0, R], [410, 380, R], [180, 380]]); return g.done(44, 44); };
B.seven = (p) => { const W = 400, g = base(p, W); g.ring(185, 460, 185, 185); g.s([[360, 450], [360, 0]]); return g.done(44, 56); };
B.eight = (p) => { const W = 460, g = base(p, W); g.s([[60, D], [60, 0, 176], [384, 0, 176], [384, 320, 70], [470, 450]]); return g.done(56, 34); };
B.nine = (p) => { const W = 440, g = base(p, W); g.ring(140, 484, 136, 136); g.s([[250, 400], [420, 230, 60], [420, 0, 190], [60, 0, 190], [60, 200]]); return g.done(44, 44); };
B.taka = (p) => {
  const W = 440, g = base(p, W);
  g.s([[20, 660], [110, 730, 30], [110, 0, 120], [430, 0, 170], [430, 330, 170], [250, 330]]);
  g.s([[0, 470], [270, 470]]);
  return g.done(40, 44);
};
B.danda = (p) => { const g = base(p, 0); g.s([[0, -10 + p.b], [0, 660]], { t: 1 }); return g.done(120 + p.a, 74 + p.a); };
B.ddanda = (p) => { const g = base(p, 0); const d = p.tv + p.w3(96, 104, 96); g.s([[0, -10 + p.b], [0, 660]]).s([[d, -10 + p.b], [d, 660]]); const o = g.done(120 + p.a, 74 + p.a); o.adv += d; return o; };

// ---------- vowel signs and marks ------------------------------------------------
// spacing signs
B.aaMatra = (p) => { const g = base(p, 0).matra(); stem(g, 0); return g.done(96 + p.a, 62 + p.a); };
// the arch of i and ii reaches over the neighbouring letter; reach is its length
const iSign = (p, reach) => {
  const g = base(p, 0).matra();
  stem(g, 0); g.s([[0, 600], [0, 862, Math.min(240, reach - 110)], [reach, 862, 100], [reach, 748]]);
  return g.done(62 + p.a, 96 + p.a);
};
B.iMatra = (p) => iSign(p, 400 * p.sx);
B['iMatra.narrow'] = (p) => iSign(p, 290 * p.sx);
B['iMatra.wide'] = (p) => iSign(p, 520 * p.sx);
const iiSign = (p, reach) => {
  const g = base(p, 0).matra();
  stem(g, 0); g.s([[0, 600], [0, 862, Math.min(240, reach - 110)], [-reach, 862, 100], [-reach, 748]]);
  return g.done(96 + p.a, 62 + p.a);
};
B.iiMatra = (p) => iiSign(p, 400 * p.sx);
B['iiMatra.narrow'] = (p) => iiSign(p, 290 * p.sx);
B['iiMatra.wide'] = (p) => iiSign(p, 520 * p.sx);
const eBody = (g) => g.s([[250, H], [40, H, 160], [40, 0, 160], [226, 0, 44], [226, 96]]);
B.eMatra = (p) => { const W = 250, g = base(p, W); eBody(g); return g.done(46, 0); };
B.aiMatra = (p) => { const W = 250, g = base(p, W); eBody(g); g.s([[190, 600], [190, 772, 84], [30, 772, 46], [30, 856]]); return g.done(46, 0); };
B.auMark = (p) => { const g = base(p, 0).matra(); stem(g, 0); g.s([[0, 600], [0, 772, 96], [-230, 772, 46], [-230, 856]]); return g.done(96 + p.a, 62 + p.a); };
B.yaPhala = (p) => { const W = 236, g = base(p, W); g.s([[0, 590], [222, 590, 96], [222, 70, 104], [70, 70]]); return g.done(-6, 56); };

// marks: zero advance, drawn around their own attachment point at x = 0
const mark = (p, f, name, y) => { const g = builder(p, 0, { raw: true }); f(g); g.anchor('_' + name, 0, y, { raw: true }); return g.done(0, 0, { zero: true }); };
B.uMatra = (p) => mark(p, (g) => { g.ring(-40, -128, 92, 92, { t: .8, fixed: true }); g.s([[20, -190], [140, -282]], { t: .8 }); }, 'bottom', 0);
B.uuMatra = (p) => mark(p, (g) => g.s([[96, -44], [-112, -44, 72], [-112, -176, 72], [112, -176, 60], [112, -270]], { t: .92 }), 'bottom', 0);
B.riMatra = (p) => mark(p, (g) => g.s([[60, -30], [-104, -150, 12], [120, -262]], { t: .92 }), 'bottom', 0);
B.rriMatra = (p) => mark(p, (g) => g.s([[60, -30], [-104, -120, 12], [100, -190, 12], [-104, -262]], { t: .88 }), 'bottom', 0);
B.liMatra = (p) => mark(p, (g) => { g.ring(-40, -118, 86, 86, { t: .76, fixed: true }); g.s([[30, -130], [96, -200, 40], [96, -282]], { t: .76 }); }, 'bottom', 0);
B.lliMatra = (p) => mark(p, (g) => { g.ring(-40, -118, 86, 86, { t: .76, fixed: true }); g.s([[30, -130], [96, -200, 40], [96, -282, 50], [-70, -282]], { t: .76 }); }, 'bottom', 0);
B.hasanta = (p) => mark(p, (g) => g.s([[-70, -36], [88, -196]], { t: .92 }), 'bottom', 0);
B.nukta = (p) => mark(p, (g) => g.dot(0, -138, p.dot, { raw: true }), 'bottom', 0);
B.candrabindu = (p) => mark(p, (g) => { g.s([[-124, 838], [-124, 714, R], [124, 714, R], [124, 838]], { t: .86 }); g.dot(0, 846, p.dot * .86, { raw: true }); }, 'top', 640);
B.reph = (p) => mark(p, (g) => g.s([[-62, 704], [74, 884]], { t: .94, capS: 'h' }), 'reph', 640);
B.raPhala = (p) => mark(p, (g) => g.s([[-250, -58], [0, -178, 10], [0, 30]], { t: .94 }), 'phala', 0);
B.baPhala = (p) => mark(p, (g) => { g.s([[40, -30], [40, -280]], { t: .86 }); g.s([[40, -96], [-150, -176, 10], [40, -272]], { t: .86 }); }, 'phala', 0);
B.dottedcircle = (p) => {
  const W = 470, g = base(p, W), n = 12, d = p.dot * .62;
  for (let i = 0; i < n; i++) g.dot(g.X(W / 2) + Math.cos(i * 2 * Math.PI / n) * 205, 320 + Math.sin(i * 2 * Math.PI / n) * 205, d, { raw: true });
  return g.done(46, 46);
};

export const UNICODE = {
  a: 0x985, aa: 0x986, i: 0x987, ii: 0x988, u: 0x989, uu: 0x98A, ri: 0x98B, e: 0x98F, ai: 0x990, o: 0x993, au: 0x994,
  ka: 0x995, kha: 0x996, ga: 0x997, gha: 0x998, nga: 0x999, ca: 0x99A, cha: 0x99B, ja: 0x99C, jha: 0x99D, nya: 0x99E,
  tta: 0x99F, ttha: 0x9A0, dda: 0x9A1, ddha: 0x9A2, nna: 0x9A3, ta: 0x9A4, tha: 0x9A5, da: 0x9A6, dha: 0x9A7, na: 0x9A8,
  pa: 0x9AA, pha: 0x9AB, ba: 0x9AC, bha: 0x9AD, ma: 0x9AE, ya: 0x9AF, ra: 0x9B0, la: 0x9B2, sha: 0x9B6, ssa: 0x9B7, sa: 0x9B8, ha: 0x9B9,
  rra: 0x9DC, rha: 0x9DD, yya: 0x9DF, khandata: 0x9CE, anusvara: 0x982, visarga: 0x983, candrabindu: 0x981,
  nukta: 0x9BC, aaMatra: 0x9BE, iMatra: 0x9BF, iiMatra: 0x9C0, uMatra: 0x9C1, uuMatra: 0x9C2, riMatra: 0x9C3, rriMatra: 0x9C4,
  eMatra: 0x9C7, aiMatra: 0x9C8, oMatra: 0x9CB, auMatra: 0x9CC, hasanta: 0x9CD, auMark: 0x9D7,
  zero: 0x9E6, one: 0x9E7, two: 0x9E8, three: 0x9E9, four: 0x9EA, five: 0x9EB, six: 0x9EC, seven: 0x9ED, eight: 0x9EE, nine: 0x9EF,
  raAssamese: 0x9F0, waAssamese: 0x9F1, avagraha: 0x9BD, taka: 0x9F3, danda: 0x964, ddanda: 0x965, dottedcircle: 0x25CC,
  li: 0x98C, rri: 0x9E0, lli: 0x9E1, liMatra: 0x9E2, lliMatra: 0x9E3, isshar: 0x9FA, rupeeMark: 0x9F2,
  numOne: 0x9F4, numTwo: 0x9F5, numThree: 0x9F6, numFour: 0x9F7, numLess: 0x9F8, denomSixteen: 0x9F9,
};

// ---------- conjuncts ------------------------------------------------------------
// Letters with a right stem lose it before another consonant.
export const HALF = ['kha', 'ga', 'gha', 'nna', 'tha', 'dha', 'na', 'pa', 'ba', 'ma', 'ya', 'la', 'sha', 'ssa', 'sa'];
// Letters without one carry the second letter underneath, at reduced size.
export const STACK = {
  ka: ['ka', 'tta', 'ta', 'ma', 'la', 'sa', 'ssa'], ga: [], nga: ['ka', 'kha', 'ga', 'gha', 'ma'],
  ca: ['ca', 'cha', 'nya'], ja: ['ja', 'jha', 'nya'], nya: ['ca', 'cha', 'ja', 'jha'],
  tta: ['tta', 'ma'], dda: ['dda'], ta: ['ta', 'tha', 'na', 'ma'], da: ['ga', 'gha', 'da', 'dha', 'bha', 'ma'],
  pha: ['la'], bha: ['la'], ha: ['na', 'nna', 'ma', 'la'],
};
const scaled = (g, k, dx, dy) => ({
  adv: g.adv * k,
  contours: g.contours.map((c) => ({ hole: c.hole, segs: c.segs.map((s) => Object.fromEntries(Object.entries(s).map(([key, v]) => [key, [v[0] * k + dx, v[1] * k + dy]]))) })),
  anchors: Object.fromEntries(Object.entries(g.anchors || {}).map(([key, v]) => [key, [v[0] * k + dx, v[1] * k + dy]])),
});
function stack(p, first, second) {
  const k = .58, thin = p.w3(.84, .8, .6) / k;
  const top = B[first](p);
  const small = B[second]({ ...p, bare: true, a: p.a * thin, b: p.b * thin, tv: p.tv * thin, th: p.th * thin, dot: p.dot * thin * .9, sb: 0 });
  const x = top.anchors.bottom[0] - small.adv * k / 2, dx = Math.max(-10, Math.min(top.adv - small.adv * k + 10, x));
  const under = scaled(small, k, dx, -H * k - p.w3(16, 14, 6));
  return { adv: top.adv, contours: [...top.contours, ...under.contours],
    anchors: { ...top.anchors, bottom: [under.anchors.bottom[0], under.anchors.bottom[1] - 6], phala: [under.anchors.phala[0], under.anchors.phala[1] - 6] } };
}
// The conjuncts that have a shape of their own.
const L = {};
L.k_ssa = (p) => {
  const W = 650, x = 420, g = base(p, W).matra();
  stem(g, x);
  g.s([[x, 420], [636, 420, 122], [636, 176, 122], [514, 176]]);
  g.s([[x, 410], [110, 410, 86], [110, 300]]); g.dot(112, 300, p.dot * .98);
  g.s([[56, H], [236, 410]]);
  g.s([[262, 410], [262, 196, 84], [150, 196]]); g.dot(150, 196, p.dot * .98);
  return g.done(42, 40);
};
L.j_nya = (p) => {
  const W = 680, g = base(p, W).matra();
  g.s([[40, 450], [40, 0, 178], [390, 0, 178], [390, 360, 40], [276, 500, 46], [400, H]]);
  g.s([[390, 470], [560, 470, 78], [560, 314, 78], [470, 314]], { t: .94 });
  g.s([[470, 314], [666, 314, 86], [666, 130, 86], [390, 130]], { t: .94 });
  return g.done(44, 44);
};
const triangle = (g, x) => { g.s([[66, H], [44, 160, 16], [x, 160]]); g.s([[x, 470], [x, 0]]); g.s([[x, 470], [56, 372]], { butt: true }); g.anchor('phala', x, 0, { rawY: true }).anchor('bottom', x - 90, 0, { rawY: true }); };
L.t_ra = (p) => { const W = 440, g = base(p, W).matra(); triangle(g, W); return g.done(46, 60); };
L.k_ra = (p) => { const W = 640, x = 400, g = base(p, W).matra(); triangle(g, x); g.s([[x, 440], [626, 440, 118], [626, 204, 118], [508, 204]]); return g.done(46, 40); };
L.t_ta = (p) => {
  const W = 640, x1 = 600, g = base(p, W).matra();
  g.s([[50, H], [50, 0, 190], [x1, 0, 190], [x1, 400, 140], [x1 - 360, 400, 62], [x1 - 360, 275]]);
  g.s([[x1 - 180, 400], [x1 - 180, 262]]);
  return g.done(46, 44);
};
export const LIGATURES = { k_ssa: ['ka', 'ssa'], j_nya: ['ja', 'nya'], t_ra: ['ta', 'ra'], k_ra: ['ka', 'ra'], t_ta: ['ta', 'ta'] };

// glyphs without a code point of their own, as the sequence they stand for
export const SEQUENCE = {
  reph: [[0x9B0, 0x9CD], 'rphf'], raPhala: [[0x9CD, 0x9B0], 'blwf'], baPhala: [[0x9CD, 0x9AC], 'blwf'],
  yaPhala: [[0x9CD, 0x9AF], 'pstf'],
};
const join = (parts) => {
  let x = 0; const contours = [], anchors = {};
  for (const g of parts) {
    for (const c of g.contours) contours.push({ hole: c.hole, segs: c.segs.map((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, [v[0] + x, v[1]]]))) });
    for (const [k, v] of Object.entries(g.anchors || {})) anchors[k] = [v[0] + x, v[1]];
    x += g.adv;
  }
  return { adv: x, contours, anchors };
};
export function drawBangla(wght) {
  const p = bparams(wght), glyphs = {};
  for (const [name, f] of Object.entries(B)) glyphs[name] = f(p);
  for (const name of HALF) glyphs[name + '.half'] = B[name]({ ...p, half: true });
  for (const [name, f] of Object.entries(L)) glyphs[name] = f(p);
  const drawn = new Set(Object.values(LIGATURES).map((pair) => pair.join('_')));
  for (const [first, list] of Object.entries(STACK)) for (const second of list) {
    const name = first + '_' + second;
    if (!drawn.has(name)) glyphs[name] = stack(p, first, second);
  }
  glyphs.oMatra = join([glyphs.eMatra, glyphs.aaMatra]);
  glyphs.auMatra = join([glyphs.eMatra, glyphs.auMark]);
  return { glyphs, p };
}
