import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { BanglaProofs } from '@/components/admin/bangla-proofs';

export const metadata = { title: 'Bilingual type', robots: { index: false, follow: false } };

export default function BanglaPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <BanglaProofs />;
}
