import { useState } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Footage, FootageToggle } from '@/components/Footage'
import Photo from '@/components/Photo'
import { CLASSES, RATING, TIMETABLE } from '@/data/content'
import { useCmsContent } from '@/hooks/useCmsContent'
import { openBooking } from '@/lib/bookingStore'
import { formatRange } from '@/lib/schedule'
import { GoogleG, Stars } from '@/components/motion-primitives'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * The first screen answers what a new visitor asks: which class, when, where,
 * how much, and how to book. Photo first on phones, beside the facts from lg.
 * Every fact comes from CLASSES and TIMETABLE, so it can never disagree with
 * the Classes page. The photograph is the heroPortrait slot in photos.ts.
 */
export default function Hero() {
  const { brand } = useCmsContent()
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [cls] = CLASSES
  const venue = TIMETABLE.venues.find((v) => v.id === cls.venueId)!

  /* The headline and photo are what the page is measured on, so they slide but are never hidden. */
  const enter = reduce ? {} : { initial: { y: 14 }, animate: { y: 0 }, transition: { duration: 0.8, ease: EASE } }

  return (
    <section className="pt-[calc(84px+env(safe-area-inset-top))]">
      <div className="container-page pb-6 pt-1 sm:pb-10 sm:pt-5">
        <div className="grid overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-100/80 via-cream-100/70 to-cream-200/60 sm:rounded-[2.5rem] lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-10 lg:p-14 xl:p-16">
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[2/1] lg:order-2 lg:aspect-[4/5] lg:max-h-[34rem] lg:rounded-[999px_999px_1.5rem_1.5rem] lg:shadow-lift">
            <Photo slot="heroPortrait" priority className="!aspect-auto h-full w-full" />
            <Footage slot="heroPortrait" paused={paused} />
            <FootageToggle paused={paused} onToggle={() => setPaused((p) => !p)} className="bottom-3 right-3 lg:bottom-4 lg:right-4" />
          </div>

          <m.div {...enter} className="px-5 pb-7 pt-5 sm:px-10 sm:pb-12 sm:pt-9 lg:p-0">
            <p className="font-serif text-base italic text-forest-600 sm:text-xl">{brand.tagline}</p>
            <h1 className="mt-1.5 pb-1 text-[2rem] leading-[1.08] tracking-[-0.02em] xs:text-[2.2rem] sm:mt-3 sm:text-6xl lg:text-[4.25rem] lg:leading-[1.04]">{cls.name}</h1>

            <p className="mt-3 text-lg font-semibold leading-snug text-ink-900 sm:mt-6 sm:text-2xl">
              {venue.day}s, {formatRange(venue)}
            </p>
            <p className="mt-1 text-base leading-snug text-ink-700 sm:text-lg">
              {venue.hall}, {venue.area}, {venue.postcode}
            </p>
            <p className="mt-1 text-base leading-snug text-ink-700 sm:text-lg">
              <span className="font-semibold text-ink-900">£{cls.price} per class.</span> Mats and props provided.
            </p>

            <button type="button" onClick={() => openBooking({ courseId: 'dropIn', venueId: venue.id })} className="btn-primary btn-lg mt-5 w-full sm:mt-8 sm:w-auto">
              Book a class
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href={RATING.googleUrl}
              target="_blank"
              rel="noreferrer"
              className="group mt-5 flex w-fit items-center gap-2.5 text-sm font-medium text-ink-700 sm:mt-7"
            >
              <GoogleG className="h-5 w-5" />
              <Stars className="h-3.5 w-3.5" label={`Rated ${RATING.value} out of 5 on Google`} />
              <span className="group-hover:text-amber-700">
                {RATING.value.toFixed(1)} from {RATING.total} reviews
              </span>
            </a>

            <p className="mt-5 max-w-[46ch] border-t border-forest-900/10 pt-5 text-base leading-relaxed text-ink-700 sm:mt-7 sm:pt-7">
              Traditional practice, for a calmer, healthier, happier you. You don’t have to fit yoga. We help yoga fit into your life.
            </p>
          </m.div>
        </div>
      </div>
    </section>
  )
}
