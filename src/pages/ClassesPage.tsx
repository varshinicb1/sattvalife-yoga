import { useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, Check, Plus, Users } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { PlanCards, PaymentNote } from '@/sections/Courses'
import { CLASSES, FAQS, ONLINE, TIMETABLE, type ClassEntry } from '@/data/content'
import Photo from '@/components/Photo'
import { PHOTOS } from '@/data/photos'
import { openBooking } from '@/lib/bookingStore'
import UpcomingClasses from '@/components/UpcomingClasses'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { downloadIcs, formatDuration, formatRange, formatSessionDate, isRunning, relativeDay, venueNote } from '@/lib/schedule'

function ClassRow({ entry, index }: { entry: ClassEntry; index: number }) {
  const venue = TIMETABLE.venues.find((v) => v.id === entry.venueId)!
  const { going: sessions, cancelled } = comingClasses(venue, 3, useClassDates())
  const { settings } = useCmsContent()
  const running = isRunning(venue)
  const slot = entry.photo
  /* No empty placeholder panel: the photo column only exists once a real photo does. */
  const hasPhoto = Boolean(PHOTOS[slot].src)

  return (
    <Reveal delay={index * 0.06}>
      <article
        className={`grid overflow-hidden rounded-3xl border border-forest-900/[0.08] bg-white/85 shadow-soft ${
          hasPhoto ? 'lg:grid-cols-[0.8fr_1.4fr_1fr]' : 'lg:grid-cols-[1.15fr_1fr]'
        }`}
      >
        {hasPhoto && <Photo slot={slot} className="w-full lg:h-full" />}
        <div className="card-pad flex flex-col">
          <h2 className="text-3xl sm:text-[2.1rem]">{entry.name}</h2>
          <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-ink-700/85">{entry.blurb}</p>
          <p className="mt-3 inline-flex items-center gap-2 self-start rounded-full bg-cream-100 px-3.5 py-1.5 text-sm font-medium text-ink-700">
            <Users className="h-4 w-4 text-amber-600" strokeWidth={1.8} />
            Small group, personal attention
          </p>
          <div className="mt-3 rounded-2xl bg-cream-100/80 px-4 py-2.5 text-sm text-ink-700">
            {sessions.length > 0 ? (
              <p>
                Next class <span className="font-semibold text-ink-900">{relativeDay(sessions[0])}</span>
                {sessions.length > 1 && (
                  <span className="block text-ink-700/70">
                    Then {sessions.slice(1).map((d) => formatSessionDate(d, { day: 'numeric', month: 'short' })).join(', ')}
                  </span>
                )}
              </p>
            ) : (
              <p>{running ? 'New dates are coming soon.' : 'Start date to be confirmed.'}</p>
            )}
            <CancelledDates dates={cancelled} />
          </div>
          {entry.price !== null && (
            <p className="mt-4 flex items-baseline gap-2.5">
              <span className="font-serif text-3xl font-semibold text-ink-900">£{entry.price}</span>
              <span className="text-sm text-ink-700/75">{entry.priceNote}</span>
            </p>
          )}
          <div className="mt-3 grid gap-2.5 sm:flex sm:flex-wrap">
            {running ? (
              <button type="button" onClick={() => openBooking({ courseId: 'dropIn', venueId: venue.id })} className="btn-primary">
                Book a class
              </button>
            ) : (
              <a href={whatsappHref(settings.whatsappNumber, `Hi! Please let me know when the ${venue.day} class in ${venue.area} starts.`)} target="_blank" rel="noreferrer" className="btn-outline">
                Ask about {venue.day}s
              </a>
            )}
            {sessions.length > 0 && (
              <button type="button" onClick={() => downloadIcs(venue, sessions[0])} className="btn-outline">
                <CalendarPlus className="h-4 w-4" strokeWidth={1.8} />
                Add to calendar
              </button>
            )}
          </div>
        </div>

        <div className="card-pad border-t border-forest-900/[0.07] lg:flex lg:items-center lg:border-l lg:border-t-0 lg:!px-8">
          {/* Label beside answer at every width, so the answers line up and no row is half empty. */}
          <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2.5 text-base sm:grid-cols-[6.5rem_1fr] sm:gap-x-6 lg:gap-y-3.5 [&>dt]:text-ink-700/75 [&>dd]:text-ink-900">
            <dt>When</dt>
            <dd className="font-semibold">
              {venue.day}s, {formatRange(venue)}
            </dd>
            <dt>Where</dt>
            <dd>
              <span className="font-semibold">{venue.area}</span>
              <span className="block text-sm text-ink-700/75">{venueNote(venue)}</span>
            </dd>
            <dt>Level</dt>
            <dd className="font-semibold">{entry.audience}</dd>
            <dt>Duration</dt>
            <dd className="font-semibold">{formatDuration(venue)}</dd>
            <dt>Availability</dt>
            <dd>{entry.availability}</dd>
          </dl>
        </div>
      </article>
    </Reveal>
  )
}

