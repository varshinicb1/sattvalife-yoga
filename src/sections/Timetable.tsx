import { Link } from 'react-router'
import { Reveal } from '@/components/motion-primitives'
import { TIMETABLE } from '@/data/content'
import { BOOK_LINK } from '@/lib/nav'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { formatRange, formatSessionDate, isRunning, venueNote } from '@/lib/schedule'

/** The date of the next class of the week, on gold leaf. */
export function NextClass({ className = '' }: { className?: string }) {
  const dates = useClassDates()
  const [next] = TIMETABLE.venues
    .flatMap((venue) => comingClasses(venue, 1, dates).going.map((date) => ({ venue, date })))
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  return (
    <div className={`flex flex-col justify-center rounded bg-amber-300 bg-[url(/images/rooms/gold-leaf.webp)] bg-cover bg-center p-6 text-ink-950 sm:p-8 ${className}`}>
      {next ? (
        <>
          <p className="text-lg italic">Your next class is</p>
          <p className="mt-1 font-serif text-5xl leading-none sm:text-6xl xl:text-7xl">{formatSessionDate(next.date)}</p>
          <p className="mt-3 text-lg">
            {formatRange(next.venue)}, {next.venue.area}
          </p>
        </>
      ) : (
        <p className="font-serif text-4xl leading-tight">New dates are coming soon</p>
      )}
    </div>
  )
}

/** Home: the weekly classes at a glance, with the page's one booking button. */
export function WeeklySummary() {
  const dates = useClassDates()
  return (
    <section className="section-y bg-cream-50" aria-label="Weekly classes">
      <div className="container-page section-split grid lg:grid-cols-2">
        <Reveal className="grid">
          <NextClass className="min-h-[15rem]" />
        </Reveal>
        <Reveal delay={0.1} className="lg:self-center">
          <h2 className="text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">Practise with us each week</h2>
          <p className="lead mt-3 max-w-[46ch]">Small evening classes on the edge of Leicester. Every ability welcome, mats and props provided.</p>
          <ul className="mt-5 divide-y divide-amber-500/50 border-y border-amber-500/50">
            {TIMETABLE.venues.map((v) => (
              <li key={v.id} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[11rem_1fr]">
                <div>
                  <h3 className="text-xl">{v.day}s</h3>
                  <p className="text-base text-ink-700">{formatRange(v)}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-900">{v.area}</p>
                  <p className="text-base text-ink-700">{venueNote(v)}</p>
                  {isRunning(v) && <CancelledDates dates={comingClasses(v, 1, dates).cancelled} />}
                </div>
              </li>
            ))}
          </ul>
          <Link to={BOOK_LINK.to} className="btn-primary btn-lg mt-5 w-full sm:w-auto">
            {BOOK_LINK.label}
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
