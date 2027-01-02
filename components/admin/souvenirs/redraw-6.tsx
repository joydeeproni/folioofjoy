import { useId } from 'react';
import {
  at,
  type Compact,
  cut,
  dot,
  initial,
  ink,
  line,
  paper,
  type Regular,
  repeat,
  type Small,
  stampLabel,
  windows,
} from './kit';
import { stampFaces } from '../bangla-lettering';

function Ecuador() {
  return (
    <>
      {ink('M5 5h160v191H5Z')}
      {cut('M17 29h136v162H17ZM9.5 9h151v17H9.5Z')}
      {repeat(22, (i) => (
        <>
          {line(`M8 ${35 + i * 7}l3 3.6 3-3.6`, 2.2, true)}
          {line(`M156 ${35 + i * 7}l3 3.6 3-3.6`, 2.2, true)}
        </>
      ))}
      {stampLabel('MITAD DEL MUNDO', 85, 23, 15.5, 'Condensed')}

      {repeat(12, (i) => at(85, 60, 1, ink(i % 2 ? 'M-1.2-17h2.4l.5 5h-3.4Z' : 'M-1.2-17h2.4l.7 8h-3.8Z'), i * 20 - 110))}
      {line('M24 50h14m5 0h8M31 57h13', 2.6)}
      {line('M119 44h9m5 0h14M125 51h17', 2.6)}

      {ink('M20.5 138.5V121l7-12 6 3 7-14 6 7 5-3 8 14 4 6v16.5Z')}
      {line('M40 105l-4 11 3 10M47 111l5 13M29 117l-3 11M56 119l2 10', 2.2, true)}
      {ink('M149.5 138.5V104l-6-9-7 9-9-16-8 12-5-2-9.5 16v24.5Z')}
      {line('M127 96l-5 13 2 13M130 99l5 10 3 14M143 103l1 17M113 108l-3 15', 2.2, true)}

      <circle cx="85" cy="60" r="10.5" fill="none" stroke="white" strokeWidth="3" />
      {line('M85 50v20', 3)}
      {line('M75.5 60Q85 52 94.5 60Q85 68 75.5 60', 2.2)}
      {ink('M81 70h8v7h-8ZM72 76h26v4.5H72Z')}
      {line('M75 80h20l5.5 72h-31Z', 3)}
      {ink('M90.5 80H95l5.5 72H93Z')}
      {line(
        'M74.5 86H91M73 105h19M72.6 112h20M72 119h20M71.5 126h21M71 133h22M70.4 140h22M70 147h23M82 105v7M78 112v7M87 112v7M83 119v7M77 126v7M86.5 126v7M82 133v7',
        2.4,
      )}
      {stampLabel('E', 83.2, 100.5, 12)}
      {ink('M77.5 152v-9q4.5-6 9 0v9Z')}

      {ink('M54 152h62v4.5H54ZM55 153l1-10h4l1 10ZM109 153l1-11h4l1 11ZM83 156h4l1.5 36h-7Z')}
      {line(
        'M55.3 156v18.5h59.4V156M74 156.5l-8.5 18M96 156.5l8.5 18M71 162.5h28M68.5 168.5h33M55.3 165.5h14.5M100.2 165.5h14.5M63 157v8.5M61 165.5v9M108 157v8.5M110 165.5v9',
        2.6,
      )}

      {ink('M21 152l4-9h21l4 9Z')}
      {line('M27 149v-3M32 149v-3M37 149v-3M42 149v-3', 2, true)}
      {line('M23 152v18h25v-18', 2.6)}
      {ink('M26.5 170v-8q2.5-4 5 0v8ZM33.5 170v-8q2.5-4 5 0v8ZM40.5 170v-8q2.5-4 5 0v8Z')}
      {ink('M120 152l5-8.5h19l5 8.5Z')}
      {line('M127 149v-3M132 149v-3M137 149v-3M142 149v-3', 2, true)}
      {line('M122 152v18h25v-18M137.6 158h3.6M137.6 164h3.6', 2.6)}
      {ink('M126 170v-9q3.5-5 7 0v9Z')}

      {line('M22 180.3h18m6 0h14m6 0h8M28 186.3h18m7 0h21', 2.6)}
      {line('M96 180.3h8m6 0h18m6 0h12M97 186.3h19m7 0h18', 2.6)}

      {stampLabel('ইকুয়েডর', 85, 224, 24)}
    </>
  );
}

