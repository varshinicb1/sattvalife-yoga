import { Link } from 'react-router'
import { Reveal } from '@/components/motion-primitives'
import { TIMETABLE } from '@/data/content'
import { BOOK_LINK } from '@/lib/nav'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { formatRange, formatSessionDate, isRunning, venueNote } from '@/lib/schedule'

/** The date of the next class of the week, on a brass plate. */
export function NextClass({ className = '' }: { className?: string }) {
  const dates = useClassDates()
  const [next] = TIMETABLE.venues
    .flatMap((venue) => comingClasses(venue, 1, dates).going.map((date) => ({ venue, date })))
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  return (
    <div className={`flex flex-col justify-center rounded bg-metal p-5 text-ink-950 sm:p-8 ${className}`}>
      {next ? (
        <>
          <p className="text-base sm:text-lg">Your next class is</p>
          <p className="mt-1 font-display text-4xl leading-tight sm:text-6xl sm:leading-none xl:text-7xl">{formatSessionDate(next.date)}</p>
          <p className="mt-1 text-base sm:mt-3 sm:text-lg">
            {formatRange(next.venue)}, {next.venue.area}
          </p>
        </>
      ) : (
        <p className="font-display text-4xl leading-tight">New dates are coming soon</p>
      )}
    </div>
  )
}

/** Home: the weekly classes at a glance, with the page's one booking button. */
export function WeeklySummary() {
  const dates = useClassDates()
  return (
    <section className="section-y" aria-label="Weekly classes">
      <div className="container-page section-split grid lg:grid-cols-2">
        <Reveal className="hidden lg:grid">
          <NextClass className="min-h-[15rem]" />
        </Reveal>
        <Reveal delay={0.1} className="lg:self-center">
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">Practise with us each week</h2>
          <p className="lead mt-3 max-w-[46ch]">Small evening classes on the edge of Leicester. Every ability welcome, mats and props provided.</p>
          <ul className="mt-4 panel rule-metal-rows divide-y px-4 sm:px-5">
            {TIMETABLE.venues.map((v) => {
              const { going: [next], cancelled } = comingClasses(v, 1, dates)
              return (
                <li key={v.id} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[11rem_1fr]">
                  <div>
                    <h3 className="text-xl">{v.day}s</h3>
                    <p className="text-base text-ink-700">{formatRange(v)}</p>
                    {next && (
                      <p className="text-base text-ink-700 lg:hidden">
                        Next class <span className="font-semibold text-ink-900">{formatSessionDate(next, { day: 'numeric', month: 'long' })}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-ink-900">{v.area}</p>
                    <p className="text-base text-ink-700">{venueNote(v)}</p>
                    {isRunning(v) && <CancelledDates dates={cancelled} />}
                  </div>
                </li>
              )
            })}
          </ul>
          <Link to={BOOK_LINK.to} className="btn-primary btn-lg mt-4 w-full sm:w-auto">
            {BOOK_LINK.label}
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
