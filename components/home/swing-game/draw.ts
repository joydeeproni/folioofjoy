import { graphScale } from '@/lib/swing-game/energy';

// Flat shapes and fat round lines, in the colours of the two on the swing.
const INK = { green: '#3aa564', dim: '#ae98ea', red: '#e5542f', yellow: '#f7bd40', dark: '#261c4a' };

/** Makes the canvas as sharp as the screen, and hands back its size in CSS pixels. */
function ready(ctx: CanvasRenderingContext2D) {
  const { canvas } = ctx;
  const k = window.devicePixelRatio || 1;
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) Object.assign(canvas, { width: Math.round(w * k), height: Math.round(h * k) });
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = ctx.lineJoin = 'round';
  return [w, h];
}
const ball = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

/** A green hill that grows with the taps; x is the 10 seconds. `cols` samples fill its width. */
export function drawEnergyGraph(ctx: CanvasRenderingContext2D, samples: readonly number[], cols: number) {
  const [w, h] = ready(ctx);
  const [R, BASE] = [9, h - 4];
  const x = (i: number) => R + (i / (cols - 1)) * (w - R * 2);
  const ground = (to: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(4, BASE);
    ctx.lineTo(Math.max(4, to), BASE);
    ctx.stroke();
  };
  ground(w - 4, INK.dim);
  if (!samples.length) return;

  const scale = graphScale(samples);
  const y = (v: number) => BASE - Math.min(1, v / scale) * (BASE - R * 2);
  const head = samples.length - 1;
  ctx.fillStyle = INK.green;
  ctx.beginPath();
  ctx.moveTo(x(0), BASE + 4);
  samples.forEach((v, i) => ctx.lineTo(x(i), y(v)));
  ctx.lineTo(x(head), BASE + 4);
  ctx.closePath();
  ctx.fill();
  ground(x(head), INK.green);

  let peak = 0;
  samples.forEach((v, i) => { if (v > samples[peak]) peak = i; });
  if (peak !== head && samples[peak] > 1) ball(ctx, x(peak), y(samples[peak]), 6, INK.yellow);
  ball(ctx, x(head), y(samples[head]), R, INK.red);
}

/** Where the swing's been, and where it is. */
export function drawSparkline(ctx: CanvasRenderingContext2D, trace: readonly number[], room: number) {
  const [w, h] = ready(ctx);
  const x = (i: number) => 2 + (i / (room - 1)) * (w - 7);
  // How far out to the side, so going right round is one smooth wave.
  const y = (angle: number) => h / 2 - Math.sin(angle) * (h / 2 - 4);
  ctx.strokeStyle = '#8f78dc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  trace.forEach((angle, i) => ctx.lineTo(x(i), y(angle)));
  ctx.stroke();
  if (trace.length) ball(ctx, x(trace.length - 1), y(trace[trace.length - 1]), 4, INK.dark);
}