function Bolivia() {
  const diamond = (
    <>
      {line('M-9 0L0-10 9 0 0 10Z', 2.6)}
      {ink('M-3 0L0-3.4 3 0 0 3.4Z')}
    </>
  );
  const cabin = (
    <>
      {ink('M-3.5-2.9l7 1v4l-7-1Z')}
      {line('M0 .7v7', 2.6)}
      <rect x="-9" y="7.2" width="18" height="14" rx="4" />
      {cut('M-6 10.2h5v5h-5ZM1 10.2h5v5H1Z')}
    </>
  );
  return (
    <>
      {ink(
        'M5 5h226v4H5ZM5 157h226v4H5ZM5 5h5v156H5ZM13 5h2.6v156H13ZM18.6 5h2.6v156h-2.6ZM226 5h5v156h-5ZM220.4 5h2.6v156h-2.6ZM214.8 5h2.6v156h-2.6Z',
      )}
      {dot(38, 26, 5.5)}
      {repeat(8, (i) => at(38, 26, 1, ink('M-1.3-9h2.6l.5-4.5h-3.6Z'), i * 45))}
      {stampLabel('LA PAZ', 98, 28, 16)}
      {stampLabel('6438 M', 180, 26, 12)}

      {ink('M30 70l10-7 10-5 10-8 10-5 10 1 10 7 8-6 8-4 8 1 10 7 10-9 12-7 11 1 9 8 10 7 12 8 10 6 9 5Z')}
      {cut(
        'M61 53.5l9-5 9 1 11 7.5 9-6.5 7-4 7 1 11 7 11-9 11-7 10 1 8 7 9 6.5-5 3-5-4-5 5-6-6-5 5-6-6-5 5-5-2-7 5-7-5-5 4-5-5-5 4-5-1-7 5.5-7-4.5-5 2-5-5-5 4Z',
      )}
      {line('M74 47l3 9M108 44l-3 10M150 36l4 17M143 38l-5 14', 2.2)}
      {line('M48 64.5h34m7 0h22m30 0h28m6 0h12', 2.4, true)}
      {line('M118 77.5h16m5 0h10', 2.6)}

      {ink('M25 100l2-10 2.5 3 2.5-9 3 7 2.5-5 3 8 2-4 3 10Z')}
      {ink('M25 103.5h10.2v6.6h-10.2ZM25 113.4h10.2v7h-10.2ZM25 123.7h10.2v10.4h-10.2ZM25 137.4h10.2v12.6h-10.2ZM38.5 106.2h11.6v6.6h-11.6ZM38.5 116.1h11.6v7.4h-11.6ZM38.5 126.8h11.6v7.4h-11.6ZM38.5 137.5h11.6v12.5h-11.6ZM53.4 106.3h10.4v10.4h-10.4ZM53.4 120h10.4v7h-10.4ZM53.4 130.3h10.4v7.4h-10.4ZM53.4 141h10.4v9h-10.4ZM67.1 105.8h11.8v10.4h-11.8ZM67.1 119.5h11.8v7h-11.8ZM67.1 129.8h11.8v7.4h-11.8ZM67.1 140.5h11.8v9.5h-11.8ZM82.2 94.4h11v10.4h-11ZM82.2 108.1h11v6.6h-11ZM82.2 118h11v7.4h-11ZM82.2 128.7h11v10.4h-11ZM82.2 142.4h11v7.6h-11ZM145.7 120.4h10.5v7h-10.5ZM145.7 130.7h10.5v7.4h-10.5ZM145.7 141.4h10.5v8.6h-10.5ZM159.5 120.6h10.5v7h-10.5ZM159.5 130.9h10.5v7h-10.5ZM159.5 141.2h10.5v8.8h-10.5ZM173.3 83.8h10.5v7.4h-10.5ZM187.1 82.2h10.5v7h-10.5ZM200.9 80.5h10.5v7.4h-10.5ZM200.9 91.2h10.5v6.2h-10.5ZM200.9 108.7h10.5v6.6h-10.5ZM200.9 118.6h10.5v6.6h-10.5ZM200.9 128.5h10.5v6.6h-10.5ZM200.9 138.4h10.5v11.6h-10.5Z')}
      {cut('M26.8 105.4h2.2v2.8h-2.2ZM31.2 105.4h2.2v2.8h-2.2ZM26.8 115.3h2.2v2.8h-2.2ZM31.2 115.3h2.2v2.8h-2.2ZM26.8 125.6h2.2v2.8h-2.2ZM31.2 125.6h2.2v2.8h-2.2ZM26.8 130.2h2.2v2.8h-2.2ZM31.2 130.2h2.2v2.8h-2.2ZM26.8 139.3h2.2v2.8h-2.2ZM31.2 139.3h2.2v2.8h-2.2ZM26.8 143.9h2.2v2.8h-2.2ZM31.2 143.9h2.2v2.8h-2.2ZM40.8 108.1h2.2v2.8h-2.2ZM45.6 108.1h2.2v2.8h-2.2ZM40.8 118h2.2v2.8h-2.2ZM45.6 118h2.2v2.8h-2.2ZM40.8 128.7h2.2v2.8h-2.2ZM45.6 128.7h2.2v2.8h-2.2ZM40.8 139.4h2.2v2.8h-2.2ZM45.6 139.4h2.2v2.8h-2.2ZM40.8 144h2.2v2.8h-2.2ZM45.6 144h2.2v2.8h-2.2ZM55.3 108.2h2.2v2.8h-2.2ZM59.7 108.2h2.2v2.8h-2.2ZM55.3 112.8h2.2v2.8h-2.2ZM59.7 112.8h2.2v2.8h-2.2ZM55.3 121.9h2.2v2.8h-2.2ZM59.7 121.9h2.2v2.8h-2.2ZM55.3 132.2h2.2v2.8h-2.2ZM59.7 132.2h2.2v2.8h-2.2ZM55.3 142.9h2.2v2.8h-2.2ZM59.7 142.9h2.2v2.8h-2.2ZM69.4 107.7h2.2v2.8h-2.2ZM74.4 107.7h2.2v2.8h-2.2ZM69.4 112.3h2.2v2.8h-2.2ZM74.4 112.3h2.2v2.8h-2.2ZM69.4 121.4h2.2v2.8h-2.2ZM74.4 121.4h2.2v2.8h-2.2ZM69.4 131.7h2.2v2.8h-2.2ZM74.4 131.7h2.2v2.8h-2.2ZM69.4 142.4h2.2v2.8h-2.2ZM74.4 142.4h2.2v2.8h-2.2ZM84.3 96.3h2.2v2.8h-2.2ZM88.9 96.3h2.2v2.8h-2.2ZM84.3 100.9h2.2v2.8h-2.2ZM88.9 100.9h2.2v2.8h-2.2ZM84.3 110h2.2v2.8h-2.2ZM88.9 110h2.2v2.8h-2.2ZM84.3 119.9h2.2v2.8h-2.2ZM88.9 119.9h2.2v2.8h-2.2ZM84.3 130.6h2.2v2.8h-2.2ZM88.9 130.6h2.2v2.8h-2.2ZM84.3 135.2h2.2v2.8h-2.2ZM88.9 135.2h2.2v2.8h-2.2ZM84.3 144.3h2.2v2.8h-2.2ZM88.9 144.3h2.2v2.8h-2.2ZM147.6 122.3h2.2v2.8h-2.2ZM152.1 122.3h2.2v2.8h-2.2ZM147.6 132.6h2.2v2.8h-2.2ZM152.1 132.6h2.2v2.8h-2.2ZM147.6 143.3h2.2v2.8h-2.2ZM152.1 143.3h2.2v2.8h-2.2ZM161.4 122.5h2.2v2.8h-2.2ZM165.9 122.5h2.2v2.8h-2.2ZM161.4 132.8h2.2v2.8h-2.2ZM165.9 132.8h2.2v2.8h-2.2ZM161.4 143.1h2.2v2.8h-2.2ZM165.9 143.1h2.2v2.8h-2.2ZM175.2 85.7h2.2v2.8h-2.2ZM179.7 85.7h2.2v2.8h-2.2ZM189 84.1h2.2v2.8h-2.2ZM193.5 84.1h2.2v2.8h-2.2ZM202.8 82.4h2.2v2.8h-2.2ZM207.3 82.4h2.2v2.8h-2.2ZM202.8 93.1h2.2v2.8h-2.2ZM207.3 93.1h2.2v2.8h-2.2ZM202.8 110.6h2.2v2.8h-2.2ZM207.3 110.6h2.2v2.8h-2.2ZM202.8 120.5h2.2v2.8h-2.2ZM207.3 120.5h2.2v2.8h-2.2ZM202.8 130.4h2.2v2.8h-2.2ZM207.3 130.4h2.2v2.8h-2.2ZM202.8 140.3h2.2v2.8h-2.2ZM207.3 140.3h2.2v2.8h-2.2ZM202.8 144.9h2.2v2.8h-2.2ZM207.3 144.9h2.2v2.8h-2.2Z')}

      {ink('M107 110h9v40h-9ZM119.2 100h11v50h-11ZM133.4 114h9v36h-9Z')}
      {windows(108.8, 113.5, 2, 6, 3.4, 6, 2, 3)}
      {windows(121.2, 104, 2, 8, 4.4, 5.8, 2.6, 3)}
      {line('M135.6 118.5h4.6M135.6 124h4.6M135.6 129.5h4.6M135.6 135h4.6M135.6 140.5h4.6M135.6 146h4.6', 2.2, true)}

      {ink('M173.3 150v-33q4-8 8 0v11l8.2-8 8.1 8v22Z')}
      {line('M177.3 113v-4', 2.6)}
      {cut('M175.8 127v-4q1.5-2.5 3 0v4ZM187.5 150v-8q2-3 4 0v8Z')}
      {dot(189.5, 133, 1.7, true)}

      {line('M25.8 76.2L210.2 103.8', 2.6)}
      {ink('M92 83.7l16 2.4v4.8l-16-2.4ZM98.2 87l-1.4 63h6.4l-1.4-63Z')}
      {at(60, 81.3, 1, cabin)}
      {at(160, 96.3, 1, cabin)}

      {at(24, 179, 1, diamond)}
      {at(54, 179, 1, diamond)}
      {at(182, 179, 1, diamond)}
      {at(212, 179, 1, diamond)}
      {ink('M37.7 170h2.6v18h-2.6ZM195.7 170h2.6v18h-2.6Z')}
      {stampLabel('বলিভিয়া', 118, 188, 24)}
    </>
  );
}

