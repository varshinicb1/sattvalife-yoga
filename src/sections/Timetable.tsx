import { CalendarPlus, MapPin } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { TIMETABLE, type Venue } from '@/data/content'
import { openBooking } from '@/lib/bookingStore'
import CancelledDates from '@/components/CancelledDates'
import { comingClasses, useClassDates } from '@/lib/classDates'
import { useCmsContent, whatsappHref } from '@/hooks/useCmsContent'
import { downloadIcs, formatRange, formatSessionDate, isRunning, relativeDay, venueNote } from '@/lib/schedule'

function VenueRow({ venue, detailed, index }: { venue: Venue; detailed: boolean; index: number }) {
  const { going: sessions, cancelled } = comingClasses(venue, detailed ? 4 : 1, useClassDates())
  const { settings } = useCmsContent()
  const next = sessions.at(0)
  const running = isRunning(venue)

  return (
    <Reveal delay={index * 0.08}>
      <article className="card-pad grid gap-4 rounded-3xl border border-forest-900/[0.08] bg-white/85 shadow-soft lg:grid-cols-[1fr_1.25fr_auto] lg:gap-0">
        <div className="flex flex-col justify-center lg:pr-10">
          <h3 className="text-4xl sm:text-5xl">{venue.day}s</h3>
          <p className="mt-1 text-lg font-semibold text-ink-700">{formatRange(venue)}</p>
        </div>
        <div className="flex flex-col justify-center gap-2 lg:border-l lg:border-forest-900/[0.07] lg:px-10">
          <p className="flex items-start gap-2.5 text-ink-900">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.8} />
            <span>
              <span className="block font-semibold">{venue.area}</span>
              <span className="block text-ink-700/75">{venueNote(venue)}</span>
            </span>
          </p>
          {running && (
            <p className="text-ink-700/80">
              Next class: <span className="font-semibold text-ink-900">{next ? relativeDay(next) : 'new dates coming soon'}</span>
            </p>
          )}
          {detailed && sessions.length > 1 && (
            <p className="text-sm text-ink-700/70">
              Then {sessions.slice(1).map((d) => formatSessionDate(d, { day: 'numeric', month: 'short' })).join(', ')}
            </p>
          )}
          <CancelledDates dates={cancelled} />
        </div>
        <div className="flex flex-col justify-center gap-2.5 sm:flex-row lg:flex-col lg:border-l lg:border-forest-900/[0.07] lg:pl-10">
          {running ? (
            <button type="button" onClick={() => openBooking({ courseId: 'dropIn', venueId: venue.id })} className="btn-primary">
              Book a class
            </button>
          ) : (
            <a href={whatsappHref(settings.whatsappNumber, `Hi! Please let me know when the ${venue.day} class in ${venue.area} starts.`)} target="_blank" rel="noreferrer" className="btn-outline">
              Ask about {venue.day}s
            </a>
          )}
          {next && (
            <button type="button" onClick={() => downloadIcs(venue, next)} className="btn-outline">
              <CalendarPlus className="h-4 w-4" strokeWidth={1.8} />
              Add to calendar
            </button>
          )}
        </div>
      </article>
    </Reveal>
  )
}

/** Weekly classes by venue with next dates. `detailed` shows the following sessions too. */
export function WeeklyClasses({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-4">
      {TIMETABLE.venues.map((v, i) => (
        <VenueRow key={v.id} venue={v} detailed={detailed} index={i} />
      ))}
    </div>
  )
}
