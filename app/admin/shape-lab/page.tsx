import { AdminPlaceholder } from '@/components/admin/admin-placeholder';
import { ShapeLab } from '@/components/admin/shape-lab/shape-lab';

// An illustration system made of plain shapes, and a swing game drawn with it.
// Dev only.
export const metadata = { title: 'Shape lab', robots: { index: false, follow: false } };

export default function ShapeLabPage() {
  if (process.env.NODE_ENV !== 'development') return <AdminPlaceholder />;
  return <ShapeLab />;
}
