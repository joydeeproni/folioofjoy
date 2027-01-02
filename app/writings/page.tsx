import { getWritingsList } from '@/lib/content';
import { WritingsIndex } from '@/components/writings/writings-index';

// The black of the sheet under the strip.
const BG = '#000';
const FG = '#EDEAE0';

export default function Writings() {
  const WRITINGS = getWritingsList();
  return (
    <main className="relative min-h-screen w-full px-8 md:px-16 py-10" style={{ backgroundColor: BG, color: FG }}>
      <WritingsIndex writings={WRITINGS} />
    </main>
  );
}