function Bench({ courses }: { courses: string }) {
  return (
    <>
      {ink('M12 98.5h17l31-8.7v3.6l-30.5 9.4V103H12Z')}
      {line('M13.3 102v44.5M29 102.5v23M59 103.3V92.6', 2.6)}
      {ink('M63 147.5L75.2 113 59 103.3 29 125.5Z')}
      {line('M53.5 136.5l14.2-23.7M42.7 129.9L62 109', 2.2, true)}
      {line(courses, 2.4)}
      {ink('M33 118.1l5.5-4v-10l-5.5 2.5ZM42.5 111.1l4.5-3.3v-6.7l-4.5 2.1ZM50.5 105.2l3.5-2.6v-3.9l-3.5 1.7Z')}
    </>
  );
}

function Honduras() {
  return (
    <>
      <path d="M28 7H192V14H199V21H206V28H213V168H7V28H14V21H21V14H28Z" fill="none" stroke="white" strokeWidth="4" />
      {line('M8 148h204M76 148v19M144 148v19', 3)}
      {line('M8 149l17 17.5 17-17.5 17 17.5 17-17.5M8 166.5l17-17.5 17 17.5 17-17.5 17 17.5', 2.4)}
      {line('M144 149l17 17.5 17-17.5 17 17.5 17-17.5M144 166.5l17-17.5 17 17.5 17-17.5 17 17.5', 2.4)}
      {repeat(3, (i) => (
        <>
          {dot(25 + i * 17, 157.8, 1.6)}
          {dot(161 + i * 17, 157.8, 1.6)}
        </>
      ))}
      {stampLabel('COPAN', 110, 163.4, 15)}

      {line('M62 17h22m6 0h12M128 20h16m5 0h9', 2.6)}
      {ink('M12 56V42q1.9-3.6 5-1q1.9-3.6 5-1q2-4 6-2q2-4 6-2q2.5-3.7 6-1q2.5-3.7 6-1q1.8-4.2 6-2.5q1.8-4.2 6-2.5q2.7-3.4 6-0.5q2.7-3.4 6-0.5q3.8-2.4 6 1.5q3.8-2.4 6 1.5q4.2-1.7 6 2.5q4.2-1.7 6 2.5q2.2-3.4 5-0.5q2.2-3.4 5-0.5q1.8-4.2 6-2.5q1.8-4.2 6-2.5q3.5-2.7 6 1q3.5-2.7 6 1q4.4-1.4 6 3q4.4-1.4 6 3q4.5-0.5 5 4q4.5-0.5 5 4q4.2 0.9 3 5q4.2 0.9 3 5H121V43.5H49V56Z')}
      {line('M17 49h26M126 49.5h20', 2.4, true)}
      {line('M14 66h14m5 0h5M136 64h12m5 0h20M140 71h18', 2.6)}

      {line('M37 85V72.7h8V60.3h8V48h64v12.3h8v12.4h8V85Z', 2.6)}
      {ink('M71.5 85l3-37H78l-2 37ZM98.5 85l-3-37H92l2 37ZM82.5 57h5v4.5h-5ZM82.5 70.5h5V75h-5Z')}
      {line('M76.5 52.5h17M76.5 57h17M76.5 61.5h17M76.5 66h17M76.5 70.5h17M76.5 75h17M76.5 79.5h17', 2.2)}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(170 0) scale(-1 1)' : undefined}>
          {line('M53 54.2h21M45 66.5h28.5M37 78.8h35.5M60 48v6.2M67 54.2v6.1M52 60.3v6.2M62 60.3v6.2M57 66.5v6.2M67 66.5v6.2M44 72.7v6.1M54 72.7v6.1M64 72.7v6.1M49 78.8V85M59 78.8V85M68 78.8V85', 2.2)}
        </g>
      ))}

      <Bench courses="M13.3 110H29M13.3 117.5H29M13.3 125.5H29M13.3 132.5h27M13.3 139.5h38.4M21 102.5v7.5M24 110v7.5M20 117.5v8M22 125.5v7M31 127.5v5M18 132.5v7M28 132.5v7M38 132.5v7M23 139.5v7M34 139.5v7M45 139.5v7" />
      <g transform="translate(170 0) scale(-1 1)">
        <Bench courses="M16 110h13M16 117.5h13M16 125.5h13M16 132.5h24.3M16 139.5h35.7M22.5 102.5v7.5M24 117.5v8M23 125.5v7M31 127.5v5M21 132.5v7M30 132.5v7M39 132.5v7M25 139.5v7M35 139.5v7M45 139.5v7" />
      </g>
      {cut('M154.7 96h6v51h-6Z')}
      {line('M154 102v44.5', 2.6)}
      {line('M80 138h10M82 127.5h6M83.5 119.5h3', 2.4)}

      {line('M162 147V82q0-8 8.5-8t8.5 8v65M162 89h17M162 101h17M162 113h17M162 125h17', 2.8)}
      {ink('M166 89v-5q4.5-6 9 0v5ZM170.5 101.5l4 5.5-4 5.5-4-5.5ZM158.5 140h24v7h-24Z')}
      {line('M167.5 95.2h6M168.5 131.5h4', 3.6)}
      {line('M170.5 95v6M167.5 113v6.5M173.5 113v6.5', 2.4)}
      {line('M187 131v16M205 131v16M187 138.5q9 4.5 18 0', 2.6)}
      <ellipse cx="196" cy="131" rx="9" ry="3.6" fill="none" stroke="white" strokeWidth="2.6" />

      {ink('M168 47q-2-6 5-7 1-6 9-5 4-5 11-2 6-2 9 3 6 0 6 6v5ZM189.8 118l1-59h4.4l1 59ZM186.5 120q3.5-2 3.6-10h5.8q.1 8 3.6 10Z')}
      {line('M193 61L180 47M193 61l10-14', 2.6)}
      {line('M185 120h22', 2.4)}

      {line('M14 193l5.5-8 5.5 8 5.5-8 5.5 8 5.5-8 5.5 8 5.5-8 5.5 8M162 193l5.5-8 5.5 8 5.5-8 5.5 8 5.5-8 5.5 8 5.5-8 5.5 8', 2.6)}
      {stampLabel('হন্ডুরাস', 110, 197, 24)}
    </>
  );
}

