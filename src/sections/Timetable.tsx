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
          <p className="mt-1 font-display text-[min(11.2vw,3.5rem)] leading-[1.05] sm:text-6xl xl:text-7xl">{formatSessionDate(next.date)}</p>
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

/** Home: the next class on its brass plate, the week in two lines, and the page's one booking button. */
export function WeeklySummary() {
  const dates = useClassDates()
  return (
    <section className="section-y" aria-label="Weekly classes">
      <div className="container-page section-split grid lg:grid-cols-2">
        <Reveal delay={0.1} className="contents lg:order-2 lg:block lg:self-center">
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">Practise with us each week</h2>
          <NextClass className="lg:hidden" />
          <div>
            <ul className="rule-metal-rows divide-y lg:mt-4">
              {TIMETABLE.venues.map((v) => (
                <li key={v.id} className="py-3">
                  <h3 className="text-xl">
                    {v.day}s, {formatRange(v)}
                  </h3>
                  <p className="mt-0.5 text-base text-ink-700">
                    {v.area}. {venueNote(v)}
                  </p>
                  {isRunning(v) && <CancelledDates dates={comingClasses(v, 1, dates).cancelled} />}
                </li>
              ))}
            </ul>
            <Link to={BOOK_LINK.to} className="btn-primary btn-lg mt-3 w-full sm:w-auto">
              {BOOK_LINK.label}
            </Link>
          </div>
        </Reveal>
        <Reveal className="hidden lg:grid">
          <NextClass className="min-h-[15rem]" />
        </Reveal>
      </div>
    </section>
  )
}
