'use client';

import { SmallSouvenir } from '@/components/admin/small-souvenir';
import { SouvenirPrint, type Souvenir } from '@/components/admin/souvenir-prints';
import { PixelPrint, type pixels } from '@/components/admin/stamp-scenes';
import type { Stamp } from '@/lib/guestbook/types';

// The artwork of all hundred countries in three sizes. It is a large module,
// so the guestbook loads it on its own, the first time a souvenir stamp shows.
export default function SouvenirStamp({ stamp }: { stamp: Pick<Stamp, 'country' | 'size' | 'at'> }) {
  const code = stamp.country as Souvenir;
  if (stamp.size === 'compact') return <PixelPrint code={code as keyof typeof pixels} />;
  if (stamp.size === 'small') return <SmallSouvenir code={code} pressed={new Date(stamp.at)} />;
  return <SouvenirPrint code={code} />;
}
