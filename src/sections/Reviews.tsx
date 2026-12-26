import { useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { GoogleG, Reveal, Stars } from '@/components/motion-primitives'
import { CORPORATE_REVIEW, RATING, REVIEWS, type Review } from '@/data/content'

/** Short, punchy reviews read best as a hero quote. */
const FEATURED = REVIEWS.filter((r) => r !== CORPORATE_REVIEW && r.text.length > 60 && r.text.length < 200)

export function RatingSummary({ dark = false }: { dark?: boolean }) {
  return (
    <div>
      <div className="flex items-end gap-4">
        <span className={`font-serif text-7xl font-medium leading-none sm:text-8xl ${dark ? 'text-cream-50' : 'text-ink-900'}`}>{RATING.value.toFixed(1)}</span>
        <div className="pb-2">
          <Stars className="h-5 w-5" label={`Rated ${RATING.value} out of 5`} />
          <p className={`mt-1.5 flex items-center gap-2 text-sm ${dark ? 'text-cream-100/75' : 'text-ink-700/75'}`}>
            <GoogleG className="h-4 w-4" /> {RATING.total} Google reviews
          </p>
        </div>
      </div>
      <a href={RATING.googleUrl} target="_blank" rel="noreferrer" className={`mt-3 inline-flex items-center gap-2 font-semibold ${dark ? 'text-cream-50' : 'text-ink-700'}`}>
        <span className="link-underline">Read every review on Google</span>
        <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  )
}

/** Home: one large quote at a time with manual controls (no autoplay). */
export function ReviewsShowcase() {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const r = FEATURED[i]
  const go = (d: number) => setI((p) => (p + d + FEATURED.length) % FEATURED.length)

  return (
    <section className="section-y bg-cream-100" aria-label="Reviews">
      <div className="container-page section-split grid lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">Loved in Leicester</p>
          <h2 className="mt-2.5 text-4xl leading-[1.08] sm:text-5xl">What our students say</h2>
          <div className="mt-5">
            <RatingSummary />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col justify-between gap-5">
          <div aria-live="polite">
            <AnimatePresence mode="wait">
              <m.figure
                key={r.author}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <blockquote className="font-serif text-2xl italic leading-snug text-ink-900 sm:text-[2.1rem]">
                  “{r.text}”
                </blockquote>
                <figcaption className="mt-3">
                  <span className="block font-semibold text-ink-900">{r.author}</span>
                  {r.context && <span className="text-ink-700/70">{r.context}</span>}
                </figcaption>
              </m.figure>
            </AnimatePresence>
          </div>
          {/* Above the quote on phones, so the buttons stay put when a longer review comes in */}
          <div className="order-first flex items-center gap-3 lg:order-none">
            <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="flex h-12 w-12 items-center justify-center rounded-full border border-forest-900/15 text-ink-700 transition-colors hover:border-amber-400 hover:bg-amber-300 hover:text-ink-950">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next review" className="flex h-12 w-12 items-center justify-center rounded-full border border-forest-900/15 text-ink-700 transition-colors hover:border-amber-400 hover:bg-amber-300 hover:text-ink-950">
              <ArrowRight className="h-5 w-5" />
            </button>
            <p className="ml-3 text-sm text-ink-700/70">
              {i + 1} of {FEATURED.length}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex h-full flex-col rounded-3xl border border-forest-900/[0.07] bg-white/85 card-pad shadow-soft">
      <Stars className="h-4 w-4" label={`${review.rating} out of 5 stars`} n={review.rating} />
      <blockquote className="mt-3 flex-1 text-[1.05rem] leading-relaxed text-ink-900">“{review.text}”</blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-forest-900/[0.07] pt-3">
        <span>
          <span className="block font-semibold text-ink-900">{review.author}</span>
          {review.context && <span className="text-sm text-ink-700/70">{review.context}</span>}
        </span>
        <GoogleG className="h-5 w-5 shrink-0" />
      </figcaption>
    </figure>
  )
}

const SPAN: Record<number, string> = { 2: 'md:col-span-2', 3: 'md:col-span-3', 6: 'md:col-span-6' }

/** Fills whole rows of a six-column grid, `per` cards to a row; a short last row stretches to the edge. */
function fillRows(reviews: Review[], per: 2 | 3) {
  const leftover = reviews.length % per
  return reviews.map((review, i) => ({ review, span: SPAN[6 / (i >= reviews.length - leftover ? leftover : per)] }))
}

/** Reviews page: every verified review, longest first, in rows with no gaps. */
export function ReviewWall() {
  const sorted = [...REVIEWS].sort((a, b) => b.text.length - a.text.length)
  const isShort = (r: Review) => r.text.length < 60
  const cards = [...fillRows(sorted.filter((r) => !isShort(r)), 2), ...fillRows(sorted.filter(isShort), 3)]
  return (
    <div className="grid gap-4 md:grid-cols-6">
      {cards.map(({ review, span }) => (
        <div key={review.author} className={span}>
          <ReviewCard review={review} />
        </div>
      ))}
    </div>
  )
}
