import { Check } from 'lucide-react'
import { Fold } from '@/components/Folds'
import { Reveal } from '@/components/motion-primitives'
import { COURSES, type Course } from '@/data/content'
import { pounds } from '@/lib/booking'
import { useWide } from '@/hooks/useWide'
import { openBooking } from '@/lib/bookingStore'

const CTA: Record<Course['id'], string> = {
  dropIn: 'Book a Session',
  monthly: 'Start Monthly Flow',
  corporate: 'Book for your team',
}

/** The three plans. Monthly Flow is the featured (dark, raised) card. */
export function PlanCards() {
  const wide = useWide()
  // 3 columns only from lg: at tablet width they squeeze to ~230px and the copy cramps
  return (
    <div className="grid items-stretch gap-5 pt-3 lg:grid-cols-3">
      {COURSES.map((c, i) => {
        const featured = !!c.popular
        const features = (
          <ul className={`flex-1 space-y-2 lg:mt-4 lg:border-t lg:pt-4 ${featured ? 'border-cream-50/15' : 'border-forest-900/[0.08]'}`}>
            {c.features.map((f) => (
              <li key={f} className="flex gap-3 text-base">
                <Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? 'text-amber-300' : 'text-forest-600'}`} strokeWidth={2.2} />
                <span className={featured ? 'text-cream-100' : 'text-ink-700'}>{f}</span>
              </li>
            ))}
          </ul>
        )
        return (
          <Reveal key={c.id} delay={i * 0.08} className={`h-full ${featured ? 'lg:-mt-2' : 'lg:mt-2'}`}>
            <article
              className={`relative flex h-full flex-col rounded card-pad ${
                featured ? 'on-dark olive rounded border border-white/20 !pt-8' : 'panel'
              }`}
            >
              {featured && (
                <p className="absolute -top-3 left-5 rounded-full bg-metal px-3 py-1 text-sm text-ink-950 sm:left-6">
                  Most popular
                </p>
              )}
              <h3 className="text-2xl">{c.name}</h3>
              <p className="mt-3 flex items-baseline gap-2">
                <span className={`font-display text-6xl leading-none ${featured ? 'text-metal' : 'text-ink-900'}`}>{pounds(c.price)}</span>
                <span className={featured ? 'text-cream-100' : 'text-ink-700'}>{c.unit}</span>
              </p>
              <p className={`mt-3 leading-relaxed ${featured ? 'text-cream-100' : 'text-ink-700'}`}>{c.blurb}</p>
              {wide && features}
              <button
                type="button"
                onClick={() => openBooking({ courseId: c.id })}
                className="btn-primary mt-5 w-full"
              >
                {CTA[c.id]}
              </button>
              {!wide && (
                <Fold as="p" title="What’s included" className="-mb-3 mt-1 [&_p]:text-lg">
                  {features}
                </Fold>
              )}
            </article>
          </Reveal>
        )
      })}
    </div>
  )
}

export function PaymentNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-center text-[0.95rem] text-ink-700 ${className}`}>
      Secure online payment by card, Apple Pay or Google Pay through Stripe. Under-18s need a parent or guardian’s consent.
    </p>
  )
}
