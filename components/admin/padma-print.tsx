import { useId } from 'react';
import { SCRIPT_FONTS } from '@/components/about/stamp-fonts';
import { stampFor } from '@/vendor/bengali-pixel-stamps/bengali-pixel-stamps';
import { Initial } from './world-stamps/initial';
import { Caption } from './world-stamps/caption';
import { carvings, type Edition } from './world-stamps/catalogue';
import { proofFont, stampFont, WordOnStamp, type Proof } from './bangla-lettering';
import { Letter } from './stamp-scenes';

const bn = { fontFamily: SCRIPT_FONTS.bengali.family, fontWeight: 700, textAnchor: 'middle' } as const;

function Sky() {
  return (
    <>
      <g transform="translate(97 56) scale(.7)">
        <path d="M-14 0C-15-18 12-21 14-2S-13 19-14 0" />
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${(i * 360) / 14})`}
            d={i % 2 ? 'M-2-20L-4-31 3-32 2-20Z' : 'M-2-20L-5-36 4-37 2-20Z'}
          />
        ))}
      </g>
      <path
        d="M135 37q8-2 14 5 3-10 15-10-10 5-13 15h-4q-3-7-12-10
        M133 56q7-2 11 2 4-6 10-6l-9 11h-3Z
        M252 50q10-2 16 6 6-10 18-9-10 4-16 15h-4q-4-8-14-12
        M264 78q6-8 12-8-4 3-11 13l-11-8q6-1 10 3"
      />
    </>
  );
}

function Village() {
  // A far bank, small enough to stay clear of the bow, the sail and the palm.
  return (
    <g transform="translate(62 136) scale(.75) translate(-62 -147)">
      <path d="M62 147Q63 139 73 139H137Q148 139 150 147Z" />
      <g transform="translate(69 106) rotate(3)">
        <path d="M-4 38Q1 21-1 0Q5 16 2 38Z" />
        {[-83, -38, 12, 74, 134].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg})`}
            d="M-2 2Q-5-17 16-14L11-11 8-11 10-9 5-8 7-6 4-6 2 1Z"
          />
        ))}
      </g>
      <g transform="translate(14 0)">
        <path
          d="M84 118l14-17 20-2 13 17-22 2-11-11-8 11Z
          M90 139v-21l8-11 10 11v21ZM112 139v-21.5l12-1.4v22.9Z"
        />
        <path fill="black" d="M95 139v-14h7v14Zm20-15h5v6h-5Z" />
        <path fill="none" stroke="black" strokeWidth="1.6" d="M104 104l9 10m-3-11 9 10m-4-10 8 9" />
      </g>
    </g>
  );
}

function Boat() {
  return (
    <>
      {/* Mast, fluttering pennant and the stays behind the cloth. */}
      <path d="M184 23l5-2 9 137-5 1Z M189 26q14 3 19-2t19-2l-8 6 8 4q-6-2-17 3t-21 2Z" />
      <path d="M185 44l-61 111m67-113 83 105" stroke="white" fill="none" strokeWidth="2.4" />
      {/* A broad woven sail. The white parts print, black cuts through to the paper. */}
      <path d="M181 40Q145 72 133 127L187 117Q167 86 181 40Z" />
      <path
        d="M171 59q-14 31-24 63m21-49q-8 32-10 46m10-30-1 29m6-17 3 14"
        stroke="black"
        fill="none"
        strokeWidth="2.1"
      />
      <path d="M195 42Q244 61 258 123L201 114Q210 78 195 42Z" />
      <g style={{ color: 'black' }} transform="translate(0 1) rotate(6 224 92)">
        <Letter code="BD" size={27} x={209} y={79} />
      </g>
      <path
        d="M201 50Q232 66 242 96M205 110l47 8"
        stroke="black"
        strokeWidth="2.1"
        fill="none"
        strokeDasharray="4 2"
      />
      {/* Bamboo hoops over a low cabin. */}
      <path d="M141 157q3-24 15-24l20-4q14-1 14 29Z" />
      <path
        d="M160 136q8 3 9 20M168 134q7 2 8 20M176 133q7 3 7 19"
        fill="none"
        stroke="black"
        strokeWidth="2.5"
      />
      <path d="M146 154q3-20 11-15l5 17Z" fill="black" />
      {/* The boatman leans into the oar. */}
      <path d="M223 136a5 5 0 1 1 7 3l1 2 6 9-12 4-3-10-10 2-6-8 2-3 6 6 9-2Z" />
      <path d="M229 147l14-10" stroke="white" strokeWidth="2.6" fill="none" />
      <path d="M109 141Q191 173 284 135Q268 157 248 166L143 168Q121 156 109 141Z" />
      <path d="M126 151Q191 174 266 148" fill="none" stroke="black" strokeWidth="2.5" />
      <path d="M247 136l-33 42-10 6 4-11 37-39Z" stroke="black" strokeWidth="7" paintOrder="stroke" />
    </>
  );
}

function Water() {
  return (
    <>
      <path
        d="M62 153h48M64 159h12m7 0h31M66 166h27m7 0h23
        M64 174h14m7 0h24m12 0h28m7 0h15m7 0h19m30 0h14m7 0h25m7 0h9
        M64 182h31m8 0h21m10 0h11m7 0h34m31 0h13m7 0h24m7 0h19
        M263 165h25m-13-8h14"
        fill="none"
        stroke="white"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
    </>
  );
}

