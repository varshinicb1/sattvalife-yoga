import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { GoogleG, Reveal, Stars } from '@/components/motion-primitives'
import { RATING, REVIEWS, type Review } from '@/data/content'

/** For the olive band at the top of the Reviews page. */
export function RatingSummary() {
  return (
    <div>
      <div className="flex items-end gap-4">
        <span className="font-display text-7xl leading-none text-metal sm:text-8xl">{RATING.value.toFixed(1)}</span>
        <div className="pb-2">
          <Stars className="h-5 w-5" label={`Rated ${RATING.value} out of 5`} />
          <p className="mt-1.5 flex items-center gap-2 text-sm">
            <GoogleG className="h-4 w-4" /> {RATING.total} Google reviews
          </p>
        </div>
      </div>
      <a href={RATING.googleUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 font-semibold text-cream-50">
        <span className="link-underline">Read every review on Google</span>
        <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  )
}

/** How long each review stays before the row moves on. */
const ADVANCE_MS = 5000

/**
 * Home: Google reviews in a row that moves along by itself. It stops while someone
 * is pointing at it, tabbing through it or touching it, when it is off screen, and
 * for good once paused. People who prefer less motion get the row standing still.
 */
export function ReviewsShowcase() {
  const reduce = useReducedMotion()
  const row = useRef<HTMLUListElement>(null)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [visible, setVisible] = useState(false)
  // One-word reviews would leave most of a card empty; the Reviews page has them all.
  const shown = REVIEWS.filter((r) => r.text.length > 40)
  const playing = !paused && !held && !reduce && visible

  const go = useCallback(
    (dir: 1 | -1) => {
      const el = row.current
      const [first, second] = el?.children ?? []
      if (!el || !first || !second) return
      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left
      const end = el.scrollWidth - el.clientWidth
      let left = el.scrollLeft + dir * step
      if (dir === 1 && el.scrollLeft >= end - 4) left = 0
      if (dir === -1 && el.scrollLeft <= 4) left = end
      el.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' })
    },
    [reduce],
  )

  useEffect(() => {
    const el = row.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => go(1), ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [playing, go])

  const round = 'flex h-11 w-11 items-center justify-center rounded-full border border-forest-900/15 text-ink-700 transition-colors hover:border-amber-400 hover:bg-metal hover:text-ink-950'

  return (
    <section className="section-y" aria-label="Google reviews">
      <div className="container-page">
        <Reveal className="flex flex-col gap-2 sm:gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">Loved in Leicester</h2>
            <a href={RATING.googleUrl} target="_blank" rel="noreferrer" className="group mt-3 flex w-fit flex-wrap items-center gap-x-2.5 gap-y-1 text-base text-ink-700">
              <GoogleG className="h-5 w-5" />
              <span className="font-semibold text-ink-900">{RATING.value.toFixed(1)}</span>
              <Stars className="h-4 w-4" label={`Rated ${RATING.value} out of 5`} />
              <span className="link-underline group-hover:text-amber-700">{RATING.total} Google reviews</span>
            </a>
          </div>
          <div className="flex items-center gap-3 max-sm:flex-row-reverse max-sm:justify-between">
            <button type="button" onClick={() => go(-1)} aria-label="Previous review" className={`${round} max-sm:hidden`}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next review" className={`${round} max-sm:hidden`}>
              <ArrowRight className="h-5 w-5" />
            </button>
            {!reduce && (
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play the reviews' : 'Pause the reviews'} className={round}>
                {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </button>
            )}
            <Link to="/reviews" className="link-underline font-semibold text-ink-700 max-sm:mr-auto sm:ml-2">
              Read them all
            </Link>
          </div>
        </Reveal>

        <ul
          ref={row}
          tabIndex={0}
          aria-label="Reviews from Google"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          className="section-body -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 scrollbar-none xs:-mx-5 xs:scroll-px-5 xs:px-5 sm:mx-0 sm:scroll-px-0 sm:px-0"
        >
          {shown.map((r) => (
            <li key={r.author} className="w-[84vw] max-w-[26rem] shrink-0 snap-start sm:w-[26rem]">
              <ReviewCard review={r} short />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** `short` keeps the moving row level: one long review would leave the others half empty. */
function ReviewCard({ review, short = false }: { review: Review; short?: boolean }) {
  return (
    <figure className="flex h-full flex-col panel card-pad">
      <Stars className="h-4 w-4" label={`${review.rating} out of 5 stars`} n={review.rating} />
      <blockquote className="mt-3 flex-1 text-base leading-relaxed sm:text-lg sm:leading-relaxed text-ink-900">
        <p className={short ? 'line-clamp-6' : ''}>“{review.text}”</p>
      </blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 rule-metal border-t pt-3">
        <span>
          <span className="block font-semibold text-ink-900">{review.author}</span>
          {review.context && <span className="text-sm text-ink-700">{review.context}</span>}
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
