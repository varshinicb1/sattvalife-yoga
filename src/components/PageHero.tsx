import type { ReactNode } from 'react'
import Photo from '@/components/Photo'
import { Reveal } from '@/components/motion-primitives'
import { PHOTOS, type PhotoKey } from '@/data/photos'

/**
 * Top of every inner page: clears the fixed nav, sets the H1 and a short lead on
 * olive. `photo` runs to the right edge of the screen, or below the words on phones;
 * `aside` puts something else there instead.
 * `compact` is the plain, short version for pages people open to get something
 * done (book, contact, register) or to look something up (the policies).
 */
export default function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  photo,
  picture,
  crop = 'object-center',
  compact = false,
}: {
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  aside?: ReactNode
  photo?: PhotoKey
  /** Instead of `photo`, an image that is not in the photo registry. Give it `h-full w-full object-cover`. */
  picture?: ReactNode
  /** Which part of the photo to keep, as an object-position class. */
  crop?: string
  compact?: boolean
}) {
  const hasPicture = Boolean(photo || picture)

  if (compact) {
    return (
      <section className="border-b border-amber-500/50 bg-cream-50 pt-[calc(84px+env(safe-area-inset-top))]">
        <div className="container-page py-6 sm:py-8">
          <h1 className="pb-1 text-[2.6rem] leading-[1.05] sm:text-6xl">{title}</h1>
          {intro && <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-700/85 sm:text-lg sm:leading-relaxed">{intro}</p>}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </section>
    )
  }

  return (
    <section className="on-dark relative isolate overflow-hidden bg-forest-600 pt-[calc(84px+env(safe-area-inset-top))]">
      {!aside && !hasPicture && (
        /* Fills the empty right half of text-only heroes on wide screens, echoing the footer */
        <img
          src="/images/opt/lotus-mark-900.webp"
          alt=""
          aria-hidden="true"
          width={864}
          height={464}
          className="pointer-events-none absolute -right-8 top-1/2 -z-10 hidden w-[30rem] -translate-y-1/2 opacity-[0.16] lg:block xl:right-[4%]"
        />
      )}
      <div
        className={`container-page grid gap-6 py-7 sm:py-9 ${
          hasPicture ? 'lg:min-h-[26rem] lg:grid-cols-[1fr_0.8fr] lg:items-center lg:gap-14' : aside ? 'lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16' : ''
        }`}
      >
        <Reveal className="max-w-3xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className={`${eyebrow ? 'mt-1.5' : ''} pb-1 text-[2.9rem] leading-[1.02] sm:text-6xl lg:text-7xl`}>{title}</h1>
          {intro && <p className="lead mt-3 max-w-[54ch] sm:mt-4">{intro}</p>}
          {children && <div className="mt-5">{children}</div>}
        </Reveal>
        {aside && <Reveal delay={0.1}>{aside}</Reveal>}
      </div>
      {hasPicture && (
        <div className="relative -z-10 aspect-[16/10] sm:aspect-[2/1] lg:absolute lg:bottom-0 lg:right-0 lg:top-[84px] lg:aspect-auto lg:w-[43%]">
          {picture ?? (photo && <Photo slot={photo} priority className="h-full w-full" imgClassName={crop} />)}
          {/* The rooms share the band's olive, so their wall can run into it */}
          {photo && PHOTOS[photo].scene && <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-forest-600 lg:block" />}
        </div>
      )}
    </section>
  )
}
