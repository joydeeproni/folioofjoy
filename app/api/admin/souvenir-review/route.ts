// Dev-only store for the souvenir stamp review at /admin/stamp-lab/editions/review.
// One country per request, read-modify-write. Requests queue up, and each
// write replaces the file in one step, so two saves landing together can
// neither interleave nor leave a half-written file behind.
import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { hundred } from '@/components/admin/souvenirs/countries';

export const runtime = 'nodejs';

const DEV = process.env.NODE_ENV === 'development';
const FILE = path.join(process.cwd(), 'content', 'souvenir-review.json');
const STATUSES = ['approved', 'redo'];

type Review = Record<string, { status?: string; note?: string }>;
const read = async () => JSON.parse(await fs.readFile(FILE, 'utf8').catch(() => '{}')) as Review;
let queue: Promise<unknown> = Promise.resolve();

export async function GET() {
  if (!DEV) return NextResponse.json({ error: 'dev only' }, { status: 403 });
  return NextResponse.json(await read());
}

export async function PUT(req: Request) {
  if (!DEV) return NextResponse.json({ error: 'dev only' }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { code?: unknown; status?: unknown; note?: unknown } | null;
  const code = body?.code;
  if (typeof code !== 'string' || !(hundred as readonly string[]).includes(code)) {
    return NextResponse.json({ error: 'unknown country' }, { status: 400 });
  }
  const status = typeof body?.status === 'string' && STATUSES.includes(body.status) ? body.status : undefined;
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 600) : '';

  const save = queue.then(async () => {
    const review = await read();
    if (status || note) review[code] = { ...(status && { status }), ...(note && { note }) };
    else delete review[code];
    // Keep the file in catalogue order so its diffs stay readable.
    const sorted = Object.fromEntries(hundred.filter((c) => review[c]).map((c) => [c, review[c]]));
    await fs.writeFile(FILE + '.tmp', JSON.stringify(sorted, null, 2) + '\n', 'utf8');
    await fs.rename(FILE + '.tmp', FILE);
  });
  queue = save.catch(() => {});
  await save;
  return NextResponse.json({ ok: true });
}
