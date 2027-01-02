import type { ReactNode } from 'react';
import { add, mid, shape, sub, turn, unit, type P } from './shapes';

const line = (...points: P[]) => points.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('');

export type BikeShape = { rear: P; fore: P; crank: P; /** Where the saddle clamps on, and the top of the fork. */ seat: P; head: P; bars: P; r: number; tube: number };
/** Everything on it is held by something: the wheels by their hubs, the hubs by the frame, the frame by its own corners. */
export function Bike({ rear, fore, crank, seat, head, bars, r, tube, colour, rim, dark, roll, pedals, mud, children }: BikeShape & { colour: string; rim: string; dark: string; roll: number; /** How far round the cranks are. */ pedals: number; mud?: string; /** Goes behind the near pedal. */ children?: ReactNode }) {
  const tyre = r * 0.17;
  const wheel = (at: P) => (
    <g transform={`translate(${at.x} ${at.y}) rotate(${((roll * 180) / Math.PI).toFixed(1)})`}>
      {mud && Array.from({ length: 22 }, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 11) * (r - 2)} cy={Math.sin((i * Math.PI) / 11) * (r - 2)} r={3.4 + ((i * 7) % 5) * 0.6} fill={mud} />)}
      <circle r={r - tyre / 2} fill="none" stroke={dark} strokeWidth={tyre} />
      <circle r={r - tyre - r * 0.03} fill="none" stroke={rim} strokeWidth={r * 0.06} />
      {[0, 36, 72, 108, 144].map((a) => (
        <rect key={a} x={tyre - r + 1} y={-r * 0.014} width={(r - tyre - 1) * 2} height={r * 0.028} fill={rim} transform={`rotate(${a})`} />
      ))}
    </g>
  );
  const nut = (at: P) => (
    <>
      <circle cx={at.x} cy={at.y} r={tube * 1.05} fill={dark} />
      <circle cx={at.x} cy={at.y} r={tube * 0.42} fill={rim} />
    </>
  );
  const pedal = (o: number) => {
    const at = add(crank, turn({ x: r * 0.42, y: 0 }, pedals + o));
    return (
      <>
        <path d={line(crank, at)} stroke={dark} strokeWidth={tube * 0.7} strokeLinecap="round" />
        <path d={line(add(at, { x: -r * 0.2, y: 2 }), add(at, { x: r * 0.2, y: 2 }))} stroke={dark} strokeWidth={tube * 0.72} strokeLinecap="round" />
      </>
    );
  };
  const post = add(seat, unit(sub(seat, crank)), tube * 1.9);
  const low = mid(head, fore, 0.16);
  return (
    <g fill="none">
      {pedal(Math.PI)}
      {wheel(rear)}
      {wheel(fore)}
      {/* Post, fork and bars go into the frame, so they're under it. */}
      <path d={line(crank, post)} stroke={dark} strokeWidth={tube * 0.72} />
      <path d={line(fore, head, add(head, unit(sub(head, fore)), tube * 1.5), bars)} stroke={dark} strokeWidth={tube * 0.82} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`${line(rear, crank, seat)}Z${line(seat, head, low, crank)}`} stroke={colour} strokeWidth={tube} strokeLinejoin="round" strokeLinecap="round" />
      <path d={shape([{ x: post.x - tube * 3, y: post.y - tube * 0.5, r: tube * 0.5 }, { x: post.x + tube * 3, y: post.y - tube * 0.5, r: tube * 0.4 }, { x: post.x + tube * 3, y: post.y + tube * 0.1, r: tube * 0.3 }, { x: post.x - tube * 0.6, y: post.y + tube * 0.7, r: tube }, { x: post.x - tube * 3, y: post.y + tube * 0.7, r: tube * 0.6 }])} fill={dark} />
      {nut(rear)}
      {nut(fore)}
      <circle cx={crank.x} cy={crank.y} r={r * 0.2} fill={dark} />
      <circle cx={crank.x} cy={crank.y} r={r * 0.08} fill={rim} />
      {children}
      {pedal(0)}
    </g>
  );
}
