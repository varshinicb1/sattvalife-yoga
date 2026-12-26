import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { Relit } from '@/components/Rooms'
import Photo from '@/components/Photo'
import { RATING, STORY } from '@/data/content'
import { PHOTOS } from '@/data/photos'
import { useCmsContent } from '@/hooks/useCmsContent'
import { useMotionOk } from '@/hooks/useMotionOk'
import { GoogleG, Stars } from '@/components/motion-primitives'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The first screen says what Sattvalife is, not what it sells: the client asked
 * for a brand home page rather than a booking page (26 December 2026). Booking
 * stays one tap away in the menu bar, which never scrolls out of sight.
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
    <section ref={room} className="room min-h-[min(100svh,46rem)] sm:min-h-[min(100svh,60rem)]">
      <Photo slot="heroPortrait" priority tall className="room-picture" imgClassName="object-[60%_100%] sm:object-[70%_60%]" />
      {motionOk && (
        <m.div aria-hidden="true" className="room-picture" style={{ opacity: late }}>
          <Relit slot="heroPortrait" tall className="object-[60%_100%] sm:object-[70%_60%]" />
        </m.div>
      )}
      <div
        aria-hidden="true"
        className={`room-veil ${
          scene
            ? 'sm:bg-[linear-gradient(100deg,rgb(28_31_16/0.86),rgb(28_31_16/0.72)_38%,transparent_70%),linear-gradient(180deg,rgb(38_42_24/0.5),transparent_150px)]'
            : 'bg-[linear-gradient(180deg,rgb(28_31_16/0.86),rgb(28_31_16/0.7))] sm:bg-[linear-gradient(100deg,rgb(28_31_16/0.86),rgb(28_31_16/0.45)_70%)]'
        }`}
      />

      <div className="container-page flex flex-1 flex-col pb-24 pt-[calc(92px+env(safe-area-inset-top))] sm:justify-center sm:pb-[20svh]">
        <m.div {...enter} className="relative isolate max-w-[46rem]">
          {/* On phones the shade follows the words, however tall they run, so no line lands on the sunlit floor. */}
          {scene && (
            <div
              aria-hidden="true"
              className="absolute -inset-x-8 -bottom-24 -top-44 -z-10 bg-[linear-gradient(180deg,rgb(28_31_16/0.86),rgb(28_31_16/0.78)_calc(100%_-_104px),transparent)] sm:hidden"
            />
          )}
          <p className="text-base font-semibold text-gold-pale sm:text-xl">{brand.tagline}</p>
          <h1 className="mt-1.5 text-[2.35rem] leading-[1.1] xs:text-[2.6rem] sm:mt-3 sm:text-6xl lg:text-[4.5rem]">{STORY.hero.title}</h1>
          <p className="mt-3 max-w-[46ch] text-[1.0625rem] font-medium leading-relaxed text-cream-50 sm:mt-5 sm:text-xl sm:leading-relaxed">{STORY.hero.text}</p>

          <div className="mt-4 flex flex-col items-start gap-4 sm:mt-7 sm:flex-row sm:items-center sm:gap-7">
            <a href="#sattva" className="btn-ghost-light btn-lg">
              {STORY.hero.cta}
              <ArrowDown className="h-4 w-4" />
            </a>
            <a href={RATING.googleUrl} target="_blank" rel="noreferrer" className="group flex w-fit items-center gap-2.5 text-sm font-semibold text-cream-50">
              <GoogleG className="h-5 w-5" />
              <Stars className="h-3.5 w-3.5" label={`Rated ${RATING.value} out of 5 on Google`} />
              <span className="group-hover:text-gold-pale">
                {RATING.value.toFixed(1)} from {RATING.total} reviews
              </span>
            </a>
          </div>
        </m.div>
      </div>
    </section>
  )
}
