import { useState } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { Footage, FootageToggle } from '@/components/Footage'
import Photo from '@/components/Photo'
import { RATING, STORY } from '@/data/content'
import { useCmsContent } from '@/hooks/useCmsContent'
import { GoogleG, Stars } from '@/components/motion-primitives'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The first screen says what Sattvalife is, not what it sells: the client asked
 * for a brand home page rather than a booking page (26 December 2026). Booking
 * stays one tap away in the menu bar, which never scrolls out of sight.
 * The photograph is the heroPortrait slot in photos.ts.
 */
export default function Hero() {
  const { brand } = useCmsContent()
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)

  /* The headline and photo are what the page is measured on, so they slide but are never hidden. */
  const enter = reduce ? {} : { initial: { y: 14 }, animate: { y: 0 }, transition: { duration: 0.8, ease: EASE } }

  return (
    <section className="pt-[calc(84px+env(safe-area-inset-top))]">
      <div className="container-page pt-1 sm:pt-3">
        <div className="grid overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-100/80 via-cream-100/70 to-cream-200/60 sm:rounded-[2.5rem] lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-10 lg:p-10 xl:p-12">
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[2/1] lg:order-2 lg:aspect-[4/5] lg:max-h-[34rem] lg:rounded-[999px_999px_1.5rem_1.5rem] lg:shadow-lift">
            <Photo slot="heroPortrait" priority className="!aspect-auto h-full w-full" />
            <Footage slot="heroPortrait" paused={paused} />
            <FootageToggle slot="heroPortrait" paused={paused} onToggle={() => setPaused((p) => !p)} className="bottom-3 right-3 lg:bottom-4 lg:right-4" />
          </div>

          <m.div {...enter} className="px-5 pb-6 pt-4 sm:px-10 sm:pb-9 sm:pt-7 lg:p-0">
            <p className="font-serif text-base italic text-forest-600 sm:text-xl">{brand.tagline}</p>
            <h1 className="mt-1.5 pb-1 text-[2rem] leading-[1.08] tracking-[-0.02em] xs:text-[2.2rem] sm:mt-3 sm:text-6xl lg:text-[4.25rem] lg:leading-[1.04]">{STORY.hero.title}</h1>
            <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-ink-700 sm:mt-4 sm:text-xl sm:leading-relaxed">{STORY.hero.text}</p>

            <a href="#sattva" className="btn-outline btn-lg mt-5 sm:mt-6">
              {STORY.hero.cta}
              <ArrowDown className="h-4 w-4" />
            </a>

            <a
              href={RATING.googleUrl}
              target="_blank"
              rel="noreferrer"
              className="group mt-5 flex w-fit items-center gap-2.5 text-sm font-medium text-ink-700"
            >
              <GoogleG className="h-5 w-5" />
              <Stars className="h-3.5 w-3.5" label={`Rated ${RATING.value} out of 5 on Google`} />
              <span className="group-hover:text-amber-700">
                {RATING.value.toFixed(1)} from {RATING.total} reviews
              </span>
            </a>
          </m.div>
        </div>
      </div>
    </section>
  )
}
