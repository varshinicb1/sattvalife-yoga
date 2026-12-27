import { useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, Plus } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { PlanCards, PaymentNote } from '@/sections/Courses'
import { CLASSES, FAQS, ONLINE, TIMETABLE, UPCOMING, type ClassEntry } from '@/data/content'
import { pounds } from '@/lib/booking'
import { Fold } from '@/components/Folds'
import { useWide } from '@/hooks/useWide'
import Photo from '@/components/Photo'
import { PHOTOS } from '@/data/photos'
import { NextClass } from '@/sections/Timetable'
import { openBooking } from '@/lib/bookingStore'
import UpcomingClasses from '@/components/UpcomingClasses'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { downloadIcs, formatDuration, formatRange, formatSessionDate, isRunning, venueNote, weekInWords } from '@/lib/schedule'

function ClassRow({ entry, index }: { entry: ClassEntry; index: number }) {
  const venue = TIMETABLE.venues.find((v) => v.id === entry.venueId)!
  const { going: sessions, cancelled } = comingClasses(venue, 3, useClassDates())
  const { settings } = useCmsContent()
  const running = isRunning(venue)
  const slot = entry.photo
  /* No empty placeholder panel: the photo column only exists once a real photo does. */
  const hasPhoto = Boolean(PHOTOS[slot].src)

  const wide = useWide()

  const details = (
    <>
      <p className="max-w-[56ch] text-base leading-relaxed text-ink-700">{entry.blurb}{!running && ' We are confirming the start date, venue and price now. Ask us and we will tell you as soon as it opens.'}</p>
      <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2.5 text-base sm:grid-cols-[6.5rem_1fr] sm:gap-x-6 [&>dd]:text-ink-900 [&>dt]:text-ink-700">
        <dt>Next dates</dt>
        <dd className="font-semibold">
          {sessions.length > 0
            ? sessions.map((d) => formatSessionDate(d, { day: 'numeric', month: 'short' })).join(', ')
            : running ? 'New dates are coming soon' : 'Start date to be confirmed'}
        </dd>
        {(entry.audience || !running) && (
          <>
            <dt>Level</dt>
            <dd className="font-semibold">{entry.audience || 'To be confirmed'}</dd>
          </>
        )}
        <dt>Duration</dt>
        <dd className="font-semibold">{formatDuration(venue)}</dd>
        <dt>Availability</dt>
        <dd>{running ? entry.availability : 'Booking opens once the start date is set.'}</dd>
      </dl>
      {sessions.length > 0 && (
        <button type="button" onClick={() => downloadIcs(venue, sessions[0])} className="btn-outline mt-4">
          <CalendarPlus className="h-4 w-4" strokeWidth={1.8} />
          Add to calendar
        </button>
      )}
    </>
  )

  return (
    <Reveal delay={index * 0.06}>
      <article className={`panel grid overflow-hidden ${hasPhoto ? 'lg:grid-cols-[0.8fr_1.2fr_1.2fr]' : 'lg:grid-cols-2'}`}>
        {hasPhoto && <Photo slot={slot} className="w-full lg:h-full" />}
        <div className="card-pad flex flex-col lg:!p-7">
          <h2 className="text-3xl sm:text-4xl">{entry.name}</h2>
          <p className="mt-2 text-lg font-semibold text-ink-900">
            {venue.day}s, {formatRange(venue)}
          </p>
          <p className="text-base text-ink-700">
            {venue.area}. {venueNote(venue)}
          </p>
          <CancelledDates dates={cancelled} />
          {entry.price !== null && (
            <p className="mt-3 flex items-baseline gap-2.5">
              <span className="font-display text-4xl leading-none text-ink-900">{pounds(entry.price)}</span>
              <span className="text-base text-ink-700">{entry.priceNote}</span>
            </p>
          )}
          <div className="mt-4 grid sm:flex">
            {running ? (
              <button type="button" onClick={() => openBooking({ courseId: 'dropIn', venueId: venue.id })} className="btn-primary btn-lg">
                Book a Session
              </button>
            ) : (
              <a href={whatsappHref(settings.whatsappNumber, `Hi! Please let me know when the ${venue.day} class in ${venue.area} starts.`)} target="_blank" rel="noreferrer" className="btn-outline btn-lg">
                Ask about {venue.day}s
              </a>
            )}
          </div>
          {!wide && (
            <Fold as="h3" title="About this class" className="-mb-2 mt-1.5">
              {details}
            </Fold>
          )}
        </div>
        {wide && <div className="border-l border-forest-900/[0.07] p-7">{details}</div>}
      </article>
    </Reveal>
  )
}

