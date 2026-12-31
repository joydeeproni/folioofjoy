import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { StampEditions } from '@/components/admin/stamp-editions';

export const metadata = { title: 'Stamp editions', robots: { index: false, follow: false } };

export default function StampEditionsPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <StampEditions />;
}
