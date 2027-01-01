import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { QuoteLab } from '@/components/admin/quote-lab/quote-lab';

// Throwaway spike: working widgets into the homepage quote
// in place of the swing. Dev only, like the other labs.
export const metadata = { title: 'Quote lab', robots: { index: false, follow: false } };

export default function QuoteLabPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <QuoteLab />;
}
