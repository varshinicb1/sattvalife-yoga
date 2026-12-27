import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Hero from '@/sections/Hero'
import { Founders, Story } from '@/sections/About'
import { ServiceMenu } from '@/sections/Services'
import FocusAreas from '@/sections/FocusAreas'
import { WeeklySummary } from '@/sections/Timetable'
import { ReviewsShowcase } from '@/sections/Reviews'
import { JournalTeaser } from '@/sections/Blog'
import { ContactSection } from '@/sections/Contact'
import { SoundRoom } from '@/components/Rooms'
import { SectionHeading } from '@/components/motion-primitives'

/**
 * Brand first, booking last (client, 26 December 2026): what Sattva means, who is
 * behind it, what they offer, what people say, then this week's classes with the
 * page's one booking button. Each screen keeps to one thing, with few words; the
 * rest waits behind a tap (owner, 27 December 2026: "Focus every screen like that").
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Story />
      <Founders />

      <section className="on-dark section-y olive" aria-label="Our services">
        <ServiceMenu />
      </section>

      <FocusAreas />
      <ReviewsShowcase />
      <WeeklySummary />
      <SoundRoom />

      <section className="section-y" aria-label="From the journal">
        <div className="container-page">
          <div className="flex items-end justify-between gap-3">
            <SectionHeading title="From the journal" />
            <Link to="/blog" className="group inline-flex shrink-0 items-center gap-2 font-semibold text-ink-700">
              <span className="link-underline">Read all</span>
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
