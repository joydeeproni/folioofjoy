'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CircleButton } from '@/components/circle-button';
import { useSiteHref } from '@/components/site-link';

// Full text spun around the disc on hover, per destination.
const ARC_BY_DEST: Record<string, string> = {
  '/': 'BACK TO HOME',
  '/writings': 'BACK TO WRITINGS',
  '/preview': 'BACK TO WORK',
};

// Shared "Back" nav — the circular BACK disc, fixed top-left. Pressing Escape
// also navigates back, so every page with a BackLink can be closed from the
// keyboard. `onBack` goes back to something on the same page instead. On a page with a PageStrip, `strip` hangs it, a little smaller,
// under the strip, as far from the top of the sheet as from its side.
export function BackLink({ href = '/', strip = false, onBack, arcText }: { href?: string; strip?: boolean; onBack?: () => void; arcText?: string }) {
  const router = useRouter();
  const siteHref = useSiteHref();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      // A modal (e.g. the Lightbox) handles its own Escape-to-close; if one is
      // open, let it close without also navigating away from the page.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (onBack) onBack();
      else router.push(siteHref(href));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [href, router, siteHref, onBack]);

  // Sized and placed like the Next.js dev-tools indicator: a small disc tucked
  // into the corner, growing out of it while hovered/pressed.
  return (
    <div className={`fixed ${strip ? 'top-[calc(var(--strip)+1.25rem)] z-[402]' : 'top-[calc(1.25rem+var(--sat))] z-50'} left-[calc(1.25rem+var(--sal))]`}>
      <CircleButton label="BACK" arcText={arcText ?? ARC_BY_DEST[href] ?? 'GO BACK'} href={onBack ? undefined : href} onClick={onBack} size={strip ? 48 : undefined} />
    </div>
  );
}
