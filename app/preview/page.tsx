import { WorkReel } from '@/components/home/work-reel'

// Full-screen work-preview reel: a rainbow-ordered filmstrip you can fling,
// scroll, and drag, filtered by kind of work from the strip across the top. Its
// own page (no page scroll) so vertical wheel only ever moves the carousel
// horizontally.
export default function PreviewPage() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-black text-white">
      <WorkReel />
    </main>
  )
}
