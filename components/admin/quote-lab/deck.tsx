'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import './deck.css';

// Apps Joy has designed, drawn small and held like a hand of cards: one in front and
// one either side. Each turns over to the next by itself, or when it's pressed. A web
// app shows its top left corner and runs on past the card; a phone stands in the chip
// with its bottom half out of sight. Everything in them is made up.

const WEB = { w: 138, h: 104 };
const PHONE = { w: 72, h: 110 };
const TURN = 2600;
const LEFT_ALONE = 5000;

type Words = { x: number; y: number; s?: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; serif?: boolean; children: ReactNode };
const T = ({ x, y, s = 5, w = 500, c = '#fff', a = 'start', serif, children }: Words) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} style={{ fontFamily: serif ? 'Georgia, serif' : "'Type of Joy Text', sans-serif", letterSpacing: s > 8 ? '-0.03em' : '-0.01em' }}>
    {children}
  </text>
);
/** Words too small to read. */
const Bar = ({ x, y, w, h = 2.4, c }: { x: number; y: number; w: number; h?: number; c: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
const Box = ({ x, y, w, h, r = 3, c }: { x: number; y: number; w: number; h: number; r?: number; c: string }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />;
const Dot = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <circle cx={x} cy={y} r={r} fill={c} />;
/** The time and the island, at the top of a phone. */
const Status = ({ c }: { c: string }) => (
  <>
    <T x={9} y={9.5} s={4.6} w={600} c={c}>9:41</T>
    <Box x={26} y={4.5} w={20} h={6} c="#000" />
    <Box x={56} y={6} w={8} h={3.6} r={1.2} c={c} />
  </>
);

const Create = () => (
  <>
    <rect width={WEB.w} height={WEB.h} fill="#1d1c29" />
    <rect width={42} height={WEB.h} fill="#15141e" />
    <Dot x={9} y={11} r={3.2} c="#7b5cff" />
    <T x={15} y={12.9} w={600}>Create</T>
    {[22, 30, 38].map((y, i) => <g key={y}><Box x={6} y={y} w={4} h={4} r={1} c="#55536a" /><Bar x={14} y={y + 0.8} w={[12, 18, 15][i]} c="#55536a" /></g>)}
    <Box x={3} y={50} w={36} h={9} r={2.5} c="#2c2b3b" />
    {['#14b8c9', '#14b8c9', '#8d5cf6', '#8d5cf6', '#b6e33c', '#b6e33c'].map((c, i) => <g key={i}><Box x={6} y={52 + i * 9} w={5} h={5} r={1.3} c={c} /><Bar x={14} y={53.3 + i * 9} w={[17, 13, 19, 12, 16, 14][i]} c={i ? '#6a6880' : '#fff'} /></g>)}
    <T x={52} y={21} s={9.5} w={600}>Good morning</T>
    {[{ x: 52, c: '#ff3f6d', n: 'Screens' }, { x: 91, c: '#ff9a1f', n: 'Canvas' }, { x: 130, c: '#14b8c9', n: 'Story' }].map(({ x, c, n }) => (
      <g key={n}>
        <Box x={x} y={30} w={35} h={42} c="#292838" />
        <Box x={x + 7} y={38} w={9} h={9} r={2} c="#403e55" />
        <Box x={x + 18} y={38} w={9} h={9} r={2} c="#403e55" />
        <Box x={x + 7} y={49} w={9} h={6} r={2} c="#403e55" />
        <Dot x={x + 24} y={51} r={6} c={c} />
        <path d={`M${x + 24} 48.4V53.6M${x + 21.4} 51H${x + 26.6}`} stroke="#fff" strokeWidth={1.3} strokeLinecap="round" />
        <T x={x + 17.5} y={66.5} s={5} a="middle">{n}</T>
      </g>
    ))}
    {[82, 94].map((y, i) => <g key={y}><Dot x={56} y={y + 2} r={3.8} c="#fff" /><Bar x={64} y={y} w={[34, 26][i]} c="#fff" /><Bar x={64} y={y + 4.4} w={14} h={1.8} c="#6a6880" /></g>)}
  </>
);
const Carbon = () => (
  <>
    <rect width={WEB.w} height={WEB.h} fill="#14927c" />
    <path d="M9 13a4 4 0 0 1 4-4h3v3a4 4 0 0 1-4 4H9Z" fill="#c8f04b" />
    <T x={19} y={14.4} s={6} w={600}>CarbonDash</T>
    {[66, 84, 106].map((x, i) => <Bar key={x} x={x} y={11.4} w={[12, 16, 12][i]} c="#8fd3c6" />)}
    {['Unlocking', 'climate', 'action'].map((word, i) => <T key={word} x={9} y={40 + i * 14.5} s={15.5} w={500}>{word}</T>)}
    <Box x={9} y={78} w={35} h={12} r={6} c="#c8f04b" />
    <T x={26.5} y={85.8} s={5.2} w={600} c="#12352e" a="middle">Get in touch</T>
    <Box x={82} y={30} w={90} h={90} r={4} c="#fff" />
    <Bar x={88} y={37} w={20} c="#14927c" />
    <Box x={88} y={45} w={22} h={15} r={2.5} c="#dff3ff" />
    <Box x={113} y={45} w={22} h={15} r={2.5} c="#e5e3fb" />
    {[91, 116].map((x) => <g key={x}><Bar x={x} y={48.4} w={9} h={1.8} c="#8b93a5" /><Bar x={x} y={53} w={13} h={3.4} c="#1d2433" /></g>)}
    {[14, 22, 11, 27, 18, 24].map((h, i) => <Box key={i} x={89 + i * 8.4} y={98 - h} w={5} h={h + 8} r={2.5} c={['#8fd9b6', '#a99bf5', '#1d2433', '#7cc4f5', '#a99bf5', '#8fd9b6'][i]} />)}
  </>
);
const Uploads = () => (
  <>
    <rect width={WEB.w} height={WEB.h} fill="#2b2b2b" />
    <rect width={38} height={WEB.h} fill="#1c1a18" />
    <path d="M8 8h3l4 7V8h3v12h-3l-4-7v7H8Z" fill="#e50914" />
    {['#e50914', '#8f8c88', '#8f8c88', '#8f8c88'].map((c, i) => <g key={i}><Box x={7} y={33 + i * 12} w={5} h={5} r={1} c={c} /><Bar x={15} y={34.3 + i * 12} w={[16, 12, 17, 10][i]} c={c} /></g>)}
    <T x={48} y={19} s={10} w={600}>Uploads</T>
    <Box x={112} y={10} w={40} h={12} r={1.5} c="#e50914" />
    <path d="M119 18V13M116.8 15L119 12.8L121.2 15" stroke="#fff" strokeWidth={1.2} fill="none" />
    <Bar x={125} y={14.8} w={20} c="#fff" />
    {[['23', 'this week', '#fff'], ['7', 'on hold', '#e8a33a'], ['3', 'done', '#7fb13b']].map(([n, word, c], i) => <g key={n}><Dot x={52 + i * 33} y={36} r={4} c={c} /><T x={59 + i * 33} y={36.6} s={7} w={600}>{n}</T><T x={59 + i * 33} y={42.6} s={4.4} c="#b9b9b9">{word}</T></g>)}
    {[11, 11, 7, 11, 11, 15, 12, 18, 9, 6, 14, 18, 16, 10, 13, 8, 6, 5].map((h, i) => <rect key={i} x={48 + i * 5.2} y={70 - h} width={3.9} height={h} fill={i > 4 && i < 15 ? '#fff' : '#6d6d6d'} />)}
    {[78, 93].map((y, i) => <g key={y}><Box x={48} y={y} w={17} h={11} r={1} c={['#c96f4a', '#4f8f86'][i]} /><Bar x={69} y={y + 1.6} w={[24, 30][i]} c="#fff" /><Bar x={69} y={y + 6.4} w={15} h={1.8} c="#8f8f8f" /><Box x={108} y={y + 1.5} w={26} h={7} r={1} c={['#e8a33a', '#565656'][i]} /></g>)}
  </>
);
const LINE = 'M8 84L15 81L22 83L30 76L37 78L45 68L52 71L59 55L66 47L73 60L81 64L88 58L96 69L104 73L112 66L121 72L130 63L146 69';
const Property = () => (
  <>
    <rect width={WEB.w} height={WEB.h} fill="#f4f4f6" />
    <path d="M12 9.4L8.4 13L12 16.6M8.6 13H16" stroke="#333" strokeWidth={1.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Box x={86} y={7} w={60} h={12} r={6} c="#fff" />
    <T x={93} y={15} s={5.2} c="#333">Month</T>
    <Box x={112} y={7} w={34} h={12} r={6} c="#111" />
    <T x={118} y={15} s={5.2}>Quarter</T>
    <T x={8} y={30} s={5.6} c="#6b6b73">Estimated value</T>
    <T x={8} y={44} s={14} w={500} c="#111">$234,877</T>
    <Dot x={75} y={39.5} r={4} c="#d8f5e4" />
    <path d="M75 41.6V37.6M73.2 39.2L75 37.4L76.8 39.2" stroke="#169b5b" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`${LINE}V104H8Z`} fill="#ece2fb" />
    <path d={LINE} stroke="#8a3ffc" strokeWidth={1.8} fill="none" strokeLinejoin="round" />
    <Dot x={66} y={47} r={3} c="#8a3ffc" />
    {['Dec', 'Jan', 'Feb', 'Mar'].map((m, i) => <T key={m} x={16 + i * 32} y={98} s={4.8} c="#6b6b73">{m}</T>)}
  </>
);
const Cassi = () => (
  <>
    <rect width={PHONE.w} height={PHONE.h} fill="#fff8f2" />
    <circle cx={64} cy={98} r={40} fill="#ffe1cf" />
    <Status c="#1b1b1b" />
    <T x={7} y={21.5} s={5.6} c="#c9bfb7">Cassi</T>
    <Box x={34} y={16.5} w={31} h={7.6} r={3.8} c="#fff" />
    <Dot x={39} y={20.3} r={1.5} c="#3f6df6" />
    <Bar x={42.5} y={19.3} w={17} h={2} c="#1b1b1b" />
    <T x={7} y={35} s={9} w={400} c="#1b1b1b" serif>Maintenance</T>
    <T x={7} y={44.5} s={9} w={400} c="#1b1b1b" serif>this season</T>
    <Box x={24.2} y={71} w={27} h={4.4} r={2.2} c="#ffae21" />
    {Array.from({ length: 28 }, (_, i) => <T key={i} x={9.4 + (i % 7) * 8.9} y={57 + Math.floor(i / 7) * 12} s={4.4} c="#1b1b1b" a="middle">{i + 1}</T>)}
    <Dot x={45} y={97.5} r={2.3} c="#16b3cf" />
    <Dot x={18.3} y={61.5} r={2.3} c="#f0527a" />
  </>
);
const Foovy = () => (
  <>
    <rect width={PHONE.w} height={PHONE.h} fill="#0c130d" />
    <Status c="#fff" />
    <T x={7} y={25} s={8.4} w={600}>Basket</T>
    <Dot x={56} y={22} r={3.6} c="#ffc08a" />
    <Dot x={62} y={22} r={3.6} c="#7fb8ff" />
    <Box x={6} y={31} w={60} h={10} r={3} c="#1c251d" />
    <path d="M11 33.8V38.2M8.8 36H13.2" stroke="#3ccf63" strokeWidth={1.2} strokeLinecap="round" />
    <T x={17} y={37.8} s={4.8} c="#7d8a7f">Add an item</T>
    {[['Tomatoes', '#ee3f5b'], ['Eggs', '#e9a87a'], ['Milk', '#cfe6ff'], ['Cheddar', '#ffc53a'], ['Lettuce', '#4caf50']].map(([name, c], i) => (
      <g key={name}>
        <circle cx={10} cy={50 + i * 12} r={2.7} fill={i === 1 ? '#3ccf63' : 'none'} stroke={i === 1 ? '#3ccf63' : '#55625a'} strokeWidth={0.9} />
        <Dot x={20} y={50 + i * 12} r={3.8} c={c} />
        <T x={27} y={51.8 + i * 12} s={5.4} c={i === 1 ? '#7d8a7f' : '#fff'}>{name}</T>
      </g>
    ))}
  </>
);

const APPS = [
  { name: 'Tactile Create', Screen: Create },
  { name: 'Cassi', Screen: Cassi, phone: true },
  { name: 'CarbonDash', Screen: Carbon },
  { name: 'Foovy', Screen: Foovy, phone: true },
  { name: 'a property dashboard', Screen: Property },
  { name: 'an upload manager', Screen: Uploads },
];
/** Where a card is, by how many turns it is from the front. */
const PLACES: Record<number, string> = { 0: 'front', 1: 'next', [APPS.length - 1]: 'last' };

export function Deck({ on, still }: { on: boolean; still: boolean }) {
  const [front, setFront] = useState(0);
  const touched = useRef(-Infinity);
  const turn = (by: number) => setFront((n) => (n + by + APPS.length) % APPS.length);
  useEffect(() => {
    if (!on || still) return;
    const timer = setInterval(() => performance.now() - touched.current > LEFT_ALONE && turn(1), TURN);
    return () => clearInterval(timer);
  }, [on, still]);
  const byHand = (by: number) => {
    touched.current = performance.now();
    turn(by);
  };
  return (
    <button
      type="button"
      className="ui-deck"
      aria-label={`Apps Joy designed. In front: ${APPS[front].name}. Press for the next one`}
      onClick={() => byHand(1)}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        byHand(by);
      }}
    >
      {APPS.map(({ name, Screen, phone }, i) => {
        const size = phone ? PHONE : WEB;
        return (
          <span key={name} className="ui-card" data-phone={phone} data-at={PLACES[(i - front + APPS.length) % APPS.length] ?? 'under'}>
            <svg viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
              <Screen />
            </svg>
          </span>
        );
      })}
    </button>
  );
}