function CostaRica() {
  const id = useId();
  const arc = { fontFamily: stampFaces.Regular, fontSize: 15, fontWeight: 400, letterSpacing: 0 };
  const bush = (
    <>
      {ink('M0 13.5V6.5Q0 0 5.5 0T11 6.5v7Z')}
      {line('M5.5 3.5v8M5.5 7.5L2.8 5M5.5 10l2.7-2.5', 2, true)}
    </>
  );
  return (
    <>
      <circle cx="108" cy="108" r="103" fill="none" stroke="white" strokeWidth="5" />
      <circle cx="108" cy="108" r="88" fill="none" stroke="white" strokeWidth="2.6" />
      {repeat(60, (i) => at(108, 108, 1, ink('M-5.4-101L0-93 5.4-101Z'), i * 6))}
      <path id={id} d="M38 108a70 70 0 0 1 140 0" fill="none" />
      <path id={id + 'b'} d="M27.5 108a80.5 80.5 0 0 0 161 0" fill="none" />
      <text textAnchor="middle" style={arc}>
        <textPath href={'#' + id} startOffset="50%">
          SARCHI
        </textPath>
      </text>
      <text textAnchor="middle" style={arc}>
        <textPath href={'#' + id + 'b'} startOffset="50%">
          COSTA RICA
        </textPath>
      </text>

      {line('M94 46h12m5 0h8M102 52.5h14M52 50h7', 2.6)}
      {ink('M39.5 68L49 56h7l8 12Z')}
      {line('M50 60.5l-2.5 4M55 60.5l2 4', 2, true)}
      {line('M41 85C44 76 50 72 57 74M62 85C68 68 78 59 92 60S116 68 119 78M134 72.5Q150 56 170 67Q178 71 182 72.5', 2.6)}
      <path
        d="M48 85C50 80 53 78.5 57 79.5M70 85C75 72 82 66 92 66.5S108 71 112 79M78 85C81 77 86 73 92 73.2S102 76 105 81M146 72.5Q153 66 165 72.5"
        fill="none"
        stroke="white"
        strokeWidth="2.6"
        strokeDasharray="5 3.2"
      />

      {ink('M136 88l5-11h36l6 11Z')}
      {line('M144 85v-5M150 85v-5M156 85v-5M162 85v-5M168 85v-5M174 85v-5', 2, true)}
      {line('M139 88v24M180 88v24M137.7 112h43.6M139 103.5h9M146.5 103.5V112', 2.6)}
      <circle cx="161" cy="99" r="6" fill="none" stroke="white" strokeWidth="2.6" />
      {dot(161, 99, 1.6)}

      {ink('M32 89h96v32H32ZM123 121V84q0-3 3-3h3q3 0 3 3v37ZM28.5 121V88q0-2.5 2.5-2.5h2q2.5 0 2.5 2.5v33Z')}
      {line('M38 95.6h82M39 99.5h9M39 116h8M37.6 101.5v12.5M46 104q-5.5-.5-5.5 4t4.5 3.5M104 99.5h16M113 116h7M120.4 101.5v12.5', 2.2, true)}
      {dot(45.6, 108, 1.3, true)}
      {dot(113, 107.5, 1.5, true)}
      {line('M113 102.6v1.6M113 110.8v1.6M108.1 107.5h1.6M116.3 107.5h1.6', 2.2, true)}
      {dot(80, 125, 29.5, true)}

      {line('M126 118.5L177 133.4', 3.6)}
      {line('M168 131l-4.5 20M168 131l4.5 20', 2.6)}
      {line('M174.5 127v5.5', 2.6)}
      {line('M40 151.5h136', 3)}
      {at(38, 138, 1, bush)}
      {at(110, 138, 1, bush)}
      {at(125, 138, 1, bush)}
      {at(140, 138, 1, bush)}
      {line('M70 160h16m6 0h22m6 0h10M86 167.5h18m6 0h14', 2.6)}

      <circle cx="80" cy="125" r="24.5" fill="none" stroke="white" strokeWidth="3" />
      {repeat(8, (i) => at(80, 125, 1, ink('M-3-23.5L0-18.2 3-23.5Z'), 22.5 + i * 45))}
      {at(80, 125, 1, ink('M0-23.6L3.8-9.2L16.7-16.7L9.2-3.8L23.6-0L9.2 3.8L16.7 16.7L3.8 9.2L0 23.6L-3.8 9.2L-16.7 16.7L-9.2 3.8L-23.6 0L-9.2-3.8L-16.7-16.7L-3.8-9.2Z'))}
      {repeat(8, (i) => at(80, 125, 1, dot(0, -11.6, 1.2, true), i * 45))}
      {dot(80, 125, 6.4, true)}
      {dot(80, 125, 3.2)}
    </>
  );
}

