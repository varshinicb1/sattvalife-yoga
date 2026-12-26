import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Hero from '@/sections/Hero'
import { Founders, Story } from '@/sections/About'
import { ServiceCards } from '@/sections/Services'
import FocusAreas from '@/sections/FocusAreas'
import { WeeklySummary } from '@/sections/Timetable'
import { ReviewsShowcase } from '@/sections/Reviews'
import { JournalTeaser } from '@/sections/Blog'
import { ContactSection } from '@/sections/Contact'
import { SectionHeading } from '@/components/motion-primitives'

/**
 * Brand first, booking last (client, 26 December 2026): what Sattva means, who is
 * behind it, what they offer, what people say, then this week's classes with the
 * page's one booking button.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Story />
      <Founders />

      <section className="section-y border-t border-forest-900/[0.07]" aria-label="Our services">
        <div className="container-page">
          <SectionHeading title="Our services" intro="On your own, as a couple, with friends, at work or for a day worth remembering." />
          <div className="section-body">
            <ServiceCards />
          </div>
        </div>
      </section>

      <FocusAreas />
      <ReviewsShowcase />
      <WeeklySummary />

      <section className="section-y border-t border-forest-900/[0.07] bg-cream-100/60" aria-label="From the journal">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <SectionHeading title="From the journal" intro="Simple practices you can use at home and at your desk." />
            <Link to="/blog" className="group inline-flex shrink-0 items-center gap-2 font-semibold text-ink-700">
              <span className="link-underline">Read the journal</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <JournalTeaser />
        </div>
      </section>

      <ContactSection />
    </>
  )
}