function Fish() {
  return (
    <>
      <path d="M0-6L9-2Q26-15 44 0 28 13 9 2L0 6Z" />
      <circle cx="36" r="2" fill="black" />
      <path d="M32-5q-5 5 0 10M24-5l-4 5 4 5m-6-9-3 4 3 4" stroke="black" strokeWidth="2" fill="none" />
    </>
  );
}

function Rice() {
  return (
    <g>
      <path d="M0 0Q32 17 67 11" fill="none" stroke="white" strokeWidth="2.2" />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${8 + 10 * i} ${[3.9, 7.7, 10.3, 12, 12.6, 12.2][i]}) rotate(${20 - 5 * i})`}
          d="M0 0Q-7.5-1.5-6.8-7.5-1.5-6.8 0 0M0 0Q-6.8 0-8.2 6.5-1.5 5.8 0 0"
        />
      ))}
    </g>
  );
}

export function PadmaPrint({ code = 'BD', lettering }: { code?: Edition; lettering?: Proof }) {
  const country = stampFor(code)!;
  const pixel = proofFont(lettering);
  const label = pixel ? { fontFamily: pixel, fontWeight: 400, textAnchor: 'middle' as const } : bn;
  const scene = code === 'BD' ? null : carvings[code];
  const wide = country.bn.length > 11 || ['AR', 'SA', 'KZ', 'MY', 'CA', 'KH', 'DO', 'UG'].includes(code);
  const id = useId();
  return (
    <svg
      viewBox="0 0 320 320"
      role="img"
      aria-label={`${country.name} · ${country.bn} · ${scene?.[0] ?? 'Padma River'}`}
      style={{ width: '100%', display: 'block' }}
    >
      <defs>
        <filter id={id + 'wear'} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".24" numOctaves="3" seed="12" result="edge" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="edge"
            xChannelSelector="R"
            yChannelSelector="G"
            scale="2.8"
            result="carving"
          />
          <feTurbulence type="fractalNoise" baseFrequency=".93" numOctaves="2" seed="14" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  8 0 0 0 -1.26" />
          <feComposite in="carving" operator="in" />
        </filter>
        <mask id={id + 'cut'}>
          <g fill="white" filter={`url(#${id}wear)`}>
            <path
              d="M39 11H281L308 38V199L281 227H38L12 201V39Z"
              stroke="white"
              strokeWidth="8"
              fill="none"
              strokeLinejoin="round"
            />
            <path d="M8 7h21L8 28Zm304 0v21L291 7ZM8 231v-20l21 20Zm304 0h-21l21-20Z" />
            {scene && <Initial name={country.bn} />}
            <g transform={scene ? 'translate(0 35) scale(1 .9)' : undefined}>
              <g
                stroke="white"
                strokeWidth={pixel ? 0 : 0.85}
                style={{ ...label, fontSize: lettering === 'Padma Box' ? 23 : 26 }}
              >
                <text x="38" y="69">
                  ২৫
                </text>
                <text x="38" y="115">
                  ১২
                </text>
                <text x="38" y="161">
                  ২৬
                </text>
              </g>
              <path d="M38 77l5 5-5 5-5-5Zm0 46 5 5-5 5-5-5Z" />
            </g>
            {scene ? (
              <>
                <g transform="translate(62 23)">{scene[1]}</g>
                <path d="M37 205l8-8 8 8-8 8Z M267 205l8-8 8 8-8 8Z" />
                <Caption label={scene[0]} small />
              </>
            ) : (
              <>
                {' '}
                <Sky />
                <Village />
                <Water />
                <Boat />
                <g transform="translate(51 205)">
                  <Fish />
                </g>
                <g transform="translate(269 205) scale(-1 1)">
                  <Fish />
                </g>
                <text
                  x="160"
                  y="214"
                  lang="bn"
                  style={{ ...bn, fontFamily: stampFont(lettering), fontWeight: 400, fontSize: 23 }}
                >
                  পদ্মা নদী
                </text>
              </>
            )}
            {pixel ? (
              <text
                x="160"
                y="270"
                textLength="295"
                lengthAdjust="spacing"
                style={{ ...label, fontSize: lettering === 'Padma Box' ? 36 : 39 }}
              >
                {country.name.toUpperCase()}
              </text>
            ) : (
              <Caption label={country.name} />
            )}
            {!wide && (
              <>
                {' '}
                <g transform="translate(17 288)">
                  <Rice />
                </g>
                <g transform="translate(303 288) scale(-1 1)">
                  <Rice />
                </g>
              </>
            )}
            {!scene ? (
              <WordOnStamp code="BD" style={lettering ?? 'Padma Box'} x={94} y={284} w={132} h={24} />
            ) : (
              <text
                lang="bn"
                x="160"
                y="307"
                style={{ ...bn, fontSize: wide ? 26 : country.bn.length > 8 ? 25 : 31 }}
              >
                {country.bn}
              </text>
            )}
          </g>
        </mask>
      </defs>
      <rect width="320" height="320" fill="currentColor" mask={`url(#${id}cut)`} />
    </svg>
  );
}
