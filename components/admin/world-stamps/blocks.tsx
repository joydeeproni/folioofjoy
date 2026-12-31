import { Fragment, type ReactNode } from 'react';

// Each carving has a 230 × 160 drawing area. White deposits ink in the
// luminance mask, black cuts through it to reveal the paper underneath.
export const ink = (d: string) => <path d={d} />;
export const cut = (d: string) => <path d={d} fill="black" />;
export const line = (d: string, width = 3, carve = false) => (
  <path
    d={d}
    stroke={carve ? 'black' : 'white'}
    strokeWidth={width}
    strokeLinejoin="round"
    strokeLinecap="round"
    fill="none"
  />
);
export const dot = (cx: number, cy: number, r: number, carve = false) => (
  <circle cx={cx} cy={cy} r={r} fill={carve ? 'black' : 'white'} />
);
export const repeat = (count: number, draw: (n: number) => ReactNode) =>
  Array.from({ length: count }, (_, i) => <Fragment key={i}>{draw(i)}</Fragment>);
export const at = (x: number, y: number, s: number, node: ReactNode, angle = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>{node}</g>
);
export const pair = (node: ReactNode) => (
  <>
    {node}
    <g transform="translate(230 0) scale(-1 1)">{node}</g>
  </>
);
export const windows = (x: number, y: number, n: number, rows = 1, pitch = 11, step = 12, w = 5, h = 7) =>
  repeat(rows, (j) =>
    repeat(n, (i) => <rect x={x + i * pitch} y={y + j * step} width={w} height={h} rx={1} fill="black" />),
  );
export const arcades = (x: number, y: number, n: number, pitch = 17, h = 21) =>
  repeat(n, (i) => at(x + pitch * i, y, 1, cut(`M0 0v-${h - 6}q${(pitch - 5) / 2}-12 ${pitch - 5} 0V0Z`)));

export const sun = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {dot(0, 0, 13)}
      {repeat(12, (i) => at(0, 0, 1, ink(i % 2 ? 'M-2-17h4l2-8h-8Z' : 'M-2-17h4l1-12h-7Z'), i * 30))}
    </>,
  );
export const birds = (x: number, y: number, s = 1) =>
  at(x, y, s, ink('M0 0Q9-1 14 5q6-10 18-8-10 4-16 14h-4Q8 4 0 0M16 20q6-2 10 2 3-6 12-6l-11 11Z'));
export const cloud = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M0 0q1-10 10-9 10-19 24-4 12-3 15 8l11 5Z')}
      {line('M17 6h21m6 0h8', 2.5)}
    </>,
  );
export const stars = (x: number, y: number) =>
  at(
    x,
    y,
    1,
    <>
      {ink('M0-12l3 9 10 3L3 3 0 13-3 3-13 0-3-3Z M25 6l2 6 6 2-6 2-2 7-2-7-6-2 6-2Z')}
      {dot(-6, 21, 2.7)}
      {dot(19, -9, 3)}
    </>,
  );
export const crescent = (x: number, y: number) => (
  <>
    {dot(x, y, 15)}
    {dot(x + 6, y - 5, 13, true)}
    {stars(x + 26, y - 3)}
  </>
);
export const water = (
  <>{line('M4 135H225M7 144h27m8 0h54m9 0h23m8 0h34m10 0h42M17 153h48m10 0h8m11 0h57m8 0h40m8 0h9', 4)}</>
);
export const ground = (
  <>
    {line('M5 135h220', 6)}
    {repeat(13, (i) => at(10 + i * 17, 147, 1, ink('M-7 0l7-5 7 5-7 6Z')))}
  </>
);
export const pine = (x: number, y: number, s = 1) =>
  at(x, y, s, ink('M-3 1v-12h-18l13-16h-9l13-18h-8L0-69l12 24H5l12 18H9l12 16H3V1Z'));
export const palm = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-6 0Q6-42-2-74 11-50 2 0Z')}
      {repeat(7, (i) => at(0, -71, 1, ink('M0 3Q-6-23 23-22l-7 6-6 1 4 2-8 3 3 1Z'), i * 47 - 120))}
    </>,
  );
export const sail = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-32-11Q0-6 31-12L20 0h-39ZM-5-55l-21 39h21ZM0-48v32h25Z')}
      {line('M-14-25l6-12', 2, true)}
    </>,
  );
export const peak = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-84 0l36-38 7 3L0-95l24 35 6-2L78 0Z')}
      {cut(
        'M-36-35L0-85l23 37-12-9 8 20L0-61l-10 16 1-13ZM-49-25l-12 15 20-12 6 4-11-11ZM32-52l29 39-22-17Z',
      )}
    </>,
  );
export const hills = ink('M3 131v-9l32-33 12 7 26-28 43 40 33-27 21 9 20-20 37 40v21Z');
export const house = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-23-32L0-54l23 22h-6V0h-34v-32Z')}
      {cut('M-14-32L0-46l14 14L0-39ZM-5 0v-17H5V0Z')}
      {windows(-11, -28, 3, 1, 9, 10, 4, 6)}
    </>,
  );
export const spire = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-13 0v-60h-4v-6h5L0-111l12 45h5v6h-4V0Z')}
      {windows(-8, -53, 2, 2, 11, 20, 5, 13)}
      {line('M-10-60h20M0-91v17', 2.5, true)}
    </>,
  );
export const dome = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-36 0Q-39-22-17-34L0-48 18-34Q40-20 36 0ZM-38 5h76v6h-76Z')}
      {line('M0-44v-18', 4)}
      {dot(0, -58, 4)}
      {line('M-26-6q1-14 17-28M-14-6l9-23M0-7v-27M13-6l-7-25M26-6Q25-20 11-32', 3, true)}
    </>,
  );
export const gate = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-28 0v-75h56V0Z')}
      {cut('M-17 0v-34Q-17-49 0-58q17 9 17 24V0Z')}
      {line('M-22-6v-63h44v63', 2.5, true)}
      {dot(-15, -56, 3, true)}
      {dot(15, -56, 3, true)}
    </>,
  );
export const minaret = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-8 0l3-96L0-122l5 26L8 0ZM-10-88h20v7h-20ZM-11-55h22v6h-22Z')}
      {line('M0-38v28M0-75v11', 3, true)}
    </>,
  );
export const tower = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {ink('M-19 0v-68h-4v-15h8v8h9v-8H6v8h9v-8h8v15h-4V0Z')}
      {windows(-12, -54, 3, 2, 10, 18, 4, 10)}
      {line('M-16-64h32', 3, true)}
      {arcades(-6, 0, 1, 17, 20)}
    </>,
  );
export const cactus = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {line('M0 0v-73m0 51q-20 0-20-15v-16M0-37q19 0 19-16v-10', 10)}
      {line('M0-4v-47', 2, true)}
    </>,
  );
export const bloom = (x: number, y: number, s = 1) =>
  at(
    x,
    y,
    s,
    <>
      {repeat(7, (i) => (
        <ellipse cy="-11" ry="9" rx="6" transform={`rotate(${(i * 360) / 7})`} />
      ))}
      {dot(0, 0, 7, true)}
      {dot(0, 0, 3)}
    </>,
  );
