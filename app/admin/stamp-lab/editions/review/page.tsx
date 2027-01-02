import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { SouvenirReview } from '@/components/admin/souvenir-review';

export const metadata = { title: 'Souvenir stamp review', robots: { index: false, follow: false } };

export default function SouvenirReviewPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <SouvenirReview />;
}