function Senegal() {
  const star = 'M0-3.8L1.1-1.2 3.6-1.2 1.6.5 2.3 3.1 0 1.6-2.3 3.1-1.6.5-3.6-1.2-1.1-1.2Z';
  const pier = 'M-3.5 88h7v10h-7ZM-5 97.5h10v4h-10Z';
  const tree = 'M-1.2 1v-10q-3-7-1-15 1-5 2.2-7 1.2 2 2.2 7 2 8-1 15V1Z';
  const leaf = 'M0 0Q4.5-5.5 10.5-2Q5 1.2 0 0Z';
  return (
    <>
      <rect x="7" y="7" width="226" height="143" rx="16" fill="none" stroke="white" strokeWidth="4" />
      {line('M26 9v16.5h98V9', 2.6)}
      {stampLabel('SAINT-LOUIS', 75, 21.5, 14, 'Condensed')}
      {stampLabel('1897', 170, 26, 13)}
      {line('M9 129.5h222', 3)}
      {repeat(7, (i) => at(22 + i * 30, 139.8, 1, line('M0 0c2-4.4 6-4.4 8 0s6 4.4 8 0', 2.6)))}
      {repeat(6, (i) => at(45 + i * 30, 139.8, 1, i % 2 ? dot(0, 0, 2.3) : ink(star)))}

      {line('M68 44h18m6 0h10M78 51.5h16', 2.6)}
      {line('M14 65.5h46', 2.6)}
      {at(19, 65, 0.8, ink(tree))}
      {at(30, 65, 1, ink(tree))}
      {at(41.5, 65, 0.9, ink(tree))}
      {at(53, 65, 0.75, ink(tree))}

      {ink('M116.5 42l4-8.5h14l4 8.5ZM137.5 42l4-8.5h14l4 8.5ZM158.5 42l4-8.5h14l4 8.5ZM179.5 42l4-8.5h14l4 8.5Z')}
      {line('M118.3 42v23.5M139 42v23.5M160 42v23.5M181 42v23.5M201.7 42v23.5M117 65.5h86M118.3 50.8h83.4M124 51v5M131 51v5M145 51v5M152 51v5M166 51v5M173 51v5M187 51v5M194 51v5', 2.4)}
      {line('M118.3 56.2h83.4', 3)}
      {ink('M121.6 50.5v-6h3.6v6ZM129.8 50.5v-6h3.6v6ZM142.6 50.5v-6h3.6v6ZM150.8 50.5v-6h3.6v6ZM163.6 50.5v-6h3.6v6ZM171.8 50.5v-6h3.6v6ZM184.6 50.5v-6h3.6v6ZM192.8 50.5v-6h3.6v6Z')}
      {ink('M121.4 65.5v-6.2h4v6.2ZM129.6 65.5v-6.2h4v6.2ZM144.5 65.5v-6q4-3 8 0v6ZM163.4 65.5v-6.2h4v6.2ZM171.6 65.5v-6.2h4v6.2ZM186.5 65.5v-6q4-3 8 0v6Z')}

      {line('M18 85Q35 59 52 85M52 85Q69 59 86 85M86 85Q103 59 120 85M120 85Q137 59 154 85M154 85Q169.7 59 185.3 85M9 77.5Q14 80.5 18 85', 3)}
      {line('M18 85L23.7 77.8L29.3 85L35 72L40.7 85L46.3 77.8L52 85M52 85L57.7 77.8L63.3 85L69 72L74.7 85L80.3 77.8L86 85M86 85L91.7 77.8L97.3 85L103 72L108.7 85L114.3 77.8L120 85M120 85L125.7 77.8L131.3 85L137 72L142.7 85L148.3 77.8L154 85M154 85L159.2 77.8L164.4 85L169.7 72L174.9 85L180.1 77.8L185.3 85M169.65 72v13M185.3 79.5H204M185.3 85l4.7-5.5 4.65 5.5 4.7-5.5 4.65 5.5', 2.2)}
      {ink('M9 85h224v4H9Z')}
      {[18, 52, 86, 120, 154, 185.3].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d={pier} />
      ))}
      {ink('M164.65 88h10v10h-10ZM162.65 96h14v5.5h-14Z')}
      {line('M205.3 88v13.5H232M205.3 95h27M214 89v6M224 89v6M219 95v6.5', 2.6)}
      {line('M218.5 86Q221 68 217 53', 3)}
      {repeat(7, (i) => at(217, 52, 1, ink(leaf), [-205, -165, -125, -90, -55, -15, 25][i]))}

      {line('M28 95h14M62 95.5h14M96 95h14M130 95.5h14', 2.6)}
      {ink('M22 110Q52 122 82 112L97 102 93 115Q60 133 24 117Z')}
      {line('M38 117v3.3M50 118.6v3.4M62 118.4v3.2M74 116.6v3.3', 2, true)}
      {ink('M180 109.5Q154 119 128 111L113 105 118 114.5Q148 123.5 178 115.5Z')}
      {line('M101 114.5h9M188 108h36M190 115h24M100 123.6h40m7 0h30m8 0h36', 2.6)}

      {line('M16 165.5h42M182 165.5h42', 3.4)}
      {line('M16 173h42M182 173h42', 2.4)}
      {stampLabel('সেনেগাল', 120, 178, 24)}
    </>
  );
}

