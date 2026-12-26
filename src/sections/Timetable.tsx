import { Link } from 'react-router'
import { MapPin } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { TIMETABLE } from '@/data/content'
import { BOOK_LINK } from '@/lib/nav'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { formatRange, isRunning, relativeDay, venueNote } from '@/lib/schedule'

/** Home: the weekly classes at a glance, with the page's one booking button. */
export function WeeklySummary() {
  const dates = useClassDates()
  return (
    <section className="section-y bg-white/60" aria-label="Weekly classes">
      <div className="container-page grid gap-5 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-12">
        <Reveal>
          <h2 className="text-4xl leading-[1.08] sm:text-5xl">Practise with us each week</h2>
          <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-ink-700/85">Small evening classes on the edge of Leicester. Every ability welcome, mats and props provided.</p>
          <Link to={BOOK_LINK.to} className="btn-primary btn-lg mt-4 hidden lg:inline-flex">
            {BOOK_LINK.label}
          </Link>
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2">
          {TIMETABLE.venues.map((v, i) => {
            const { going, cancelled } = comingClasses(v, 1, dates)
            return (
              <li key={v.id}>
                <Reveal delay={i * 0.08} className="card-pad h-full rounded-3xl border border-forest-900/[0.08] bg-white/85 shadow-soft">
                  <h3 className="text-3xl">{v.day}s</h3>
                  <p className="mt-0.5 text-lg font-semibold text-ink-700">{formatRange(v)}</p>
                  <p className="mt-2.5 flex items-start gap-2 text-ink-900">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.8} />
                    <span>
                      <span className="block font-semibold">{v.area}</span>
                      <span className="block text-ink-700/75">{venueNote(v)}</span>
                    </span>
                  </p>
                  <p className="mt-2 text-ink-700/80">
                    {!isRunning(v) ? 'Start date to be confirmed' : going[0] ? <>Next class: <span className="font-semibold text-ink-900">{relativeDay(going[0])}</span></> : 'New dates coming soon'}
                  </p>
                  <CancelledDates dates={cancelled} />
                </Reveal>
              </li>
            )
          })}
        </ul>
        <Link to={BOOK_LINK.to} className="btn-primary btn-lg lg:hidden">
          {BOOK_LINK.label}
        </Link>
      </div>
    </section>
  )
}
