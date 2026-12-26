import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { Relit } from '@/components/Rooms'
import Photo from '@/components/Photo'
import { STORY } from '@/data/content'
import { PHOTOS } from '@/data/photos'
import { useCmsContent } from '@/hooks/useCmsContent'
import { useMotionOk } from '@/hooks/useMotionOk'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The first screen says what Sattvalife is, not what it sells: the client asked
 * for a brand home page rather than a booking page (26 December 2026). Booking
 * stays one tap away in the menu bar, which never scrolls out of sight.
 * The room does the work: a headline, one short line and one button, no more
 * words and no panel (the owner found it "loaded with text", 27 December 2026).
 * The picture is the heroPortrait slot in photos.ts; as the page scrolls, its
 * sunlight moves across the floor.
 */
export default function Hero() {
  const { brand } = useCmsContent()
  const reduce = useReducedMotion()
  const motionOk = useMotionOk()
  const room = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: room, offset: ['start start', 'end start'] })
  const late = useTransform(scrollYProgress, [0.04, 0.6], [0, 1])
  const { scene } = PHOTOS.heroPortrait

  /* The headline is what the page is measured on, so it slides but is never hidden. */
  const enter = reduce ? {} : { initial: { y: 14 }, animate: { y: 0 }, transition: { duration: 0.8, ease: EASE } }

  return (
    <section ref={room} className="room min-h-[min(100svh,46rem)] sm:min-h-[min(100svh,50rem)]">
      <Photo slot="heroPortrait" priority tall className="room-picture" imgClassName="object-[62%_100%] sm:object-[70%_70%]" />
      {motionOk && (
        <m.div aria-hidden="true" className="room-picture" style={{ opacity: late }}>
          <Relit slot="heroPortrait" tall className="object-[62%_100%] sm:object-[70%_70%]" />
        </m.div>
      )}
      {/* Shade on the wall only, where the words are; the rest of the room stays bright. A photograph gets more of it. */}
      <div
        aria-hidden="true"
        className={`room-veil ${
          scene
            ? 'bg-[linear-gradient(180deg,rgb(28_31_16/0.78),rgb(28_31_16/0.55)_32%,transparent_56%)] sm:bg-[linear-gradient(100deg,rgb(28_31_16/0.72),rgb(28_31_16/0.4)_38%,transparent_62%)]'
            : 'bg-[linear-gradient(180deg,rgb(28_31_16/0.86),rgb(28_31_16/0.7)_45%,rgb(28_31_16/0.2)_75%)] sm:bg-[linear-gradient(100deg,rgb(28_31_16/0.86),rgb(28_31_16/0.6)_45%,transparent_80%)]'
        }`}
      />

      <div className="container-page flex flex-1 flex-col pb-7 pt-[calc(84px+env(safe-area-inset-top))] sm:pb-10 sm:pt-32 lg:pt-36">
        <m.div {...enter}>
          <h1 className="max-w-[13ch] text-[min(11.2vw,3.5rem)] leading-[1.05] sm:text-7xl sm:leading-[1.02] lg:text-[4.75rem]">{STORY.hero.title}</h1>
          <p className="mt-3 text-lg font-semibold text-gold-pale sm:mt-5 sm:text-2xl">{brand.tagline}</p>
        </m.div>
        <a href="#sattva" className="glass-dark btn mt-auto w-fit text-cream-50 max-sm:self-center">
          {STORY.hero.cta}
          <ArrowDown className="h-4 w-4" />
        </a>
      </div>
    </section>
  )
}