function PixelSenegal() {
  return (
    <>
      <path fillRule="evenodd" d="M28 12v-2h2v-2h2v-2h2v-2h8v2h2v2h2v2h2v2h4v-2h2v-2h2v-2h2v-2h8v2h2v2h2v2h2v2h2v8h-20v10h-6v-10h-18v10h-6v-10h-22v-8h2v-2h2v-2h2v-2h2v-2h8v2h2v2h2v2h2v2ZM28 14v2h10v-8h-4v2h-2v2h-2v2ZM48 14h-2v-2h-2v-2h-2v-2h-2v8h8ZM14 8h-4v2h-2v2h-2v2h-2v2h10ZM24 16v-2h-2v-2h-2v-2h-2v-2h-2v8ZM70 12h-2v-2h-2v-2h-2v8h8v-2h-2ZM62 16v-8h-4v2h-2v2h-2v2h-2v2Z" />
      <path d="M2 38h14v2H2ZM8 44h12v2H8ZM60 38h14v2H60ZM56 44h12v2H56Z" />
      {initial('স', 38, 43, 16)}
    </>
  );
}

function PixelCostaRica() {
  return (
    <>
      <path fillRule="evenodd" d="M37 42v2h-6v2h-12v-2h-6v-2h-2v-2h-2v-2h-2v-4h-2v-4h-2v-12h2v-4h2v-4h2v-2h2v-2h2v-2h6v-2h12v2h6v2h2v2h2v2h2v4h2v4h2v12h-2v4h-2v4h-2v2h-2v2ZM31 28h2v2h2v2h2v2h4v-4h2v-4h-12ZM19 22v-2h-2v-2h-2v-2h-2v-2h-4v4h-2v4ZM23 6h-4v2h-4v4h2v2h2v2h2v2h2ZM27 18h2v-2h2v-2h2v-2h2v-4h-4v-2h-4ZM15 40h4v2h4v-12h-2v2h-2v2h-2v2h-2ZM27 30v12h4v-2h4v-4h-2v-2h-2v-2h-2v-2ZM7 26v4h2v4h4v-2h2v-2h2v-2h2v-2ZM31 20v2h12v-4h-2v-4h-4v2h-2v2h-2v2ZM23 22v4h4v-4Z" />
      {initial('ক', 25, 58.5, 22)}
    </>
  );
}

