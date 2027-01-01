import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { Sketches } from '@/components/admin/quote-lab/sketches';

// A board of candidate widgets for the homepage quote, judged on their own
// before any of them goes near a word. Dev only.
export const metadata = { title: 'Widget sketches', robots: { index: false, follow: false } };

export default function SketchesPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <Sketches />;
}
