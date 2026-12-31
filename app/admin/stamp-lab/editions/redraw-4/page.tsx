import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { BatchSheet } from '@/components/admin/souvenirs/batch-sheet';
import * as batch from '@/components/admin/souvenirs/redraw-4';

export const metadata = { title: 'Souvenir redraw 4', robots: { index: false, follow: false } };

export default function RedrawPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <BatchSheet batch={batch} />;
}