function PixelHonduras() {
  return (
    <>
      <path d="M12 2h12v2h2v2h2v52H8V6h2V4h2ZM34 44h14v2h2v12H32V46h2Z" />
      <path
        fill={paper}
        d="M12 14h12v2H12ZM12 28h12v2H12ZM12 42h12v2H12ZM14 19h8v6h-2v-4h-4v4h-2ZM14 33h2v6h-2ZM20 33h2v6h-2ZM36 50h10v2H36Z"
      />
      {initial('হ', 42, 22, 18)}
    </>
  );
}

function PixelBolivia() {
  return (
    <>
      <path d="M2 24v-4h4v-2h2v-2h2v-2h2v-2h2v-2h6v2h2v2h4v-2h2v-2h2V8h6v2h2v2h4v-2h2V8h2V6h2V4h2V2h6v2h2v2h2v2h2v2h2v4h2v4h2v6Z" />
      <path fill={paper} d="M14 14h6v2h2v2H12v-2h2ZM30 12h6v2h2v2H28v-2h2ZM50 6h6v2h2v2h2v2H46v-2h2V8h2Z" />
      <path d="M2 28h18v2h16v2h16v2h16v2H50v-2H34v-2H18v-2H2ZM29 31h2v6h-2ZM24 36h12v2h2v8h-2v2H24v-2h-2v-8h2Z" />
      <path fill={paper} d="M24 38h5v4h-5ZM31 38h5v4h-5Z" />
      <path d="M4 44h12v12H4Z" />
      <path fill={paper} d="M6 46h3v3H6ZM11 46h3v3h-3Z" />
      {initial('ব', 56, 47, 16)}
    </>
  );
}

function PixelEcuador() {
  return (
    <>
      <path d="M21 2h6v2h2v2h2v4h-2v2h-2v2h3v10h2v10h2v10h8v26H6V44h8V34h2V24h2V14h3v-2h-2v-2h-2V6h2V4h2Z" />
      <path fill={paper} d="M23 4h2v8h-2ZM23 18h2v24h-2Z" />
      {initial('ই', 24, 57, 18, true)}
    </>
  );
}