export default function ClassesPage() {
  const [filter, setFilter] = useState('All')
  const wide = useWide()
  const filters = ['All', ...new Set(TIMETABLE.venues.map((v) => v.area)), 'Online']
  const shown = CLASSES.filter((c) => {
    if (filter === 'All') return true
    if (filter === 'Online') return false
    return TIMETABLE.venues.find((v) => v.id === c.venueId)?.area === filter
  })

  return (
    <>
      <PageHero
        eyebrow="Book a Session"
        title="Yoga that fits your week"
        intro={weekInWords(TIMETABLE.venues)}
        aside={<NextClass />}
      />

      <section className="section-y">
        <div className="container-page">
          <div role="group" aria-label="Filter classes by location" className="mb-4 flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="chip"
              >
                {f}
              </button>
            ))}
          </div>

          {shown.length > 0 && (
            <div className="grid gap-4">
              {shown.map((c, i) => (
                <ClassRow key={c.id} entry={c} index={i} />
              ))}
            </div>
          )}

          {/* Both ask for an email, so on phones they wait behind their titles */}
          <div className={shown.length > 0 ? 'mt-4' : ''}>
            {wide ? (
              <div className="grid gap-4">
                {filter !== 'Online' && (
                  <div id="upcoming" className="scroll-mt-28">
                    <UpcomingClasses />
                  </div>
                )}
                {(filter === 'All' || filter === 'Online') && (
                  <div id="online" className="scroll-mt-28">
                    <UpcomingClasses copy={ONLINE} />
                  </div>
                )}
              </div>
            ) : (
              <div className="panel rule-metal-rows divide-y px-4 sm:px-5">
                {filter !== 'Online' && (
                  <Fold id="upcoming" title={UPCOMING.title}>
                    <UpcomingClasses plain />
                  </Fold>
                )}
                {(filter === 'All' || filter === 'Online') && (
                  <Fold key={filter} id="online" title={ONLINE.title} open={filter === 'Online'}>
                    <UpcomingClasses copy={ONLINE} plain />
                  </Fold>
                )}
              </div>
            )}
          </div>

          <Reveal className="mt-4">
            <p className="text-base text-ink-700">
              First time?{' '}
              <Link to="/registration" className="link-underline font-semibold">
                Fill in the health form
              </Link>
              . Private or group session?{' '}
              <Link to="/services" className="link-underline font-semibold">
                See our services
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading title="Ways to pay" intro="Drop in, or practise every week. Cancel any time." />
          <div className="section-body">
            <PlanCards />
          </div>
          <PaymentNote className="mt-6" />
        </div>
      </section>

      <section className="section-y" id="faq">
        <div className="container-page">
          <SectionHeading title="Good to know" />
          <Reveal delay={0.1} className="section-body">
            <div className="grid border-t border-forest-900/[0.08] lg:grid-cols-2 lg:gap-x-12">
              {FAQS.map((f) => (
                <details key={f.q} className="group border-b border-forest-900/[0.08] py-3.5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg leading-snug sm:text-xl text-ink-900">
                    {f.q}
                    <Plus className="h-5 w-5 shrink-0 text-amber-600 transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-700">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

    </>
  )
}
