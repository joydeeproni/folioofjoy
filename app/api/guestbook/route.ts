import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { countryOf, visitorHash } from '@/lib/visitor';
import { greetingFor } from '@/lib/guestbook/greetings';
import { safeStampPosition } from '@/lib/guestbook/layout';
import { hasSouvenir, placeSouvenir } from '@/lib/guestbook/souvenir';
import { pageCounts, pageIds, readPage, writeStamp } from '@/lib/guestbook/store';
import {
  MAX_PAGES,
  PAGE_CAPACITY,
  ROOMY_PAGE,
  stampColor,
  stampRotation,
  type Stamp,
} from '@/lib/guestbook/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function firstOpenPage(counts: Map<number, number>): number | null {
  for (let page = 1; page <= MAX_PAGES; page++) {
    if ((counts.get(page) ?? 0) < PAGE_CAPACITY) return page;
  }
  return null;
}

// A stamp's id ends in the hash of the visitor who pressed it.
const signedBy = (id: string, visitor: string) => id.endsWith(`-${visitor}`);

// Where a visitor is turned to on arrival: the first page they have not signed
// that still has paper to spare, or failing that the first they can stamp at all.
function landingPage(ids: Map<number, string[]>, visitor: string): number | null {
  const firstUnder = (limit: number) => {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const on = ids.get(page) ?? [];
      if (on.length < limit && !on.some((id) => signedBy(id, visitor))) return page;
    }
    return null;
  };
  return firstUnder(ROOMY_PAGE) ?? firstUnder(PAGE_CAPACITY);
}

const visualSeed = (visitor: string, page: number) => `${visitor}:p${page}`;

// A country with a souvenir stamp gets it, pressed nearly straight because its
// lettering is meant to be read. Everyone else gets the Bengali pixel stamp.
function lookFor(country: string, seed: string) {
  const souvenir = hasSouvenir(country);
  return {
    style: souvenir ? ('souvenir' as const) : ('bengali' as const),
    rot: stampRotation(seed, souvenir ? 8 : 16),
    color: stampColor(seed),
  };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const page = Math.max(1, Math.min(MAX_PAGES, Number(url.searchParams.get('page')) || 1));

  try {
    const [stamps, ids] = await Promise.all([readPage(page), pageIds()]);
    const counts = new Map([...ids].map(([n, on]) => [n, on.length]));
    const pagesInUse = Math.max(1, ...[...counts.keys()]);
    const totalStamps = [...counts.values()].reduce((total, count) => total + count, 0);
    const visitor = visitorHash(req);
    const country = countryOf(req);
    const seed = visualSeed(visitor, page);
    return NextResponse.json(
      {
        page,
        stamps,
        pagesInUse,
        full: stamps.length >= PAGE_CAPACITY,
        capacity: PAGE_CAPACITY,
        totalStamps,
        firstOpenPage: firstOpenPage(counts),
        landingPage: landingPage(ids, visitor),
        // Whether THIS visitor already signed this page. The server owns this — it
        // holds the stamps and the visitor hash. The client used to track it in
        // localStorage, which went stale the moment stamps were removed from the
        // store and then locked the visitor out of a page they hadn't signed.
        mine: stamps.some((s) => signedBy(s.id, visitor)),
        // What this visitor's stamp will say, so the UI can show a true preview
        // before they commit to pressing it.
        preview: {
          country,
          ...greetingFor(country),
          ...lookFor(country, seed),
        },
      },
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch (err) {
    console.error('[guestbook] GET failed', err);
    return NextResponse.json({ error: 'could not read the guestbook' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  const { page: rawPage, x, y } = (body ?? {}) as Record<string, unknown>;
  const page = Math.max(1, Math.min(MAX_PAGES, Number(rawPage) || 1));

  try {
    const existing = await readPage(page);

    if (existing.length >= PAGE_CAPACITY) {
      const counts = await pageCounts();
      return NextResponse.json(
        { error: 'page full', full: true, nextPage: firstOpenPage(counts) },
        { status: 409 },
      );
    }

    // One stamp per visitor per page. Overlapping is the whole point, but a
    // single visitor shouldn't be able to bury the page on their own.
    const visitor = visitorHash(req);
    if (existing.some((s) => signedBy(s.id, visitor))) {
      return NextResponse.json(
        { error: 'already stamped this page', alreadyStamped: true },
        { status: 409 },
      );
    }

    const country = countryOf(req);
    const g = greetingFor(country);
    // Visitor hash is the id's suffix so the per-page check above needs no
    // second index and no stored IP.
    const id = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}-${visitor}`;
    const look = lookFor(country, visualSeed(visitor, page));
    const px = typeof x === 'number' ? x : 0.5;
    const py = typeof y === 'number' ? y : 0.5;
    const position =
      look.style === 'souvenir'
        ? placeSouvenir(country, px, py, look.rot, existing)
        : safeStampPosition(px, py, look.rot);

    const stamp: Stamp = {
      id,
      page,
      ...position,
      ...look,
      country,
      hello: g.hello,
      place: g.place,
      line: g.line,
      font: g.font,
      at: new Date().toISOString(),
    };

    await writeStamp(stamp);

    const full = existing.length + 1 >= PAGE_CAPACITY;
    const nextPage = full ? firstOpenPage(await pageCounts()) : null;
    return NextResponse.json({ stamp, full, nextPage }, { status: 201 });
  } catch (err) {
    console.error('[guestbook] POST failed', err);
    return NextResponse.json({ error: 'could not save your stamp' }, { status: 500 });
  }
}