export const regular = { EC: [170, 234, Ecuador], BO: [236, 198, Bolivia], HN: [220, 204, Honduras], CR: [216, 216, CostaRica], SN: [240, 186, Senegal] } satisfies Record<string, Regular>;
export const small = {
  EC: (
    <>
      <path d="M4 59V46l9-14 7 7 8-9 10 14 2 15ZM124 59V44l-8-13-8 8-9-10-10 15-2 15Z" />
      <path d="M13 39l-3 12M28 38l4 13M116 38l3 12M99 37l-4 14" fill="none" stroke={paper} strokeWidth="2.5" />
      <circle cx="64" cy="15" r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
      <path
        d="M64 9v12M57.4 5.6l-2.3-3.3M70.6 5.6l2.3-3.3M52.9 12l-3.9-1M75.1 12l3.9-1M53.2 18.9l-3.8 1.4M74.8 18.9l3.8 1.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M61 21h6v3h3l4 28h9v7H45v-7h9l4-28h3ZM46 53v-8h4v8ZM78 53v-8h4v8Z" />
      <path d="M60.5 31h7M59.5 38h9M58.5 45h11M64 53.5V60" fill="none" stroke={paper} strokeWidth="2.5" />
    </>
  ),
  BO: (
    <>
      <path d="M4 29L18 18 30 9l8 1 10 7 10-10 8 1 10 7L90 2l9 1 10 11 15 15Z" />
      <path
        fill={paper}
        d="M29.5 13.5h7l5 5.5-4-1-3 3.5-3-4-4.5 2.5ZM57.5 11.5h7l6 5.5-4.5-.5-3 3.5-3-4-4.5 2.5ZM89.5 6.5h7l7 9-5-2-3.5 4.5-3.5-5.5-5.5 3.5Z"
      />
      <path d="M5 34L123 42M36 36v5" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="27" y="40" width="18" height="14" rx="4" />
      <path fill={paper} d="M30 43h5v5h-5ZM37 43h5v5h-5Z" />
      <path d="M4 44h8v16H4ZM15 41h9v19h-9ZM58 43h10v17H58ZM71 46h10v14H71ZM84 44.5h10V60H84ZM97 48h10v12H97ZM110 46.5h10V60h-10Z" />
      <path
        fill={paper}
        d="M17.5 44h4v3h-4ZM17.5 50h4v3h-4ZM60.5 46h5v3h-5ZM60.5 52h5v3h-5ZM73.5 49h5v3h-5ZM86.5 47.5h5v3h-5ZM86.5 53.5h5v3h-5ZM99.5 51h5v3h-5ZM112.5 49.5h5v3h-5Z"
      />
    </>
  ),
  HN: (
    <>
      <path d="M30 36v-9h6v-9h6V9h16v9h6v9h6v9Z" />
      <path d="M47 14.5h6M47 20h6M47 25.5h6M47 31h6" fill="none" stroke={paper} strokeWidth="2.2" />
      <path d="M4 60V31H3v-4h23v4h-1v9l15 13h20l15-13v-9h-1v-4h23v4h-1v29Z" />
      <path
        fill={paper}
        d="M7.5 34h3v6h-3ZM13 34h3v6h-3ZM18.5 34h3v6h-3ZM78.5 34h3v6h-3ZM84 34h3v6h-3ZM89.5 34h3v6h-3Z"
      />
      <path d="M27 46.5l9.5 8.2M73 46.5l-9.5 8.2" fill="none" stroke={paper} strokeWidth="2.2" />
      <path d="M102 60V15q0-6 5.5-6t5.5 6v45ZM116 60V51q0-3 3-3h3q3 0 3 3v9Z" />
      <path d="M104.8 21h5.4M104.8 30h5.4M104.8 39h5.4M104.8 48h5.4" fill="none" stroke={paper} strokeWidth="2.5" />
    </>
  ),
  CR: (
    <>
      <path d="M10 14h84V9q0-2 2-2h3q2 0 2 2v27H10Z" />
      <path d="M15 19.5h76M17 24v8M88 24v8" fill="none" stroke={paper} strokeWidth="2.2" />
      <path fill={paper} d="M23 23.5l3 4.5-3 4.5-3-4.5ZM83 23.5l3 4.5-3 4.5-3-4.5Z" />
      <circle cx="54" cy="38" r="23.5" fill={paper} />
      <path d="M4 58.5h120M100 34l23 9M117 41l-4 17M117 41l4 17M107 27q8-12 17-3" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="54" cy="38" r="18.4" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <path transform="translate(54 38)" d="M0-17.6L3.3-7.9L12.4-12.4L7.9-3.3L17.6-0L7.9 3.3L12.4 12.4L3.3 7.9L0 17.6L-3.3 7.9L-12.4 12.4L-7.9 3.3L-17.6 0L-7.9-3.3L-12.4-12.4L-3.3-7.9Z" />
      <circle cx="54" cy="38" r="5.6" fill={paper} />
      <circle cx="54" cy="38" r="2.6" />
    </>
  ),
  SN: (
    <>
      <path
        d="M6 29Q25-1 44 29Q63-1 82 29Q101-1 120 29M6 29l9.5-11.2L25 29l9.5-11.2L44 29l9.5-11.2L63 29l9.5-11.2L82 29l9.5-11.2L101 29l9.5-11.2L120 29"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M3 28h122v4.5H3ZM3 31h6v13H3ZM41 31h6v13h-6ZM79 31h6v13h-6ZM117 31h6v13h-6ZM30 48Q60 58 86 50L99 42 96 53Q62 63 32 55Z" />
      <path d="M6 51h14M104 54.5h18" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
} satisfies Record<string, Small>;
export const compact = { EC: [48, 72, PixelEcuador], BO: [70, 58, PixelBolivia], HN: [54, 60, PixelHonduras], CR: [50, 70, PixelCostaRica], SN: [76, 54, PixelSenegal] } satisfies Record<string, Compact>;
