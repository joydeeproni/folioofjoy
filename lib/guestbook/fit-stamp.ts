// A sheet uses a fixed coordinate system independent of screen zoom: the lab's
// practice sheet by default, or the guestbook spread when one is passed in.
export type Footprint = { x: number; y: number; rx: number; ry: number };
export type StampExtent = Pick<Footprint, 'rx' | 'ry'>;
export type Sheet = { width: number; height: number };
const proofSheet: Sheet = { width: 1000, height: 640 };
const gap = 6;
export function extent(w: number, h: number, degrees: number): StampExtent {
  const angle = (degrees * Math.PI) / 180;
  const c = Math.abs(Math.cos(angle)),
    s = Math.abs(Math.sin(angle));
  // Round outwards to keep antialiased edges and ink bleed inside the box.
  return { rx: Math.ceil((c * w + s * h) / 2), ry: Math.ceil((s * w + c * h) / 2) };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));

// At the requested point, try each die from largest to smallest. If even the
// symbol is blocked, find the nearest free centre in the remaining paper.
export function fitStamp<T extends StampExtent>(
  x: number,
  y: number,
  dies: readonly T[],
  occupied: readonly Footprint[],
  { width, height }: Sheet = proofSheet,
): { x: number; y: number; die: T } | null {
  for (const die of dies) {
    const { rx, ry } = die;
    if (rx + gap > width / 2 || ry + gap > height / 2) continue;
    const px = clamp(x, rx + gap, width - rx - gap),
      py = clamp(y, ry + gap, height - ry - gap);
    // Near the edge prefer the smaller die that stays under the pointer.
    if (die !== dies[dies.length - 1] && (px !== x || py !== y)) continue;
    if (
      occupied.every((b) => Math.abs(px - b.x) >= rx + b.rx + gap || Math.abs(py - b.y) >= ry + b.ry + gap)
    ) {
      return { x: px, y: py, die };
    }
  }

  const die = dies[dies.length - 1];
  if (!die || die.rx + gap > width / 2 || die.ry + gap > height / 2) return null;
  const left = die.rx + gap,
    right = width - left,
    top = die.ry + gap,
    bottom = height - top;
  // Expand existing prints into forbidden rectangles for the new centre.
  // The closest valid x is either the pointer or a vertical edge. At each
  // such x, sweep the sorted intervals to find the closest free y.
  const blocks = occupied
    .map((b) => ({
      l: b.x - b.rx - left,
      r: b.x + b.rx + left,
      t: b.y - b.ry - top,
      b: b.y + b.ry + top,
    }))
    .sort((a, b) => a.t - b.t);
  const candidates = [clamp(x, left, right), ...blocks.flatMap((b) => [b.l, b.r])];
  let best: { x: number; y: number; die: T } | null = null;
  let distance = Infinity;
  for (const px of candidates) {
    const dx = (px - x) ** 2;
    if (px < left || px > right || dx >= distance) continue;
    let low = top;
    function consider(high: number) {
      if (low > high) return;
      const py = clamp(y, low, high);
      const d = dx + (py - y) ** 2;
      if (d < distance) {
        best = { x: px, y: py, die };
        distance = d;
      }
    }
    for (const block of blocks) {
      if (px <= block.l || px >= block.r || block.b <= low) continue;
      consider(Math.min(block.t, bottom));
      low = Math.max(low, block.b);
      if (low > bottom) break;
    }
    consider(bottom);
  }
  return best;
}
