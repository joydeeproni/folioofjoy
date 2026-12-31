import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { BatchSheet } from '@/components/admin/souvenirs/batch-sheet';
import * as batch from '@/components/admin/souvenirs/batch-7';

export const metadata = { title: 'Souvenir batch 7', robots: { index: false, follow: false } };

export default function BatchPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <BatchSheet batch={batch} />;
}
