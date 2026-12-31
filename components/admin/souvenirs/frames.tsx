import { useId, type ReactNode } from 'react';
import { seasonFor, stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { stampFaces } from '../bangla-lettering';
import { latinName } from './countries';
import { paper } from './kit';

// A regular die is a luminance mask: white prints, black is cut away. The
// wear filter roughens the edge and drops specks out of the ink.
export function RegularFrame({
  width,
  height,
  label,
  children,
}: {
  width: number;
  height: number;
  label?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', display: 'block' }}
      aria-label={label}
      role="img"
    >
      <defs>
        <filter id={id + 'wear'} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="3" seed="3" result="edge" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="edge"
            xChannelSelector="R"
            yChannelSelector="G"
            scale="1.25"
            result="carving"
          />
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="23" />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 6 0 0 0 -1.02" />
          <feComposite in="carving" operator="in" />
        </filter>
        <mask id={id + 'die'}>
          <g fill="white" filter={`url(#${id}wear)`}>
            {children}
          </g>
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="currentColor" mask={`url(#${id}die)`} />
    </svg>
  );
}

const grain = { maskImage: 'url(/guestbook/paper.svg)', maskSize: '115px' };

// A small die is 128 × 106: the picture in the top 60 units, then the
// country and the season. `bar` knocks the country out of an inked band.
export function SmallFrame({
  code,
  bar = false,
  pressed,
  children,
}: {
  code: string;
  bar?: boolean;
  /** When the stamp was pressed; today on a proof. */
  pressed?: Date;
  children: ReactNode;
}) {
  const name = latinName(code);
  // The label has 116 units of room. Capitals advance 1, .8 or .6 em.
  const width = name.length <= 5 ? 'Wide' : name.length <= 7 ? 'Regular' : 'Condensed';
  const size = width === 'Condensed' ? Math.min(20, 116 / (0.6 * name.length)) : 20;
  // The vendor calendar only flips temperate countries. The toucan
  // represents the southern Brazilian season too.
  const date = pressed ? new Date(pressed) : new Date();
  if (code === 'BR') date.setMonth(date.getMonth() + 6, 1);
  const season = seasonFor(code, date);
  return (
    <svg
      viewBox="0 0 128 106"
      fill="currentColor"
      role="img"
      aria-label={`${stampFor(code)!.name} · ${season}`}
      style={{
        display: 'block',
        width: '100%',
        fontFamily: stampFaces.Regular,
        fontWeight: 400,
        letterSpacing: 0,
        ...grain,
      }}
    >
      {children}
      {bar && <rect x="3" y="64" width="122" height="23" />}
      <text
        x="64"
        y="83"
        fontSize={size}
        fontFamily={stampFaces[width]}
        textAnchor="middle"
        fill={bar ? paper : 'currentColor'}
      >
        {name}
      </text>
      <path d="M7 97H27M101 97H121" stroke="currentColor" strokeWidth="3" />
      <text x="64" y="103" fontSize="14" textAnchor="middle" letterSpacing=".4">
        {season.toUpperCase()}
      </text>
    </svg>
  );
}

// A compact die is cut on a square grid, a pixel symbol with the Bengali initial.
export function CompactFrame({
  code,
  width,
  height,
  children,
}: {
  code: string;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={stampFor(code)?.bn}
      fill="currentColor"
      style={{ width: '100%', display: 'block', ...grain }}
    >
      <title>{stampFor(code)?.name}</title>
      {children}
    </svg>
  );
}
