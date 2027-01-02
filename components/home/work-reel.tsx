'use client';

import { useMemo, useState } from 'react';
import { useWork } from '@/components/content-provider';
import { WorkMarquee } from '@/components/home/work-marquee';
import { BackLink } from '@/components/back-link';
import { PageStrip, StripPicker, StripTab } from '@/components/page-strip';
import type { WorkKind } from '@/lib/content/types';
import { WORK_KINDS } from '@/lib/work/kinds';

type FilterKey = 'all' | WorkKind;

// Order in the strip: "Work dump", the default, sits in the middle with
// the kinds split either side of it, in their usual order.
const KINDS = WORK_KINDS.map(({ key, label }) => ({ key, label }));
const SPLIT = Math.ceil(KINDS.length / 2);
const FILTERS: { key: FilterKey; label: string }[] = [
  ...KINDS.slice(0, SPLIT),
  { key: 'all', label: 'Work dump' },
  ...KINDS.slice(SPLIT),
];
const STRIP_ITEMS = FILTERS.map(({ key, label }) => ({ value: key, label }));

// The Preview reel plus its filter row. "Work dump" is everything, messy and
// polished; the rest narrow the reel to one kind of work (tagged in
// content/work-kinds.json, from the /admin/work gallery). The marquee is keyed
// by filter, so switching remounts it: the reel restarts from the first item
// instead of carrying a stale offset into a shorter set.
export function WorkReel() {
  const work = useWork();
  const [filter, setFilter] = useState<FilterKey>('all');

  const items = useMemo(
    () => (filter === 'all' ? work : work.filter((w) => w.kinds.includes(filter as WorkKind))),
    [work, filter],
  );

  return (
    <>
      <div key={filter} className="absolute inset-0 z-10 animate-reel-in">
        <WorkMarquee items={items} />
      </div>

      <BackLink strip />
      <PageStrip right={<StripTab href="/writings?tab=cases">cases</StripTab>}>
        <StripPicker items={STRIP_ITEMS} value={filter} onValueChange={setFilter} aria-label="Filter work" />
      </PageStrip>
    </>
  );
}
