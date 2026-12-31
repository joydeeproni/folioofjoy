import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Stamp } from '@/lib/guestbook/types';

// The store is the only part that touches Vercel Blob; everything else runs.
const pages = new Map<number, Stamp[]>();
vi.mock('@/lib/guestbook/store', () => ({
  readPage: async (page: number) => pages.get(page) ?? [],
  pageCounts: async () => new Map([...pages].map(([page, stamps]) => [page, stamps.length])),
  writeStamp: async (stamp: Stamp) => {
    pages.set(stamp.page, [...(pages.get(stamp.page) ?? []), stamp]);
  },
}));

import { dieOf } from '@/lib/guestbook/souvenir';
import { GET, POST } from './route';

const visit = (country: string, ip: string, body?: unknown) =>
  new Request('http://localhost/api/guestbook?page=1', {
    method: body ? 'POST' : 'GET',
    headers: { 'x-vercel-ip-country': country, 'x-forwarded-for': ip, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

beforeEach(() => pages.clear());

describe('guestbook route', () => {
  it('previews and presses a souvenir stamp for a country that has one', async () => {
    const preview = (await (await GET(visit('DK', '203.0.113.1'))).json()).preview;
    expect(preview.style).toBe('souvenir');

    const res = await POST(visit('DK', '203.0.113.1', { page: 1, x: 0.5, y: 0.5 }));
    expect(res.status).toBe(201);
    const { stamp } = await res.json();
    expect(stamp).toMatchObject({ style: 'souvenir', size: 'regular', country: 'DK', x: 0.5, y: 0.5 });
    expect(stamp.rot).toBe(preview.rot);
    expect(dieOf(stamp)).not.toBeNull();
    expect(pages.get(1)).toHaveLength(1);
  });

  it('keeps the pixel stamp for a country without a souvenir', async () => {
    const res = await POST(visit('ZZ', '203.0.113.2', { page: 1, x: 0.5, y: 0.5 }));
    const { stamp } = await res.json();
    expect(stamp.style).toBe('bengali');
    expect(stamp.size).toBeUndefined();
  });

  it('lets a visitor stamp a page once', async () => {
    await POST(visit('JP', '203.0.113.3', { page: 1, x: 0.3, y: 0.4 }));
    const again = await POST(visit('JP', '203.0.113.3', { page: 1, x: 0.7, y: 0.6 }));
    expect(again.status).toBe(409);
    expect(pages.get(1)).toHaveLength(1);
  });

  it('gives the next visitor a smaller die where the paper is taken', async () => {
    await POST(visit('GB', '203.0.113.4', { page: 1, x: 0.5, y: 0.5 }));
    const { stamp } = await (await POST(visit('BR', '203.0.113.5', { page: 1, x: 0.5, y: 0.5 }))).json();
    expect(stamp.style).toBe('souvenir');
    expect(stamp.size).not.toBe('regular');
  });

  it('fills a page with twenty-four visitors and then turns them away', async () => {
    const codes = ['CN', 'US', 'BR', 'NG', 'MX', 'PH', 'VN', 'GB', 'TH', 'IT', 'PL', 'ZA'];
    for (let i = 0; i < 24; i++) {
      const res = await POST(
        visit(codes[i % 12], `198.51.100.${i}`, { page: 1, x: 0.1 + 0.16 * (i % 6), y: 0.15 + 0.23 * Math.floor(i / 6) }),
      );
      expect(res.status).toBe(201);
    }
    const full = await POST(visit('DK', '203.0.113.9', { page: 1, x: 0.5, y: 0.5 }));
    expect(full.status).toBe(409);
    expect((await full.json()).full).toBe(true);
  });
});
