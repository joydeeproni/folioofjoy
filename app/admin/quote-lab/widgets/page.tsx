import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { WidgetBoard } from '@/components/admin/quote-lab/widget-board';

// Twelve small working widgets to pick from for the quote's chips. Dev only.
export const metadata = { title: 'Quote widgets', robots: { index: false, follow: false } };

export default function WidgetsPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <WidgetBoard />;
}