export default function ClassesPage() {
  const [filter, setFilter] = useState('All')
  const filters = ['All', ...new Set(TIMETABLE.venues.map((v) => v.area)), 'Online']
  const shown = CLASSES.filter((c) => {
    if (filter === 'All') return true
    if (filter === 'Online') return false
    return TIMETABLE.venues.find((v) => v.id === c.venueId)?.area === filter
  })

  return (
    <>
      <PageHero
        eyebrow="Classes & Timetable"
        title={
          <>
            Yoga that fits <em className="font-normal text-forest-600">your</em> week
          </>
        }
        intro="Tuesday evenings in Oadby, with Wednesday evenings in Thurnby coming next. Small groups and personal attention for every body. See the next date and book in under a minute."
      />

      <section className="section-pb">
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

          {filter !== 'Online' && (
            <Reveal className="mt-4">
              <div id="upcoming" className="scroll-mt-28">
                <UpcomingClasses />
              </div>
            </Reveal>
          )}

          {(filter === 'All' || filter === 'Online') && (
            <div id="online" className={`scroll-mt-28 ${filter === 'Online' ? '' : 'mt-4'}`}>
              <UpcomingClasses copy={ONLINE} />
            </div>
          )}

          <Reveal className="mt-4">
            <p className="rounded-3xl border border-forest-900/[0.08] bg-cream-100/70 px-5 py-4 text-base text-ink-700">
              New to Sattvalife? Please fill in the{' '}
              <Link to="/registration" className="link-underline font-semibold">
                short registration and health form
              </Link>{' '}
              before your first class. Private and small-group sessions are also available,{' '}
              <Link to="/experiences" className="link-underline font-semibold">
                tell us what you have in mind
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-y border-t border-forest-900/[0.07] bg-cream-100/50">
        <div className="container-page">
          <SectionHeading align="center" title="Ways to pay" intro="Drop in whenever it suits you, or practise every week with Monthly Flow and cancel any time." />
          <div className="section-body">
            <PlanCards />
          </div>
          <PaymentNote className="mt-6" />
        </div>
      </section>

      <section className="section-y" id="faq">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading title="Good to know" intro="Anything else? Message us on WhatsApp and we will get back to you." />
            <Reveal className="shrink-0">
              <Link to="/contact" className="btn-outline">
                Contact us
              </Link>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="section-body">
            <div className="grid border-t border-forest-900/[0.08] lg:grid-cols-2 lg:gap-x-12">
              {FAQS.map((f) => (
                <details key={f.q} className="group border-b border-forest-900/[0.08] py-3.5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-[1.35rem] leading-snug sm:text-2xl text-ink-900">
                    {f.q}
                    <Plus className="h-5 w-5 shrink-0 text-amber-600 transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-700/85">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="band-y border-t border-forest-900/[0.07]">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-center sm:text-left">
          <p className="max-w-md text-lg text-ink-700/85">
            <Check className="mr-2 inline h-5 w-5 text-amber-600" strokeWidth={2.2} />
            Mats and props provided. Just bring water and clothes you can move in.
          </p>
          <button type="button" onClick={() => openBooking({ courseId: 'dropIn' })} className="btn-primary btn-lg">
            Book a class
          </button>
        </div>
      </section>
    </>
  )
}
