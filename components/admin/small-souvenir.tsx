import type { ReactNode } from 'react';
import type { Souvenir } from './souvenir-prints';
import { smalls } from './souvenirs';
import { SmallFrame } from './souvenirs/frames';
import type { Small } from './souvenirs/kit';

// Each cut is drawn at its final scale. Leave broad open areas between
// strokes so the paper grain doesn't swallow the image at a small size.
const paper = 'var(--stock)';
const motifs = {
  JP: (
    <>
      <circle cx="87" cy="27" r="20" />
      <path d="M67 9 80 34 117 55" fill="none" stroke={paper} strokeWidth="7" />
      <path d="M10 55 38 32 51 9H67L80 34 117 55Z" stroke={paper} strokeWidth="3" />
      <path fill={paper} d="M39 37 53 13H65L77 36 65 28 62 34 56 24 48 34 49 28Z" />
      <path d="M8 52H120V57H8ZM12 32H29V36H12ZM20 24H36V28H20Z" />
    </>
  ),
  DK: (
    <>
      {[12, 48, 84].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d={`M0 50V${i === 1 ? 17 : 24}L16 ${i === 1 ? 1 : 9}L32 ${i === 1 ? 17 : 24}V50Z`} />
          <path fill={paper} d="M6 25h7v8H6ZM19 25h7v8h-7ZM6 38h7v8H6ZM19 38h7v8h-7Z" />
        </g>
      ))}
      <path
        d="M14 57q6.25-3.5 12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0t12.5 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </>
  ),
  AU: (
    <>
      <path d="M3 52 38 33Q51 13 65 20C64-4 93 1 94 15L124 19 92 25Q90 53 57 47L16 60ZM54 51H116V55H54ZM66 46h3v6h-3ZM76 45h3v7h-3Z" />
      <path fill={paper} d="M37 43Q56 19 68 28Q63 43 37 43ZM68 15 89 10 92 19 77 22Z" />
      <circle cx="83" cy="16.5" r="2.4" />
      <path d="m31 3 3 7 8 2-7 4 2 8-7-4-7 4 2-8-6-4 8-2Z" />
    </>
  ),
  CH: (
    <>
      <path d="M4 4h24v24H4ZM4 59 44 27 54 37 79 7 124 59Z" />
      <path fill={paper} d="M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5ZM79 15 60 44 80 30 91 40Z" />
    </>
  ),
  IN: (
    <>
      <path d="M64 54C-17 42 21 3 39 22 27-1 57-3 64 16 72-3 102-1 90 22 106 3 145 42 64 54Z" />
      {[29, 48, 80, 99].map((x, i) => (
        <ellipse key={x} cx={x} cy={i === 0 || i === 3 ? 32 : 16} rx="5" ry="7" fill={paper} />
      ))}
      <path fill={paper} d="M47 58Q43 42 58 35C51 17 74 13 81 30L79 36 72 36 72 39Q85 46 79 58Z" />
      <path d="M53 59Q49 48 62 40L62 30Q64 20 75 29L67 31V43Q80 48 74 59Z" />
    </>
  ),
  EG: (
    <>
      <circle cx="96" cy="19" r="13" />
      <path d="M9 58 58 2 110 58Z" />
      <path fill={paper} d="M58 12 62 25 73 31ZM31 41Q57 16 82 41Q57 58 31 41Z" />
      <circle cx="56" cy="39" r="7" />
    </>
  ),
  BR: (
    <>
      <path d="M8 31Q13 3 58 4C105-1 96 29 99 34L116 60 87 49Q57 35 62 27Z" />
      <path fill={paper} d="M17 25Q24 11 55 10V22ZM69 25Q88 34 90 23L91 40Q71 39 69 25Z" />
      <circle cx="77" cy="16" r="8" fill={paper} />
      <circle cx="77" cy="16" r="4" />
      <path d="M6 56 84 39 85 44 7 61ZM46 48.5Q28 47.5 27 35.5 44 35.5 46 48.5Z" />
    </>
  ),
  BD: (
    <>
      <circle cx="23" cy="17" r="11" />
      <path d="M12 39Q72 50 115 34L96 51H29ZM65 3H69V45H65ZM61 7 29 37H61ZM73 15Q89 18 102 33L73 38ZM69 3H89L79 7 89 11H69ZM12 55H82V59H12ZM88 55H115V59H88Z" />
    </>
  ),
  IT: (
    <>
      <path d="M23 18H89Q86 49 68 49H44Q25 44 23 18ZM12 52H108L94 59H27Z" />
      <path
        d="M86 25Q115 16 104 33L82 42M41 12.5Q34 8.5 41 4.5M56 12.5Q49 8.5 56 4.5M71 12.5Q64 8.5 71 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path d="M32 24Q35 36 44 40" fill="none" stroke={paper} strokeWidth="4" />
    </>
  ),
  NL: (
    <>
      {[21, 64, 107].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 4 : 13}) scale(${i === 1 ? 0.92 : 0.76})`}>
          <path d="M-18 2-7 11 0 0 7 11 18 2Q19 27 3 30V56H-3V30Q-19 27-18 2ZM-3 56Q-22 54-22 34-7 38-3 56ZM3 53Q7 34 22 32 22 49 3 53Z" />
        </g>
      ))}
    </>
  ),
};

const barred = ['DK', 'CH', 'EG', 'BD'];
const cuts: Record<string, Small> = { ...motifs, ...smalls };

export function SmallSouvenir({ code, pressed }: { code: Souvenir; pressed?: Date }) {
  const entry = cuts[code];
  const split = typeof entry === 'object' && entry !== null && 'bar' in entry;
  return (
    <SmallFrame code={code} pressed={pressed} bar={split || (barred.includes(code) && !(code in smalls))}>
      {split ? entry.art : (entry as ReactNode)}
    </SmallFrame>
  );
}
