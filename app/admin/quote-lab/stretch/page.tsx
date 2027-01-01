import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { StretchQuote } from '@/components/admin/quote-lab/stretch';

// The homepage quote with no widgets: the cursor sets its width and leading.
// Dev only.
export const metadata = { title: 'Stretch quote', robots: { index: false, follow: false } };

export default function StretchPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <StretchQuote />;
}
